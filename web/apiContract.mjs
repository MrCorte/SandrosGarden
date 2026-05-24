export const API_ENDPOINTS = Object.freeze({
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
