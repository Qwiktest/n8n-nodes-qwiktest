import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { fakeContext, mock, require } from "./helpers.mjs";

const { Qwiktest } = require("../dist/nodes/Qwiktest/Qwiktest.node.js");
const { OPERATIONS, ACTIONS, isTopLevel } = require("../dist/nodes/Qwiktest/description.js");
const { SPEC } = mock;

let api;
before(async () => (api = await mock.startMockApi()));
after(() => api.close());
beforeEach(() => api.reset());

/** A fixture case's input as n8n parameters: top-level fields, the rest in Additional Fields. */
function paramsFor(action, input) {
  const { resource, operation } = OPERATIONS[action.key];
  const params = { resource, operation, additionalFields: {} };
  for (const [key, value] of Object.entries(input)) {
    const field = action.fields.find((item) => item.key === key);
    if (isTopLevel(action, field)) params[key] = value;
    else params.additionalFields[key] = value;
  }
  return params;
}

async function run(action, input, extra = {}) {
  const ctx = fakeContext({ api, params: paramsFor(action, input), ...extra });
  return new Qwiktest().execute.call(ctx);
}

describe("Qwiktest node: every fixture case sends exactly the expected request", () => {
  for (const action of SPEC.actions) {
    for (const testCase of action.cases) {
      it(`${action.key}: ${testCase.name}`, async () => {
        const [out] = await run(action, testCase.input);
        const sent = api.requests.at(-1);
        assert.deepEqual({ method: sent.method, path: sent.path, query: sent.query, body: sent.body }, mock.expectedRequest(testCase));
        assert.equal(sent.headers.authorization, `Bearer ${api.key}`);
        assert.ok(out.length >= 1);
        assert.deepEqual(out[0].json, action.sample_output);
      });
    }
  }
});

describe("Qwiktest node: outputs and errors", () => {
  const byKey = (key) => SPEC.actions.find((action) => action.key === key);

  it("puts every operation on the node", () => {
    assert.deepEqual(Object.keys(OPERATIONS).sort(), SPEC.actions.map((action) => action.key).sort());
    assert.equal(ACTIONS.length, SPEC.actions.length);
  });

  it("returns one item per search result, paired with the input item", async () => {
    const [out] = await run(byKey("find_student"), { external_user_id: "user_1042" });
    assert.equal(out.length, byKey("find_student").sample_reply.data.length);
    assert.deepEqual(out[0].pairedItem, { item: 0 });
  });

  it("turns a failed enrolment row into an error, or an error item with Continue On Fail", async () => {
    const action = byKey("enroll_student");
    const failed = { data: [{ index: 0, status: "failed", enrollment_id: null, student_id: null, external_user_id: null, error: { code: "INVALID", message: "That email is not valid." } }], created: 0, existing: 0, failed: 1, invited: 0 };
    const original = action.sample_reply;
    const reply = SPEC.actions.find((item) => item.op === "enrollments.create");
    reply.sample_reply = failed;
    try {
      await assert.rejects(run(action, action.cases[1].input), /That email is not valid/);
      const [out] = await run(action, action.cases[1].input, { continueOnFail: true });
      assert.match(out[0].json.error, /That email is not valid/);
    } finally {
      reply.sample_reply = original;
    }
  });

  it("shows the API's own error message", async () => {
    api.failNext(403, "FORBIDDEN_SCOPE", "This API key does not have the scope this endpoint needs.");
    await assert.rejects(run(byKey("create_login_link"), byKey("create_login_link").cases[1].input), /does not have the scope/);
  });

  it("refuses before calling the API when required or one-of fields are empty, or both exclusive ones are set", async () => {
    await assert.rejects(run(byKey("enroll_student"), { name: "A", email: "a@example.com" }), /Test or Test series/);
    await assert.rejects(run(byKey("create_login_link"), { name: "A", email: "a@example.com" }), /Your student id is required/);
    await assert.rejects(
      run(byKey("enroll_student"), { name: "A", email: "a@example.com", test_id: "tst_00000000000000000000000000000001", series_id: "ser_00000000000000000000000000000001" }),
      /only one of/,
    );
    assert.equal(api.requests.length, 0);
  });

  it("leaves out empty JSON metadata and adds a zone to a bare date", async () => {
    const action = byKey("create_test_from_template");
    await run(action, { copy_from: "tst_00000000000000000000000000000001", name: "Mock", metadata: "{}", starts_at: "2026-12-28T04:30:00" });
    assert.deepEqual(api.requests.at(-1).body, { copy_from: "tst_00000000000000000000000000000001", name: "Mock", starts_at: "2026-12-28T04:30:00Z" });
  });

  it("fills the dropdowns (tests, groups; series is empty while the API answers 404)", async () => {
    const node = new Qwiktest();
    const ctx = fakeContext({ api });
    const tests = await node.methods.loadOptions.getTests.call(ctx);
    assert.deepEqual(tests[0], { name: SPEC.dynamic.tests.sample.data[0].name, value: SPEC.dynamic.tests.sample.data[0].test_id });
    assert.equal(api.requests.at(-1).query.limit, "100");
    const groups = await node.methods.loadOptions.getGroups.call(ctx);
    assert.equal(groups[0].value, SPEC.dynamic.groups.sample.data[0].group_id);
    api.failNext(404, "NOT_FOUND");
    assert.deepEqual(await node.methods.loadOptions.getSeries.call(ctx), []);
  });
});
