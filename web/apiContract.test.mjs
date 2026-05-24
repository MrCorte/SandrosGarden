import assert from "node:assert/strict";
import test from "node:test";
import {
  API_ENDPOINTS,
  buildAutoModeUrl,
  buildCropAssignmentUrl,
  buildManualWaterUrl,
  parseBooleanFlag
} from "./apiContract.mjs";

test("defines the ESP32 local API endpoints used by the dashboard", () => {
  assert.deepEqual(API_ENDPOINTS, {
    state: "/api/state",
    stop: "/api/stop",
    auto: "/api/auto",
    manualWater: "/api/zone/start",
    cropAssignment: "/api/zone/crop",
    calibration: "/api/zone/calibration"
  });
});

test("builds manual watering command urls", () => {
  assert.equal(buildManualWaterUrl("zone-2"), "/api/zone/start?id=zone-2");
});

test("builds crop assignment command urls", () => {
  assert.equal(
    buildCropAssignmentUrl("zone-1", "tomato"),
    "/api/zone/crop?id=zone-1&crop=tomato"
  );
});

test("builds auto mode command urls", () => {
  assert.equal(buildAutoModeUrl(true), "/api/auto?enabled=1");
  assert.equal(buildAutoModeUrl(false), "/api/auto?enabled=0");
});

test("parses boolean flags from firmware query params", () => {
  assert.equal(parseBooleanFlag("1"), true);
  assert.equal(parseBooleanFlag("true"), true);
  assert.equal(parseBooleanFlag("0"), false);
  assert.equal(parseBooleanFlag("false"), false);
});
