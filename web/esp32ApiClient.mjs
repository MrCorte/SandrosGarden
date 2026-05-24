import {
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
