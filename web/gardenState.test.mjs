import assert from "node:assert/strict";
import test from "node:test";
import {
  createGardenState,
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
