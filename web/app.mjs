import { CROP_CATALOG, findCrop } from "./cropCatalog.mjs";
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
