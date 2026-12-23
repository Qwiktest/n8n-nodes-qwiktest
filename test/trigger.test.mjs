import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { fakeContext, mock, require } from "./helpers.mjs";

const { QwiktestTrigger } = require("../dist/nodes/QwiktestTrigger/QwiktestTrigger.node.js");
const { SPEC, signWebhook } = mock;

let api;
before(async () => (api = await mock.startMockApi()));
after(() => api.close());
beforeEach(() => api.reset());

const hooks = new QwiktestTrigger().webhookMethods.default;

describe("Qwiktest Trigger: subscribe and unsubscribe", () => {
  it("offers every spec trigger", () => {
    const event = new QwiktestTrigger().description.properties.find((p) => p.name === "event");
    assert.deepEqual(event.options.map((o) => o.value), SPEC.triggers.map((t) => t.event));
    assert.ok(event.options.some((o) => o.value === event.default));
  });

  it("subscribes one event, stores the id and secret, finds it, then removes it (twice is fine)", async () => {
    const staticData = {};
    const ctx = fakeContext({ api, params: { event: "attempt.submitted", options: { includeContact: true } }, staticData });
    assert.equal(await hooks.checkExists.call(ctx), false);
    assert.equal(await hooks.create.call(ctx), true);
    const sent = api.requests.at(-1);
    assert.deepEqual([sent.method, sent.path], ["POST", "/v1/webhook-endpoints"]);
    assert.deepEqual(sent.body, { url: "https://n8n.example.com/webhook/abc/webhook", events: ["attempt.submitted"], include_contact: true });
    assert.match(staticData.endpointId, /^whk_/);
    assert.match(staticData.secret, /^whsec_/);
    const id = staticData.endpointId;
    assert.equal(await hooks.delete.call(ctx), true);
    assert.deepEqual([api.requests.at(-1).method, api.requests.at(-1).path], ["DELETE", `/v1/webhook-endpoints/${id}`]);
    assert.equal(staticData.endpointId, undefined);
    staticData.endpointId = id; // as if n8n retried the delete
    assert.equal(await hooks.delete.call(ctx), true);
  });

  it("does not send include_contact for events without contact", async () => {
    const ctx = fakeContext({ api, params: { event: "results.released", options: { includeContact: true } } });
    await hooks.create.call(ctx);
    assert.deepEqual(api.requests.at(-1).body, { url: "https://n8n.example.com/webhook/abc/webhook", events: ["results.released"] });
  });

  it("reports a stored endpoint that is gone (404) as not existing", async () => {
    const staticData = { endpointId: "whk_00000000000000000000000000000099", secret: "whsec_x", event: "order.paid" };
    const ctx = fakeContext({ api, params: { event: "order.paid" }, staticData });
    api.failNext(404, "NOT_FOUND");
    assert.equal(await hooks.checkExists.call(ctx), false);
    assert.equal(staticData.endpointId, undefined);
  });

  it("treats a 404 on delete as already removed", async () => {
    const staticData = { endpointId: "whk_00000000000000000000000000000098", secret: "whsec_x", event: "order.paid" };
    const ctx = fakeContext({ api, params: { event: "order.paid" }, staticData });
    api.failNext(404, "NOT_FOUND");
    assert.equal(await hooks.delete.call(ctx), true);
    assert.equal(staticData.endpointId, undefined);
    assert.deepEqual(ctx.warnings, []);
  });

  for (const [status, code] of [[401, "UNAUTHORIZED"], [403, "FORBIDDEN"], [429, "RATE_LIMITED"], [503, "UNAVAILABLE"]]) {
    it(`never drops a ${status} on delete: logs the endpoint and status, throws, keeps the id for a retry`, async () => {
      const id = "whk_00000000000000000000000000000097";
      const staticData = { endpointId: id, secret: "whsec_x", event: "order.paid" };
      const ctx = fakeContext({ api, params: { event: "order.paid" }, staticData });
      api.failNext(status, code, `Refused with ${code}`);
      await assert.rejects(hooks.delete.call(ctx), (error) => error.name === "NodeApiError");
      assert.equal(staticData.endpointId, id);
      assert.equal(ctx.warnings.length, 1);
      assert.match(ctx.warnings[0], new RegExp(`${id}.*HTTP ${status}`));
    });
  }

  it("never drops a network failure on delete", async () => {
    const id = "whk_00000000000000000000000000000096";
    const staticData = { endpointId: id, secret: "whsec_x", event: "order.paid" };
    const ctx = fakeContext({ api: { ...api, url: "http://127.0.0.1:9" }, params: { event: "order.paid" }, staticData });
    await assert.rejects(hooks.delete.call(ctx), (error) => error.name === "NodeApiError");
    assert.equal(staticData.endpointId, id);
    assert.match(ctx.warnings[0], new RegExp(id));
  });

  it("shows the API's reason when the address is refused", async () => {
    const ctx = fakeContext({ api, params: { event: "order.paid" } });
    api.failNext(400, "WEBHOOK_URL_NOT_ALLOWED", "The webhook address must be https on one of your allowed domains (Developers → Allowed domains).");
    await assert.rejects(hooks.create.call(ctx), /allowed domains/);
  });
});

describe("Qwiktest Trigger: incoming events", () => {
  const trigger = new QwiktestTrigger();
  const secret = "whsec_testsecret";
  const envelope = SPEC.triggers.find((t) => t.event === "attempt.submitted").sample;
  const raw = JSON.stringify(envelope);
  const receive = (headers, params = {}, body = envelope, rawBody = Buffer.from(raw)) => {
    const ctx = fakeContext({ api, params: { event: "attempt.submitted", ...params }, staticData: { secret }, request: { rawBody, body }, headers });
    return trigger.webhook.call(ctx).then((result) => ({ result, ctx }));
  };

  it("starts the workflow with the envelope when the signature is valid", async () => {
    const { result } = await receive({ "qwiktest-signature": signWebhook(raw, secret) });
    assert.deepEqual(result.workflowData, [[{ json: envelope }]]);
  });

  it("accepts a second v1 during a secret roll", async () => {
    const header = `${signWebhook(raw, "whsec_old")},v1=${signWebhook(raw, secret).split("v1=")[1]}`;
    const { result } = await receive({ "qwiktest-signature": header });
    assert.ok(result.workflowData);
  });

  it("refuses a bad, missing or old signature with 401", async () => {
    for (const header of [signWebhook(raw, "whsec_wrong"), undefined, signWebhook(raw, secret, Math.floor(Date.now() / 1000) - 600)]) {
      const { result, ctx } = await receive(header ? { "qwiktest-signature": header } : {});
      assert.deepEqual(result, { noWebhookResponse: true });
      assert.equal(ctx.response.statusCode, 401);
    }
  });

  it("refuses a body changed after signing", async () => {
    const { result } = await receive({ "qwiktest-signature": signWebhook(raw, secret) }, {}, envelope, Buffer.from(raw.replace('"score":62', '"score":99')));
    assert.deepEqual(result, { noWebhookResponse: true });
  });

  it("ignores other event types without starting the workflow", async () => {
    const other = SPEC.triggers.find((t) => t.event === "order.paid").sample;
    const otherRaw = JSON.stringify(other);
    const { result } = await receive({ "qwiktest-signature": signWebhook(otherRaw, secret) }, {}, other, Buffer.from(otherRaw));
    assert.equal(result.workflowData, undefined);
  });

  it("skips the check when Skip Signature Check is on", async () => {
    const { result } = await receive({}, { options: { skipSignature: true } });
    assert.deepEqual(result.workflowData, [[{ json: envelope }]]);
  });
});
