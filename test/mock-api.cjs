/**
 * A tiny local stand-in for open.qwiktest.in, used by every no-code app's tests (never production).
 *
 * - Answers only the operations in qwiktest-no-code.json (`ops`), with the same error shape as the real API.
 * - Refuses a missing / wrong key (401) and any body or query key the real schema does not accept (400 UNKNOWN_FIELD).
 * - Replies with the fixture samples; webhook endpoints are kept in memory (DELETE is idempotent, 204).
 * - Records every request (`requests`) so tests can compare them with the fixture `cases`.
 *
 *   const { startMockApi, signWebhook } = require("./mock-api.cjs");
 *   const api = await startMockApi();        // api.url, api.key, api.requests, api.endpoints, api.close()
 */
const http = require("node:http");
const crypto = require("node:crypto");
const SPEC = require("./qwiktest-no-code.json");

const MOCK_KEY = "qt_test_mockmockmockmockmockmockmock";

function errorBody(code, message) {
  return { error: { code, message, request_id: "req_mock", doc_url: `https://qwiktest.in/developers/errors#${code}` } };
}

const MATCHERS = Object.entries(SPEC.ops).map(([name, op]) => ({
  name,
  op,
  re: new RegExp(`^${op.path.replace(/\{[a-z_]+\}/g, "([^/]+)")}$`),
  params: (op.path.match(/\{([a-z_]+)\}/g) || []).map((part) => part.slice(1, -1)),
}));

function match(method, path) {
  for (const matcher of MATCHERS) {
    if (matcher.op.method !== method) continue;
    const found = matcher.re.exec(path);
    if (found) return { ...matcher, values: Object.fromEntries(matcher.params.map((name, i) => [name, decodeURIComponent(found[i + 1])])) };
  }
  return null;
}

/** Signs a body like the real API (Qwiktest-Signature: t=…,v1=…). */
function signWebhook(body, secret, timestampSeconds = Math.floor(Date.now() / 1000)) {
  const v1 = crypto.createHmac("sha256", secret).update(`${timestampSeconds}.${body}`).digest("hex");
  return `t=${timestampSeconds},v1=${v1}`;
}

function replyFor(name, input, state) {
  const action = SPEC.actions.find((item) => item.op === name);
  if (action) return action.sample_reply;
  const dynamic = Object.values(SPEC.dynamic).find((item) => item.op === name);
  if (dynamic) return dynamic.sample;
  return null;
}

function startMockApi(options = {}) {
  const key = options.key || MOCK_KEY;
  const state = { requests: [], endpoints: new Map(), events: [], failNext: null, seq: 0 };
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const url = new URL(req.url, "http://mock");
      const query = Object.fromEntries(url.searchParams.entries());
      let body = null;
      if (raw) {
        try {
          body = JSON.parse(raw);
        } catch {
          body = raw;
        }
      }
      state.requests.push({ method: req.method, path: url.pathname, query, body, headers: req.headers });
      const send = (status, payload) => {
        res.writeHead(status, payload === undefined ? {} : { "content-type": "application/json" });
        res.end(payload === undefined ? undefined : JSON.stringify(payload));
      };
      if (req.headers.authorization !== `Bearer ${key}`) return send(401, errorBody("UNAUTHORIZED", "Missing or invalid API key."));
      if (state.failNext) {
        const { status, code, message } = state.failNext;
        state.failNext = null;
        return send(status, errorBody(code, message));
      }
      const found = match(req.method, url.pathname);
      if (!found) return send(404, errorBody("NOT_FOUND", "Not found."));
      const { name, op, values } = found;
      if (op.body_keys && body && typeof body === "object") {
        const unknown = Object.keys(body).filter((field) => !op.body_keys.includes(field));
        if (unknown.length) return send(400, errorBody("UNKNOWN_FIELD", `Unknown field: ${unknown.join(", ")}`));
      }
      if (op.query_keys) {
        const unknown = Object.keys(query).filter((field) => !op.query_keys.includes(field));
        if (unknown.length) return send(400, errorBody("UNKNOWN_FIELD", `Unknown query parameter: ${unknown.join(", ")}`));
      }
      switch (name) {
        case "me":
          return send(200, SPEC.auth.sample);
        case "webhook_endpoints.create": {
          if (!body || typeof body.url !== "string" || !body.url.startsWith("https://")) {
            return send(400, errorBody("WEBHOOK_URL_NOT_ALLOWED", "The webhook address must be https on one of your allowed domains (Developers → Allowed domains)."));
          }
          state.seq += 1;
          const endpoint = {
            ...SPEC.webhook.created_sample,
            endpoint_id: `whk_${String(state.seq).padStart(32, "0")}`,
            url: body.url,
            mode: "test",
            events: body.events || ["*"],
            include_contact: body.include_contact === true,
            secret: `whsec_mock${String(state.seq).padStart(30, "0")}`,
          };
          state.endpoints.set(endpoint.endpoint_id, endpoint);
          return send(201, endpoint);
        }
        case "webhook_endpoints.delete":
          state.endpoints.delete(values.endpoint_id);
          return send(204);
        case "events.sample": {
          const trigger = SPEC.triggers.find((item) => item.event === values.type);
          return trigger ? send(200, trigger.sample) : send(404, errorBody("NOT_FOUND", "Not found."));
        }
        case "events.list": {
          const data = state.events.filter((event) => !query.type || event.type === query.type).slice(0, Number(query.limit || 20));
          return send(200, { data, next_cursor: null });
        }
        default: {
          const reply = replyFor(name, { ...values, ...(body || {}), ...query }, state);
          return reply === null ? send(404, errorBody("NOT_FOUND", "Not found.")) : send(op.method === "POST" && name !== "enrollments.create" && name !== "groups.members.add" ? 201 : 200, reply);
        }
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}`,
        key,
        get requests() {
          return state.requests;
        },
        endpoints: state.endpoints,
        events: state.events,
        /** The next request answers with this error. */
        failNext(status, code, message = "Mock failure.") {
          state.failNext = { status, code, message };
        },
        reset() {
          state.requests.length = 0;
          state.endpoints.clear();
          state.events.length = 0;
        },
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}

/**
 * The request a tool should send for a fixture case, in the form the mock records ({method, path, query, body}).
 * Query values arrive as strings over HTTP, so compare with `String()`ed values.
 */
function expectedRequest(testCase) {
  const query = Object.fromEntries(Object.entries(testCase.request.query).map(([name, value]) => [name, String(value)]));
  return { method: testCase.request.method, path: testCase.request.path, query, body: testCase.request.body };
}

module.exports = { startMockApi, signWebhook, expectedRequest, MOCK_KEY, SPEC };
