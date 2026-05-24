import { CROP_CATALOG, findCrop } from "./cropCatalog.mjs";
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
const template = document.querySelector("#zone-card-template");
const zoneElements = new Map();

let state = seedDemoState(createGardenState({ autoEnabled: false, maxWateringSeconds: 600 }));

stopAllButton.addEventListener("click", () => {
  state = {
    ...stopAllZones(state),
    autoEnabled: false
  };
  autoToggle.checked = false;
  render();
});

autoToggle.addEventListener("change", () => {
  state = {
    ...state,
    autoEnabled: autoToggle.checked,
    updatedAt: Date.now()
  };
  render();
});

setInterval(() => {
  state = runAutomationCycle(simulateMoistureDrift(state));
  render();
}, 1000);

render();

function render() {
  autoToggle.checked = state.autoEnabled;
  ensureZoneCards();
  state.zones.forEach(updateZoneCard);
  lastUpdatedElement.textContent = `Ultimo aggiornamento: ${new Date(state.updatedAt).toLocaleTimeString("it-IT")}`;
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
  const waterButton = card.querySelector(".water-button");

  title.textContent = zone.name;
  cropSelect.replaceChildren(...CROP_CATALOG.map(renderCropOption));
  cropSelect.addEventListener("change", () => {
    state = assignCropToZone(state, zone.id, cropSelect.value);
    render();
  });
  waterButton.addEventListener("click", () => {
    state = startWatering(state, zone.id);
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
  const waterButton = card.querySelector(".water-button");
  const crop = zone.cropId ? findCrop(zone.cropId) : null;

  status.textContent = zone.status === "on" ? "Accesa" : "Spenta";
  status.classList.toggle("is-on", zone.status === "on");
  cropSelect.value = zone.cropId ?? CROP_CATALOG[0].id;
  moistureValue.textContent = zone.moisture === null ? "--" : `${zone.moisture}%`;
  moistureMeter.value = zone.moisture ?? 0;
  minThreshold.textContent = crop ? `${crop.minMoisture}%` : "--";
  targetThreshold.textContent = crop ? `${crop.targetMoisture}%` : "--";
  waterButton.disabled = zone.status === "on";
  waterButton.textContent = zone.status === "on" ? "In corso" : "Bagna";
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
    return setMoisture(withCrop, zone.id, moistureValues[index]);
  }, nextState);
}

function simulateMoistureDrift(nextState) {
  return nextState.zones.reduce((currentState, zone) => {
    const current = zone.moisture ?? 50;
    const delta = zone.status === "on" ? 2 : -1;
    return setMoisture(currentState, zone.id, current + delta);
  }, nextState);
}
