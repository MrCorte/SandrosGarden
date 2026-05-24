import { findCrop } from "./cropCatalog.mjs";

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
