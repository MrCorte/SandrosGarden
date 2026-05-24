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
