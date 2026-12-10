import assert from "node:assert/strict";
import test from "node:test";
import { createEsp32ApiClient, normalizeBaseUrl } from "./esp32ApiClient.mjs";

test("normalizes base urls without trailing slash", () => {
  assert.equal(normalizeBaseUrl("http://192.168.1.50/"), "http://192.168.1.50");
  assert.equal(normalizeBaseUrl(" http://garden.local "), "http://garden.local");
});

test("fetches hardware state from the ESP32 API", async () => {
  const calls = [];
  const client = createEsp32ApiClient("http://192.168.1.50", {
    fetch: async (url, options) => {
      calls.push({ url, options });
      return jsonResponse({
        autoEnabled: true,
        zones: [{ id: "zone-1", moisture: 42, rawReading: 2100 }]
      });
    }
  });

  const state = await client.getState();

  assert.deepEqual(state, {
    autoEnabled: true,
    zones: [{ id: "zone-1", moisture: 42, rawReading: 2100 }]
  });
  assert.equal(calls[0].url, "http://192.168.1.50/api/state");
  assert.equal(calls[0].options.method, "GET");
});

test("sends stop command to hardware", async () => {
  const calls = [];
  const client = createEsp32ApiClient("http://192.168.1.50", {
    fetch: async (url, options) => {
      calls.push({ url, options });
      return jsonResponse({ autoEnabled: false, zones: [] });
    }
  });

  await client.stopAll();

  assert.equal(calls[0].url, "http://192.168.1.50/api/stop");
  assert.equal(calls[0].options.method, "POST");
});

test("sends zone and crop commands to hardware", async () => {
  const calls = [];
  const client = createEsp32ApiClient("http://192.168.1.50", {
    fetch: async (url, options) => {
      calls.push({ url, options });
      return jsonResponse({ ok: true });
    }
  });

  await client.startZone("zone-2");
  await client.assignCrop("zone-1", "tomato");
  await client.setAutoEnabled(true);

  assert.equal(calls[0].url, "http://192.168.1.50/api/zone/start?id=zone-2");
  assert.equal(calls[1].url, "http://192.168.1.50/api/zone/crop?id=zone-1&crop=tomato");
  assert.equal(calls[2].url, "http://192.168.1.50/api/auto?enabled=1");
});

test("sends calibration values to hardware", async () => {
  const calls = [];
  const client = createEsp32ApiClient("http://192.168.1.50", {
    fetch: async (url, options) => {
      calls.push({ url, options });
      return jsonResponse({ ok: true });
    }
  });

  await client.calibrateZone("zone-1", { dry: 3200, wet: 1200 });

  assert.equal(
    calls[0].url,
    "http://192.168.1.50/api/zone/calibration?id=zone-1&dry=3200&wet=1200"
  );
  assert.equal(calls[0].options.method, "POST");
});

test("throws useful errors for failed hardware requests", async () => {
  const client = createEsp32ApiClient("http://192.168.1.50", {
    fetch: async () => ({
      ok: false,
      status: 404,
      text: async () => "{\"error\":\"unknown zone\"}"
    })
  });

  await assert.rejects(
    () => client.startZone("zone-99"),
    /ESP32 request failed: 404/
  );
});

function jsonResponse(payload) {
  return {
    ok: true,
    status: 200,
    json: async () => payload,
    text: async () => JSON.stringify(payload)
  };
}
