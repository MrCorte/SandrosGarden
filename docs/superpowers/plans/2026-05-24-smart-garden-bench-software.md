# Smart Garden Bench Software Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the software we can validate before hardware arrives: a tested garden-state model, a local dashboard simulator, and bench-test wiring documentation.

**Architecture:** Keep the core irrigation rules in a small pure JavaScript module so they can be tested without browser or hardware. The browser dashboard imports that module and simulates moisture readings and relay states. Hardware-specific wiring stays in documentation until the ESP32 board arrives.

**Tech Stack:** Vanilla HTML/CSS/JavaScript ES modules, Node.js built-in test runner, no external dependencies.

---

## File Structure

- Create `package.json`: project scripts for running tests and serving the static dashboard.
- Create `web/gardenState.mjs`: pure state-management functions for zones, watering, moisture values, and safety timer behavior.
- Create `web/gardenState.test.mjs`: Node tests for the core state rules.
- Create `web/index.html`: dashboard shell.
- Create `web/styles.css`: dashboard styling.
- Create `web/app.mjs`: browser controller that renders the dashboard and simulates moisture changes.
- Create `docs/hardware/bench-test-wiring.md`: first wiring guide for ESP32, relay, sensors, LED simulation, and safety notes.
- Modify `README.md`: add local development commands and current software status.

### Task 1: Tested Garden State Core

**Files:**
- Create: `package.json`
- Create: `web/gardenState.mjs`
- Test: `web/gardenState.test.mjs`

- [ ] **Step 1: Write the failing tests**

Create `package.json`:

```json
{
  "name": "sandrosgarden",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "serve": "python3 -m http.server 8080 --directory web"
  }
}
```

Create `web/gardenState.test.mjs`:

```javascript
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
npm test
```

Expected: FAIL with an error that `web/gardenState.mjs` cannot be found.

- [ ] **Step 3: Implement the garden state module**

Create `web/gardenState.mjs`:

```javascript
const DEFAULT_ZONE_COUNT = 3;
const DEFAULT_MAX_WATERING_SECONDS = 600;

export function createGardenState(options = {}) {
  const now = options.now ?? Date.now();
  const zoneCount = options.zoneCount ?? DEFAULT_ZONE_COUNT;

  return {
    activeZoneId: null,
    maxWateringSeconds: options.maxWateringSeconds ?? DEFAULT_MAX_WATERING_SECONDS,
    updatedAt: now,
    zones: Array.from({ length: zoneCount }, (_, index) => ({
      id: `zone-${index + 1}`,
      name: `Zona ${index + 1}`,
      moisture: null,
      status: "off",
      wateringStartedAt: null,
      wateringEndsAt: null
    }))
  };
}

export function setMoisture(state, zoneId, moisture, now = Date.now()) {
  assertKnownZone(state, zoneId);
  const clampedMoisture = Math.max(0, Math.min(100, Math.round(moisture)));

  return {
    ...state,
    updatedAt: now,
    zones: state.zones.map((zone) =>
      zone.id === zoneId ? { ...zone, moisture: clampedMoisture } : zone
    )
  };
}

export function startWatering(
  state,
  zoneId,
  maxWateringSeconds = state.maxWateringSeconds,
  now = Date.now()
) {
  assertKnownZone(state, zoneId);
  const wateringEndsAt = now + maxWateringSeconds * 1000;

  return {
    ...state,
    activeZoneId: zoneId,
    updatedAt: now,
    zones: state.zones.map((zone) => ({
      ...zone,
      status: zone.id === zoneId ? "on" : "off",
      wateringStartedAt: zone.id === zoneId ? now : null,
      wateringEndsAt: zone.id === zoneId ? wateringEndsAt : null
    }))
  };
}

export function stopAllZones(state, now = Date.now()) {
  return {
    ...state,
    activeZoneId: null,
    updatedAt: now,
    zones: state.zones.map((zone) => ({
      ...zone,
      status: "off",
      wateringStartedAt: null,
      wateringEndsAt: null
    }))
  };
}

export function tickGardenState(state, now = Date.now()) {
  const activeZone = state.zones.find((zone) => zone.id === state.activeZoneId);

  if (!activeZone || activeZone.wateringEndsAt === null || now < activeZone.wateringEndsAt) {
    return { ...state, updatedAt: now };
  }

  return stopAllZones(state, now);
}

function assertKnownZone(state, zoneId) {
  if (!state.zones.some((zone) => zone.id === zoneId)) {
    throw new Error(`Unknown zone: ${zoneId}`);
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run:

```bash
npm test
```

Expected: PASS for 5 tests.

- [ ] **Step 5: Commit**

```bash
git add package.json web/gardenState.mjs web/gardenState.test.mjs
git commit -m "feat: add tested garden state core"
```

### Task 2: Local Dashboard Simulator

**Files:**
- Create: `web/index.html`
- Create: `web/styles.css`
- Create: `web/app.mjs`
- Modify: `README.md`

- [ ] **Step 1: Create dashboard files**

Create `web/index.html`:

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>SandrosGarden</title>
    <link rel="stylesheet" href="./styles.css">
  </head>
  <body>
    <main class="app-shell">
      <section class="toolbar" aria-label="Controlli principali">
        <div>
          <h1>SandrosGarden</h1>
          <p id="last-updated">In attesa dati</p>
        </div>
        <button id="stop-all" class="danger-button" type="button">Stop</button>
      </section>

      <section id="zones" class="zone-grid" aria-label="Zone irrigazione"></section>
    </main>

    <template id="zone-card-template">
      <article class="zone-card">
        <header>
          <h2></h2>
          <span class="status-pill"></span>
        </header>
        <div class="moisture-row">
          <span>Umidita</span>
          <strong class="moisture-value"></strong>
        </div>
        <progress class="moisture-meter" max="100" value="0"></progress>
        <button class="water-button" type="button">Bagna</button>
      </article>
    </template>

    <script type="module" src="./app.mjs"></script>
  </body>
</html>
```

Create `web/styles.css`:

```css
:root {
  color-scheme: light;
  --background: #f6f3ea;
  --surface: #ffffff;
  --ink: #1d2a22;
  --muted: #657266;
  --accent: #1f7a4d;
  --accent-dark: #155a38;
  --danger: #b42318;
  --border: #d9dfd4;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  background: var(--background);
  color: var(--ink);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

button {
  border: 0;
  cursor: pointer;
  font: inherit;
}

.app-shell {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 32px 0;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.toolbar h1 {
  margin: 0;
  font-size: clamp(2rem, 6vw, 4rem);
  line-height: 1;
}

.toolbar p {
  margin: 8px 0 0;
  color: var(--muted);
}

.danger-button,
.water-button {
  min-height: 44px;
  border-radius: 8px;
  padding: 0 18px;
  font-weight: 700;
}

.danger-button {
  background: var(--danger);
  color: #ffffff;
}

.zone-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.zone-card {
  min-height: 240px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 12px 30px rgba(29, 42, 34, 0.08);
}

.zone-card header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.zone-card h2 {
  margin: 0;
  font-size: 1.2rem;
}

.status-pill {
  border-radius: 999px;
  padding: 6px 10px;
  background: #e9eee6;
  color: var(--muted);
  font-size: 0.85rem;
  font-weight: 700;
}

.status-pill.is-on {
  background: #d9f8e6;
  color: var(--accent-dark);
}

.moisture-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-top: 28px;
}

.moisture-row span {
  color: var(--muted);
}

.moisture-row strong {
  font-size: 2rem;
}

.moisture-meter {
  width: 100%;
  height: 18px;
  margin: 18px 0 28px;
  accent-color: var(--accent);
}

.water-button {
  width: 100%;
  background: var(--accent);
  color: #ffffff;
}

.water-button:hover {
  background: var(--accent-dark);
}
```

Create `web/app.mjs`:

```javascript
import {
  createGardenState,
  setMoisture,
  startWatering,
  stopAllZones,
  tickGardenState
} from "./gardenState.mjs";

const zonesElement = document.querySelector("#zones");
const lastUpdatedElement = document.querySelector("#last-updated");
const stopAllButton = document.querySelector("#stop-all");
const template = document.querySelector("#zone-card-template");

let state = seedMoisture(createGardenState({ maxWateringSeconds: 600 }));

stopAllButton.addEventListener("click", () => {
  state = stopAllZones(state);
  render();
});

setInterval(() => {
  state = tickGardenState(simulateMoistureDrift(state));
  render();
}, 1000);

render();

function render() {
  zonesElement.replaceChildren(...state.zones.map(renderZoneCard));
  lastUpdatedElement.textContent = `Ultimo aggiornamento: ${new Date(state.updatedAt).toLocaleTimeString("it-IT")}`;
}

function renderZoneCard(zone) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".zone-card");
  const title = fragment.querySelector("h2");
  const status = fragment.querySelector(".status-pill");
  const moistureValue = fragment.querySelector(".moisture-value");
  const moistureMeter = fragment.querySelector(".moisture-meter");
  const waterButton = fragment.querySelector(".water-button");

  title.textContent = zone.name;
  status.textContent = zone.status === "on" ? "Accesa" : "Spenta";
  status.classList.toggle("is-on", zone.status === "on");
  moistureValue.textContent = zone.moisture === null ? "--" : `${zone.moisture}%`;
  moistureMeter.value = zone.moisture ?? 0;
  waterButton.disabled = zone.status === "on";
  waterButton.textContent = zone.status === "on" ? "In corso" : "Bagna";
  waterButton.addEventListener("click", () => {
    state = startWatering(state, zone.id);
    render();
  });

  card.dataset.zoneId = zone.id;
  return fragment;
}

function seedMoisture(nextState) {
  return nextState.zones.reduce(
    (currentState, zone, index) => setMoisture(currentState, zone.id, 38 + index * 12),
    nextState
  );
}

function simulateMoistureDrift(nextState) {
  return nextState.zones.reduce((currentState, zone) => {
    const current = zone.moisture ?? 50;
    const delta = zone.status === "on" ? 2 : -1;
    return setMoisture(currentState, zone.id, current + delta);
  }, nextState);
}
```

- [ ] **Step 2: Update README commands**

Append to `README.md`:

```markdown

## Local Software Prototype

Run tests:

```bash
npm test
```

Run the local dashboard simulator:

```bash
npm run serve
```

Then open:

```text
http://localhost:8080
```
```

- [ ] **Step 3: Run tests**

Run:

```bash
npm test
```

Expected: PASS for 5 tests.

- [ ] **Step 4: Run local server smoke test**

Run:

```bash
npm run serve
```

Expected: Python HTTP server starts on port 8080 and serves `web/index.html`.

- [ ] **Step 5: Commit**

```bash
git add README.md web/index.html web/styles.css web/app.mjs
git commit -m "feat: add local dashboard simulator"
```

### Task 3: Bench-Test Wiring Guide

**Files:**
- Create: `docs/hardware/bench-test-wiring.md`
- Modify: `README.md`

- [ ] **Step 1: Create wiring guide**

Create `docs/hardware/bench-test-wiring.md`:

```markdown
# Bench-Test Wiring Guide

This guide covers the first bench test without water, valves, or 12V irrigation hardware.

## Goal

Validate the ESP32, soil moisture sensors, relay module, LED simulation, and dashboard behavior before buying or connecting the hydraulic parts.

## Parts

- ESP32-S3 DevKit.
- USB-C data cable.
- Breadboard.
- Dupont jumper wires.
- 3 capacitive soil moisture sensors.
- 4-channel 5V relay module.
- LEDs and 220 ohm or 330 ohm resistors.

## Sensor Rule

Power the capacitive soil moisture sensors from 3.3V, not 5V.

The ESP32 analog pins must not receive more than 3.3V.

## Relay Rule

The relay module is powered from 5V. The ESP32 control pins are 3.3V logic.

Many 5V relay modules accept 3.3V control signals, but this must be tested before relying on it. If the relay does not switch reliably, replace it with a MOSFET driver module or add an intermediate transistor driver.

## LED Simulation

Use LEDs to represent future irrigation zones:

- LED 1 means zone 1 valve would be open.
- LED 2 means zone 2 valve would be open.
- LED 3 means zone 3 valve would be open.

Each LED needs a resistor in series.

## First Test Order

1. Connect ESP32 by USB and upload a blink sketch.
2. Read one moisture sensor from an analog pin.
3. Read all moisture sensors.
4. Switch relay channel 1.
5. Switch relay channels 1, 2, and 3 one at a time.
6. Confirm only one simulated zone can be active at once.
7. Confirm Stop turns all simulated zones off.

## Safety Notes

- Do not connect 12V valves during the first test.
- Do not connect anything to mains voltage.
- Keep the USB-powered bench test separate from the future irrigation power system.
- Label each wire once the pinout is confirmed.
```

- [ ] **Step 2: Link wiring guide from README**

Append to `README.md`:

```markdown

## Bench Testing

Before connecting water or 12V valves, follow:

- [Bench-Test Wiring Guide](docs/hardware/bench-test-wiring.md)
```

- [ ] **Step 3: Verify docs are present**

Run:

```bash
test -f docs/hardware/bench-test-wiring.md
test -f README.md
```

Expected: both commands exit with status 0.

- [ ] **Step 4: Commit**

```bash
git add README.md docs/hardware/bench-test-wiring.md
git commit -m "docs: add bench test wiring guide"
```

## Self-Review

- Spec coverage: this plan implements the V1 dashboard behavior in simulated form, the one-zone-at-a-time rule, safety timer behavior, Stop behavior, moisture display, and bench-test path. It intentionally defers ESP32 firmware and real valves until hardware is available.
- Placeholder scan: no TBD/TODO placeholders remain.
- Type consistency: zone IDs, function names, and status values are consistent across tests, state module, and dashboard code.
