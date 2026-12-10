// File generato da scripts/buildFirmwareAssets.mjs: non modificarlo a mano.
// Rigeneralo con `npm run build:firmware` dopo ogni modifica in web/.
#pragma once

#include <Arduino.h>

struct WebAsset {
  const char *path;
  const char *contentType;
  const char *body;
};

static const char WEB_ASSET_0[] PROGMEM = R"SG_ASSET(<!doctype html>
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
        <div class="toolbar-actions">
          <label class="mode-field">
            <span>Fonte</span>
            <select id="data-source">
              <option value="simulator">Simulatore</option>
              <option value="hardware">ESP32</option>
            </select>
          </label>
          <label class="auto-toggle">
            <input id="auto-toggle" type="checkbox">
            <span>Auto</span>
          </label>
          <button id="stop-all" class="danger-button" type="button">Stop</button>
        </div>
      </section>

      <section id="hardware-panel" class="hardware-panel" hidden>
        <label>
          <span>URL ESP32</span>
          <input id="hardware-url" type="url" value="http://192.168.1.50" inputmode="url">
        </label>
        <p id="connection-status">Non connesso</p>
      </section>

      <section id="zones" class="zone-grid" aria-label="Zone irrigazione"></section>
    </main>

    <template id="zone-card-template">
      <article class="zone-card">
        <header>
          <h2></h2>
          <span class="status-pill"></span>
        </header>
        <label class="crop-field">
          <span>Vegetale</span>
          <select class="crop-select"></select>
        </label>
        <div class="moisture-row">
          <span>Umidita</span>
          <strong class="moisture-value"></strong>
        </div>
        <progress class="moisture-meter" max="100" value="0"></progress>
        <dl class="thresholds">
          <div>
            <dt>Min</dt>
            <dd class="min-threshold"></dd>
          </div>
          <div>
            <dt>Target</dt>
            <dd class="target-threshold"></dd>
          </div>
          <div>
            <dt>Raw</dt>
            <dd class="raw-reading"></dd>
          </div>
        </dl>
        <form class="calibration-form">
          <label>
            <span>Dry</span>
            <input class="dry-reading" type="number" min="0" max="4095" step="1">
          </label>
          <label>
            <span>Wet</span>
            <input class="wet-reading" type="number" min="0" max="4095" step="1">
          </label>
          <button class="calibrate-button" type="submit">Calibra</button>
        </form>
        <button class="water-button" type="button">Bagna</button>
      </article>
    </template>

    <script type="module" src="./app.mjs"></script>
  </body>
</html>
)SG_ASSET";

static const char WEB_ASSET_1[] PROGMEM = R"SG_ASSET(:root {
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

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.auto-toggle,
.mode-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0 14px;
  background: var(--surface);
  font-weight: 700;
}

.mode-field select {
  min-height: 32px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: #ffffff;
  color: var(--ink);
  font: inherit;
}

.auto-toggle input {
  width: 18px;
  height: 18px;
  accent-color: var(--accent);
}

.hardware-panel {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) auto;
  align-items: end;
  gap: 16px;
  margin-bottom: 24px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  background: var(--surface);
}

.hardware-panel label {
  display: grid;
  gap: 8px;
}

.hardware-panel span,
.hardware-panel p {
  color: var(--muted);
}

.hardware-panel input {
  min-height: 40px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0 10px;
  font: inherit;
}

.hardware-panel p {
  margin: 0;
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

.status-pill.is-fault {
  background: #fde2e1;
  color: #9b1c1c;
}

.crop-field {
  display: grid;
  gap: 8px;
  margin-top: 20px;
}

.crop-field span {
  color: var(--muted);
  font-size: 0.9rem;
}

.crop-select {
  min-height: 40px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0 10px;
  background: #ffffff;
  color: var(--ink);
  font: inherit;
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
  margin: 18px 0;
  accent-color: var(--accent);
}

.thresholds {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin: 0 0 20px;
}

.thresholds div {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px;
  background: #fbfcf8;
}

.thresholds dt {
  color: var(--muted);
  font-size: 0.85rem;
}

.thresholds dd {
  margin: 4px 0 0;
  font-size: 1.2rem;
  font-weight: 800;
}

.calibration-form {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 10px;
  margin-bottom: 16px;
}

.calibration-form label {
  display: grid;
  gap: 6px;
}

.calibration-form span {
  color: var(--muted);
  font-size: 0.85rem;
}

.calibration-form input {
  min-width: 0;
  min-height: 38px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0 8px;
  font: inherit;
}

.calibrate-button {
  align-self: end;
  min-height: 38px;
  border-radius: 8px;
  padding: 0 12px;
  background: #26382d;
  color: #ffffff;
  font-weight: 700;
}

.water-button {
  width: 100%;
  background: var(--accent);
  color: #ffffff;
}

.water-button:hover {
  background: var(--accent-dark);
}

.water-button:disabled {
  cursor: default;
  background: #9aa89b;
}

@media (max-width: 620px) {
  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .toolbar-actions,
  .danger-button {
    width: 100%;
  }

  .auto-toggle {
    flex: 1;
  }

  .hardware-panel {
    grid-template-columns: 1fr;
  }

  .calibration-form,
  .thresholds {
    grid-template-columns: 1fr;
  }
}
)SG_ASSET";

static const char WEB_ASSET_2[] PROGMEM = R"SG_ASSET(import { CROP_CATALOG, findCrop } from "./cropCatalog.mjs";
import { createEsp32ApiClient } from "./esp32ApiClient.mjs";
import {
  assignCropToZone,
  createGardenState,
  runAutomationCycle,
  setMoisture,
  startWatering,
  stopAllZones
} from "./gardenState.mjs";

const zonesElement = document.querySelector("#zones");
const lastUpdatedElement = document.querySelector("#last-updated");
const stopAllButton = document.querySelector("#stop-all");
const autoToggle = document.querySelector("#auto-toggle");
const dataSourceSelect = document.querySelector("#data-source");
const hardwarePanel = document.querySelector("#hardware-panel");
const hardwareUrlInput = document.querySelector("#hardware-url");
const connectionStatusElement = document.querySelector("#connection-status");
const template = document.querySelector("#zone-card-template");
const zoneElements = new Map();

let state = seedDemoState(createGardenState({ autoEnabled: false, maxWateringSeconds: 600 }));
let dataSource = "simulator";

stopAllButton.addEventListener("click", async () => {
  await runCommand(async () => {
    if (dataSource === "hardware") {
      state = await getHardwareClient().stopAll();
    } else {
      state = {
        ...stopAllZones(state),
        autoEnabled: false
      };
    }
    autoToggle.checked = false;
  });
  render();
});

autoToggle.addEventListener("change", async () => {
  await runCommand(async () => {
    if (dataSource === "hardware") {
      state = await getHardwareClient().setAutoEnabled(autoToggle.checked);
    } else {
      state = {
        ...state,
        autoEnabled: autoToggle.checked,
        updatedAt: Date.now()
      };
    }
  });
  render();
});

dataSourceSelect.addEventListener("change", async () => {
  dataSource = dataSourceSelect.value;
  hardwarePanel.hidden = dataSource !== "hardware";
  await refreshState();
});

hardwareUrlInput.addEventListener("change", async () => {
  await refreshState();
});

setInterval(async () => {
  await refreshState();
}, 1000);

render();
detectEmbeddedHardware();

// Quando la pagina e' servita direttamente dall'ESP32, /api/state risponde sulla
// stessa origine: in quel caso passiamo subito alla modalita' ESP32.
async function detectEmbeddedHardware() {
  if (!/^https?:$/.test(window.location.protocol)) {
    return;
  }

  try {
    const embeddedState = await createEsp32ApiClient(window.location.origin).getState();
    if (!Array.isArray(embeddedState?.zones)) {
      return;
    }
    hardwareUrlInput.value = window.location.origin;
    dataSourceSelect.value = "hardware";
    dataSource = "hardware";
    hardwarePanel.hidden = false;
    state = embeddedState;
    connectionStatusElement.textContent = "Connesso";
    render();
  } catch {
    // Nessun ESP32 sulla stessa origine: resta il simulatore.
  }
}

async function refreshState() {
  await runCommand(async () => {
    if (dataSource === "hardware") {
      state = await getHardwareClient().getState();
    } else {
      state = runAutomationCycle(simulateMoistureDrift(state));
    }
  });
  render();
}

function render() {
  autoToggle.checked = state.autoEnabled;
  ensureZoneCards();
  state.zones.forEach(updateZoneCard);
  lastUpdatedElement.textContent = `Ultimo aggiornamento: ${new Date(state.updatedAt ?? Date.now()).toLocaleTimeString("it-IT")}`;
}

function ensureZoneCards() {
  state.zones.forEach((zone) => {
    if (zoneElements.has(zone.id)) {
      return;
    }

    const card = createZoneCard(zone);
    zoneElements.set(zone.id, card);
    zonesElement.append(card);
  });
}

function createZoneCard(zone) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".zone-card");
  const title = card.querySelector("h2");
  const cropSelect = card.querySelector(".crop-select");
  const calibrationForm = card.querySelector(".calibration-form");
  const waterButton = card.querySelector(".water-button");

  title.textContent = zone.name;
  cropSelect.replaceChildren(...CROP_CATALOG.map(renderCropOption));
  cropSelect.addEventListener("change", async () => {
    await runCommand(async () => {
      if (dataSource === "hardware") {
        state = await getHardwareClient().assignCrop(zone.id, cropSelect.value);
      } else {
        state = assignCropToZone(state, zone.id, cropSelect.value);
      }
    });
    render();
  });
  calibrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const dryInput = card.querySelector(".dry-reading");
    const wetInput = card.querySelector(".wet-reading");

    await runCommand(async () => {
      if (dataSource === "hardware") {
        state = await getHardwareClient().calibrateZone(zone.id, {
          dry: Number(dryInput.value),
          wet: Number(wetInput.value)
        });
      } else {
        state = setZoneCalibration(state, zone.id, Number(dryInput.value), Number(wetInput.value));
      }
    });
    render();
  });
  waterButton.addEventListener("click", async () => {
    await runCommand(async () => {
      if (dataSource === "hardware") {
        state = await getHardwareClient().startZone(zone.id);
      } else {
        state = startWatering(state, zone.id);
      }
    });
    render();
  });

  card.dataset.zoneId = zone.id;
  return card;
}

function updateZoneCard(zone) {
  const card = zoneElements.get(zone.id);
  const status = card.querySelector(".status-pill");
  const cropSelect = card.querySelector(".crop-select");
  const moistureValue = card.querySelector(".moisture-value");
  const moistureMeter = card.querySelector(".moisture-meter");
  const minThreshold = card.querySelector(".min-threshold");
  const targetThreshold = card.querySelector(".target-threshold");
  const rawReading = card.querySelector(".raw-reading");
  const dryReading = card.querySelector(".dry-reading");
  const wetReading = card.querySelector(".wet-reading");
  const waterButton = card.querySelector(".water-button");
  const crop = zone.cropId ? findCrop(zone.cropId) : null;

  const sensorFault = zone.sensorFault === true;
  status.textContent = sensorFault ? "Sensore da controllare" : zone.status === "on" ? "Accesa" : "Spenta";
  status.classList.toggle("is-on", zone.status === "on" && !sensorFault);
  status.classList.toggle("is-fault", sensorFault);
  cropSelect.value = zone.cropId ?? CROP_CATALOG[0].id;
  moistureValue.textContent = sensorFault || zone.moisture === null ? "--" : `${zone.moisture}%`;
  moistureMeter.value = zone.moisture ?? 0;
  minThreshold.textContent = crop ? `${crop.minMoisture}%` : "--";
  targetThreshold.textContent = crop ? `${crop.targetMoisture}%` : "--";
  rawReading.textContent = zone.rawReading ?? "--";
  if (document.activeElement !== dryReading) {
    dryReading.value = zone.dryReading ?? 3200;
  }
  if (document.activeElement !== wetReading) {
    wetReading.value = zone.wetReading ?? 1200;
  }
  waterButton.disabled = zone.status === "on" || sensorFault;
  waterButton.textContent = sensorFault ? "Sensore guasto" : zone.status === "on" ? "In corso" : "Bagna";
}

function renderCropOption(crop) {
  const option = document.createElement("option");
  option.value = crop.id;
  option.textContent = crop.name;
  return option;
}

function seedDemoState(nextState) {
  const cropIds = ["tomato", "lettuce", "rosemary"];
  const moistureValues = [38, 50, 26];

  return nextState.zones.reduce((currentState, zone, index) => {
    const withCrop = assignCropToZone(currentState, zone.id, cropIds[index]);
    const withMoisture = setMoisture(withCrop, zone.id, moistureValues[index]);
    return setZoneCalibration(withMoisture, zone.id, 3200, 1200, 2600 - index * 350);
  }, nextState);
}

function simulateMoistureDrift(nextState) {
  return nextState.zones.reduce((currentState, zone) => {
    const current = zone.moisture ?? 50;
    const delta = zone.status === "on" ? 2 : -1;
    return setMoisture(currentState, zone.id, current + delta);
  }, nextState);
}

function setZoneCalibration(nextState, zoneId, dryReading, wetReading, rawReading = null) {
  return {
    ...nextState,
    updatedAt: Date.now(),
    zones: nextState.zones.map((zone) =>
      zone.id === zoneId
        ? {
            ...zone,
            dryReading,
            wetReading,
            rawReading: rawReading ?? zone.rawReading
          }
        : zone
    )
  };
}

function getHardwareClient() {
  return createEsp32ApiClient(hardwareUrlInput.value);
}

async function runCommand(command) {
  try {
    await command();
    connectionStatusElement.textContent = dataSource === "hardware" ? "Connesso" : "Simulatore locale";
  } catch (error) {
    connectionStatusElement.textContent = error.message;
  }
}
)SG_ASSET";

static const char WEB_ASSET_3[] PROGMEM = R"SG_ASSET(export const API_ENDPOINTS = Object.freeze({
  state: "/api/state",
  stop: "/api/stop",
  auto: "/api/auto",
  manualWater: "/api/zone/start",
  cropAssignment: "/api/zone/crop",
  calibration: "/api/zone/calibration"
});

export function buildManualWaterUrl(zoneId) {
  return `${API_ENDPOINTS.manualWater}?id=${encodeURIComponent(zoneId)}`;
}

export function buildCropAssignmentUrl(zoneId, cropId) {
  return `${API_ENDPOINTS.cropAssignment}?id=${encodeURIComponent(zoneId)}&crop=${encodeURIComponent(cropId)}`;
}

export function buildAutoModeUrl(enabled) {
  return `${API_ENDPOINTS.auto}?enabled=${enabled ? "1" : "0"}`;
}

export function parseBooleanFlag(value) {
  return value === "1" || value === "true";
}
)SG_ASSET";

static const char WEB_ASSET_4[] PROGMEM = R"SG_ASSET(export const CROP_CATALOG = [
  crop("tomato", "Pomodoro", "Solanacee", 35, 55, 600, 21_600, "Vuole umidita regolare, evitando sbalzi tra secco e zuppo."),
  crop("lettuce", "Lattuga", "Foglia", 45, 65, 420, 14_400, "Sensibile allo stress idrico; mantenere il terreno abbastanza costante."),
  crop("zucchini", "Zucchina", "Cucurbitacee", 40, 60, 600, 18_000, "Gradisce umidita costante durante crescita e produzione."),
  crop("pepper", "Peperone", "Solanacee", 38, 58, 600, 21_600, "Preferisce irrigazione uniforme durante fioritura e allegagione."),
  crop("eggplant", "Melanzana", "Solanacee", 38, 58, 600, 21_600, "Richiede umidita regolare, simile a pomodoro e peperone."),
  crop("cucumber", "Cetriolo", "Cucurbitacee", 42, 62, 600, 18_000, "Ha bisogno di umidita costante, soprattutto in produzione."),
  crop("basil", "Basilico", "Aromatiche", 40, 60, 360, 14_400, "Preferisce terreno leggermente umido, non fradicio."),
  crop("parsley", "Prezzemolo", "Aromatiche", 38, 58, 360, 14_400, "Mantiene qualita migliore con umidita moderata e costante."),
  crop("rosemary", "Rosmarino", "Aromatiche", 20, 35, 300, 28_800, "Tollera piu secco; evitare ristagno."),
  crop("sage", "Salvia", "Aromatiche", 22, 38, 300, 28_800, "Preferisce asciugare leggermente tra irrigazioni."),
  crop("strawberry", "Fragola", "Frutti piccoli", 40, 60, 480, 18_000, "Gradisce umidita regolare durante fioritura e fruttificazione."),
  crop("bean", "Fagiolo", "Legumi", 35, 55, 480, 21_600, "Evitare stress idrico durante fioritura e formazione baccelli."),
  crop("pea", "Pisello", "Legumi", 38, 58, 420, 18_000, "Preferisce terreno fresco e umidita regolare."),
  crop("onion", "Cipolla", "Bulbi", 28, 45, 360, 28_800, "Richiede meno acqua dopo attecchimento; evitare eccessi."),
  crop("garlic", "Aglio", "Bulbi", 25, 42, 360, 28_800, "Moderato; evitare ristagno vicino ai bulbi."),
  crop("carrot", "Carota", "Radici", 35, 55, 420, 21_600, "Terreno regolare aiuta sviluppo uniforme della radice."),
  crop("potato", "Patata", "Tuberi", 38, 58, 600, 21_600, "Importante durante formazione tuberi; evitare terreno saturo."),
  crop("spinach", "Spinacio", "Foglia", 45, 65, 420, 14_400, "Sensibile allo stress idrico come molte colture a foglia."),
  crop("chard", "Bietola", "Foglia", 42, 62, 420, 14_400, "Gradisce umidita costante per foglie tenere."),
  crop("cabbage", "Cavolo", "Brassicacee", 42, 62, 540, 18_000, "Richiede acqua regolare durante formazione della testa."),
  crop("fennel", "Finocchio", "Bulbi", 40, 60, 480, 18_000, "Stress idrico puo peggiorare sviluppo e qualita del grumolo."),
  crop("radish", "Ravanello", "Radici", 40, 60, 300, 14_400, "Ciclo breve; mantenere umidita costante per radici tenere.")
];

export function findCrop(cropId) {
  return CROP_CATALOG.find((crop) => crop.id === cropId) ?? null;
}

function crop(id, name, category, minMoisture, targetMoisture, maxWateringSeconds, cooldownSeconds, notes) {
  return {
    id,
    name,
    category,
    minMoisture,
    targetMoisture,
    maxWateringSeconds,
    cooldownSeconds,
    notes
  };
}
)SG_ASSET";

static const char WEB_ASSET_5[] PROGMEM = R"SG_ASSET(import {
  API_ENDPOINTS,
  buildAutoModeUrl,
  buildCropAssignmentUrl,
  buildManualWaterUrl
} from "./apiContract.mjs";

export function createEsp32ApiClient(baseUrl, options = {}) {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);
  const fetchImpl = options.fetch ?? globalThis.fetch;

  if (!fetchImpl) {
    throw new Error("A fetch implementation is required");
  }

  return {
    getState: () => request(fetchImpl, normalizedBaseUrl, API_ENDPOINTS.state, "GET"),
    stopAll: () => request(fetchImpl, normalizedBaseUrl, API_ENDPOINTS.stop, "POST"),
    setAutoEnabled: (enabled) => request(fetchImpl, normalizedBaseUrl, buildAutoModeUrl(enabled), "POST"),
    startZone: (zoneId) => request(fetchImpl, normalizedBaseUrl, buildManualWaterUrl(zoneId), "POST"),
    assignCrop: (zoneId, cropId) =>
      request(fetchImpl, normalizedBaseUrl, buildCropAssignmentUrl(zoneId, cropId), "POST"),
    calibrateZone: (zoneId, calibration) => {
      const params = new URLSearchParams({ id: zoneId });
      if (calibration.dry !== undefined) {
        params.set("dry", String(calibration.dry));
      }
      if (calibration.wet !== undefined) {
        params.set("wet", String(calibration.wet));
      }
      return request(fetchImpl, normalizedBaseUrl, `${API_ENDPOINTS.calibration}?${params}`, "POST");
    }
  };
}

export function normalizeBaseUrl(baseUrl) {
  return baseUrl.trim().replace(/\/+$/, "");
}

async function request(fetchImpl, baseUrl, path, method) {
  const response = await fetchImpl(`${baseUrl}${path}`, { method });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`ESP32 request failed: ${response.status} ${body}`);
  }

  return response.json();
}
)SG_ASSET";

static const char WEB_ASSET_6[] PROGMEM = R"SG_ASSET(import { findCrop } from "./cropCatalog.mjs";

const DEFAULT_ZONE_COUNT = 3;
const DEFAULT_MAX_WATERING_SECONDS = 600;

export function createGardenState(options = {}) {
  const now = options.now ?? Date.now();
  const zoneCount = options.zoneCount ?? DEFAULT_ZONE_COUNT;

  return {
    activeZoneId: null,
    autoEnabled: options.autoEnabled ?? false,
    maxWateringSeconds: options.maxWateringSeconds ?? DEFAULT_MAX_WATERING_SECONDS,
    updatedAt: now,
    zones: Array.from({ length: zoneCount }, (_, index) => ({
      id: `zone-${index + 1}`,
      name: `Zona ${index + 1}`,
      cropId: null,
      moisture: null,
      status: "off",
      autoEnabled: true,
      lastWateredAt: null,
      wateringStartedAt: null,
      wateringEndsAt: null
    }))
  };
}

export function assignCropToZone(state, zoneId, cropId, now = Date.now()) {
  assertKnownZone(state, zoneId);
  assertKnownCrop(cropId);

  return {
    ...state,
    updatedAt: now,
    zones: state.zones.map((zone) => (zone.id === zoneId ? { ...zone, cropId } : zone))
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

export function runAutomationCycle(state, now = Date.now()) {
  const runningZone = state.zones.find((zone) => zone.id === state.activeZoneId);
  const timedState =
    runningZone && runningZone.wateringEndsAt !== null && now >= runningZone.wateringEndsAt
      ? stopActiveZoneAfterWatering(state, runningZone.id, now)
      : tickGardenState(state, now);

  if (!timedState.autoEnabled) {
    return timedState;
  }

  const activeZone = timedState.zones.find((zone) => zone.id === timedState.activeZoneId);

  if (activeZone) {
    const crop = activeZone.cropId ? findCrop(activeZone.cropId) : null;

    if (crop && activeZone.moisture !== null && activeZone.moisture >= crop.targetMoisture) {
      return stopActiveZoneAfterWatering(timedState, activeZone.id, now);
    }

    return timedState;
  }

  const candidate = timedState.zones
    .map((zone) => {
      const crop = zone.cropId ? findCrop(zone.cropId) : null;

      if (!zone.autoEnabled || !crop || zone.moisture === null) {
        return null;
      }

      if (zone.lastWateredAt !== null && now - zone.lastWateredAt < crop.cooldownSeconds * 1000) {
        return null;
      }

      const deficit = crop.minMoisture - zone.moisture;

      return deficit > 0 ? { zone, crop, deficit } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.deficit - a.deficit)[0];

  if (!candidate) {
    return timedState;
  }

  return startWatering(timedState, candidate.zone.id, candidate.crop.maxWateringSeconds, now);
}

function assertKnownZone(state, zoneId) {
  if (!state.zones.some((zone) => zone.id === zoneId)) {
    throw new Error(`Unknown zone: ${zoneId}`);
  }
}

function assertKnownCrop(cropId) {
  if (!findCrop(cropId)) {
    throw new Error(`Unknown crop: ${cropId}`);
  }
}

function stopActiveZoneAfterWatering(state, zoneId, now) {
  return {
    ...state,
    activeZoneId: null,
    updatedAt: now,
    zones: state.zones.map((zone) => ({
      ...zone,
      status: "off",
      lastWateredAt: zone.id === zoneId ? now : zone.lastWateredAt,
      wateringStartedAt: null,
      wateringEndsAt: null
    }))
  };
}
)SG_ASSET";

static const WebAsset WEB_ASSETS[] = {
  {"/", "text/html; charset=utf-8", WEB_ASSET_0},
  {"/styles.css", "text/css; charset=utf-8", WEB_ASSET_1},
  {"/app.mjs", "application/javascript; charset=utf-8", WEB_ASSET_2},
  {"/apiContract.mjs", "application/javascript; charset=utf-8", WEB_ASSET_3},
  {"/cropCatalog.mjs", "application/javascript; charset=utf-8", WEB_ASSET_4},
  {"/esp32ApiClient.mjs", "application/javascript; charset=utf-8", WEB_ASSET_5},
  {"/gardenState.mjs", "application/javascript; charset=utf-8", WEB_ASSET_6},
};

static const uint8_t WEB_ASSET_COUNT = sizeof(WEB_ASSETS) / sizeof(WebAsset);
