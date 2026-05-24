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
