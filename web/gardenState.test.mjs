import assert from "node:assert/strict";
import test from "node:test";
import { CROP_CATALOG } from "./cropCatalog.mjs";
import {
  assignCropToZone,
  createGardenState,
  runAutomationCycle,
  setMoisture,
  startWatering,
  stopAllZones,
  tickGardenState
} from "./gardenState.mjs";

test("creates three zones with all valves off", () => {
  const state = createGardenState();

  assert.equal(state.zones.length, 3);
  assert.deepEqual(
    state.zones.map((zone) => zone.status),
    ["off", "off", "off"]
  );
  assert.equal(state.activeZoneId, null);
});

test("stores moisture readings for a zone", () => {
  const state = createGardenState();
  const next = setMoisture(state, "zone-1", 42);

  assert.equal(next.zones[0].moisture, 42);
  assert.equal(state.zones[0].moisture, null);
});

test("watering one zone turns all other zones off", () => {
  const state = createGardenState();
  const zoneOneActive = startWatering(state, "zone-1", 600);
  const zoneTwoActive = startWatering(zoneOneActive, "zone-2", 600);

  assert.equal(zoneTwoActive.activeZoneId, "zone-2");
  assert.deepEqual(
    zoneTwoActive.zones.map((zone) => zone.status),
    ["off", "on", "off"]
  );
});

test("safety timer closes the active zone", () => {
  const state = createGardenState({ now: 1000 });
  const watering = startWatering(state, "zone-1", 10, 1000);
  const stillOpen = tickGardenState(watering, 10_999);
  const closed = tickGardenState(watering, 11_000);

  assert.equal(stillOpen.zones[0].status, "on");
  assert.equal(closed.zones[0].status, "off");
  assert.equal(closed.activeZoneId, null);
});

test("stopAllZones closes every zone immediately", () => {
  const state = startWatering(createGardenState(), "zone-1", 600);
  const stopped = stopAllZones(state);

  assert.equal(stopped.activeZoneId, null);
  assert.deepEqual(
    stopped.zones.map((zone) => zone.status),
    ["off", "off", "off"]
  );
});

test("catalog contains a broad set of crops with numeric thresholds", () => {
  assert.ok(CROP_CATALOG.length >= 20);

  const tomato = CROP_CATALOG.find((crop) => crop.id === "tomato");

  assert.equal(tomato.name, "Pomodoro");
  assert.equal(typeof tomato.minMoisture, "number");
  assert.equal(typeof tomato.targetMoisture, "number");
  assert.ok(tomato.minMoisture < tomato.targetMoisture);
  assert.equal(typeof tomato.maxWateringSeconds, "number");
  assert.equal(typeof tomato.cooldownSeconds, "number");
});

test("assigns a crop to a zone without mutating previous state", () => {
  const state = createGardenState();
  const next = assignCropToZone(state, "zone-1", "tomato", 2000);

  assert.equal(next.zones[0].cropId, "tomato");
  assert.equal(next.updatedAt, 2000);
  assert.equal(state.zones[0].cropId, null);
});

test("automatic cycle starts watering the driest eligible zone", () => {
  let state = createGardenState({ now: 1000, autoEnabled: true });
  state = assignCropToZone(state, "zone-1", "tomato", 1000);
  state = assignCropToZone(state, "zone-2", "lettuce", 1000);
  state = setMoisture(state, "zone-1", 30, 1000);
  state = setMoisture(state, "zone-2", 35, 1000);

  const next = runAutomationCycle(state, 1000);

  assert.equal(next.activeZoneId, "zone-2");
  assert.deepEqual(
    next.zones.map((zone) => zone.status),
    ["off", "on", "off"]
  );
});

test("automatic cycle stops watering when the target threshold is reached", () => {
  let state = createGardenState({ now: 1000, autoEnabled: true });
  state = assignCropToZone(state, "zone-1", "tomato", 1000);
  state = setMoisture(state, "zone-1", 30, 1000);
  state = runAutomationCycle(state, 1000);
  state = setMoisture(state, "zone-1", 56, 2000);

  const stopped = runAutomationCycle(state, 2000);

  assert.equal(stopped.activeZoneId, null);
  assert.equal(stopped.zones[0].status, "off");
  assert.equal(stopped.zones[0].lastWateredAt, 2000);
});

test("automatic cycle skips zones still in cooldown", () => {
  let state = createGardenState({ now: 1000, autoEnabled: true });
  state = assignCropToZone(state, "zone-1", "lettuce", 1000);
  state = setMoisture(state, "zone-1", 30, 1000);
  state = runAutomationCycle(state, 1000);
  state = setMoisture(state, "zone-1", 70, 2000);
  state = runAutomationCycle(state, 2000);
  state = setMoisture(state, "zone-1", 20, 3000);

  const cooledDown = runAutomationCycle(state, 3000);

  assert.equal(cooledDown.activeZoneId, null);
  assert.equal(cooledDown.zones[0].status, "off");
});

test("automatic cycle applies cooldown when max watering time expires", () => {
  let state = createGardenState({ now: 1000, autoEnabled: true });
  state = assignCropToZone(state, "zone-1", "radish", 1000);
  state = setMoisture(state, "zone-1", 20, 1000);
  state = runAutomationCycle(state, 1000);

  const afterTimeout = runAutomationCycle(state, 301_000);
  const immediateRetry = runAutomationCycle(afterTimeout, 302_000);

  assert.equal(afterTimeout.activeZoneId, null);
  assert.equal(afterTimeout.zones[0].lastWateredAt, 301_000);
  assert.equal(immediateRetry.activeZoneId, null);
});
