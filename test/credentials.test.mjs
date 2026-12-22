import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { require } from "./helpers.mjs";

const { QwiktestApi } = require("../dist/credentials/QwiktestApi.credentials.js");

describe("Qwiktest API credentials", () => {
  const credential = new QwiktestApi();
  it("tests the key with GET /v1/me on the base URL", () => {
    assert.deepEqual(credential.test.request, { baseURL: "={{$credentials.baseUrl}}", url: "/v1/me", method: "GET" });
  });
  it("sends the key as a Bearer token", () => {
    assert.deepEqual(credential.authenticate, { type: "generic", properties: { headers: { Authorization: "=Bearer {{$credentials.apiKey}}" } } });
  });
  it("keeps the key secret and defaults to open.qwiktest.in", () => {
    const key = credential.properties.find((p) => p.name === "apiKey");
    assert.equal(key.typeOptions.password, true);
    assert.equal(credential.properties.find((p) => p.name === "baseUrl").default, "https://open.qwiktest.in");
  });
});
