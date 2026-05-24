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
  zonesElement.replaceChildren(...state.zones.map(renderZoneCard));
  lastUpdatedElement.textContent = `Ultimo aggiornamento: ${new Date(state.updatedAt).toLocaleTimeString("it-IT")}`;
}

function renderZoneCard(zone) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".zone-card");
  const title = fragment.querySelector("h2");
  const status = fragment.querySelector(".status-pill");
  const cropSelect = fragment.querySelector(".crop-select");
  const moistureValue = fragment.querySelector(".moisture-value");
  const moistureMeter = fragment.querySelector(".moisture-meter");
  const minThreshold = fragment.querySelector(".min-threshold");
  const targetThreshold = fragment.querySelector(".target-threshold");
  const waterButton = fragment.querySelector(".water-button");
  const crop = zone.cropId ? findCrop(zone.cropId) : null;

  title.textContent = zone.name;
  status.textContent = zone.status === "on" ? "Accesa" : "Spenta";
  status.classList.toggle("is-on", zone.status === "on");
  cropSelect.replaceChildren(...CROP_CATALOG.map(renderCropOption));
  cropSelect.value = zone.cropId ?? CROP_CATALOG[0].id;
  cropSelect.addEventListener("change", () => {
    state = assignCropToZone(state, zone.id, cropSelect.value);
    render();
  });
  moistureValue.textContent = zone.moisture === null ? "--" : `${zone.moisture}%`;
  moistureMeter.value = zone.moisture ?? 0;
  minThreshold.textContent = crop ? `${crop.minMoisture}%` : "--";
  targetThreshold.textContent = crop ? `${crop.targetMoisture}%` : "--";
  waterButton.disabled = zone.status === "on";
  waterButton.textContent = zone.status === "on" ? "In corso" : "Bagna";
  waterButton.addEventListener("click", () => {
    state = startWatering(state, zone.id);
    render();
  });

  card.dataset.zoneId = zone.id;
  return fragment;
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
