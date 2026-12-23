// Fake n8n contexts for the tests: real HTTP to the local mock API (test/mock-api.cjs), never production.
import { createRequire } from "node:module";

export const require = createRequire(import.meta.url);
export const mock = require("./mock-api.cjs");

/** helpers.httpRequestWithAuthentication, done with fetch + the credential's Bearer key (as n8n's generic auth does). */
export function httpWith(credentials) {
  return async function (name, options) {
    if (name !== "qwiktestApi") throw new Error(`unexpected credential ${name}`);
    const url = new URL(options.baseURL + options.url);
    for (const [key, value] of Object.entries(options.qs ?? {})) url.searchParams.set(key, String(value));
    const res = await fetch(url, {
      method: options.method,
      headers: { ...options.headers, authorization: `Bearer ${credentials.apiKey}`, ...(options.body !== undefined ? { "content-type": "application/json" } : {}) },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : undefined;
    if (!res.ok) throw Object.assign(new Error(`Request failed with status code ${res.status}`), { httpCode: String(res.status), response: { body } });
    return body;
  };
}

const NODE = { id: "n1", name: "Qwiktest", type: "n8n-nodes-qwiktest.qwiktest", typeVersion: 1, position: [0, 0], parameters: {} };

/** A context for execute / loadOptions / hooks / webhook: `params` per item (or one object for all items). */
export function fakeContext({ api, params = {}, items = [{ json: {} }], staticData = {}, request = {}, headers = {}, continueOnFail = false }) {
  const credentials = { apiKey: api.key, baseUrl: api.url };
  const response = { statusCode: 200, sent: null, status(code) { this.statusCode = code; return this; }, send(text) { this.sent = text; return this; }, end() { return this; } };
  const paramFor = (index) => (Array.isArray(params) ? params[index] : params);
  const warnings = [];
  return {
    response,
    staticData,
    warnings,
    logger: { warn: (text) => warnings.push(text), info() {}, debug() {}, error() {} },
    getInputData: () => items,
    getNode: () => NODE,
    getCredentials: async () => credentials,
    continueOnFail: () => continueOnFail,
    getNodeParameter(name, indexOrFallback, fallback) {
      const index = typeof indexOrFallback === "number" ? indexOrFallback : 0;
      const value = paramFor(index)[name];
      return value === undefined ? (typeof indexOrFallback === "number" ? fallback : indexOrFallback) : value;
    },
    getWorkflowStaticData: () => staticData,
    getNodeWebhookUrl: () => "https://n8n.example.com/webhook/abc/webhook",
    getRequestObject: () => request,
    getResponseObject: () => response,
    getHeaderData: () => headers,
    getBodyData: () => request.body,
    helpers: { httpRequestWithAuthentication: httpWith(credentials) },
  };
}
