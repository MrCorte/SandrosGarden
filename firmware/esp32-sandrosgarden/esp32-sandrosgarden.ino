#include <DNSServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>

#include "web_assets.h"

// Tutte le credenziali (Wi-Fi di casa e rete di riserva) stanno solo in config.h,
// che git ignora: nel codice pubblicato non c'e' nessun nome o password.
#if __has_include("config.h")
#include "config.h"
#else
#error "Copia config.example.h in config.h e inserisci le credenziali Wi-Fi."
#endif

#ifndef SG_HOSTNAME
#define SG_HOSTNAME "sandrosgarden"
#endif

const unsigned long WIFI_CONNECT_TIMEOUT_MS = 20000UL;
const unsigned long WIFI_RETRY_INTERVAL_MS = 120000UL;
const byte DNS_PORT = 53;

struct CropProfile {
  const char *id;
  const char *name;
  uint8_t minMoisture;
  uint8_t targetMoisture;
  uint16_t maxWateringSeconds;
  uint16_t cooldownSeconds;
};

struct Zone {
  const char *id;
  const char *name;
  uint8_t sensorPin;
  uint8_t relayPin;
  const CropProfile *crop;
  bool autoEnabled;
  bool active;
  int moisture;
  int rawReading;
  int dryReading;
  int wetReading;
  unsigned long wateringStartedAt;
  unsigned long wateringEndsAt;
  unsigned long lastWateredAt;
};

const bool RELAY_ACTIVE_LOW = true;
const uint8_t ZONE_COUNT = 3;

const CropProfile CROPS[] = {
  {"tomato", "Pomodoro", 35, 55, 600, 21600},
  {"lettuce", "Lattuga", 45, 65, 420, 14400},
  {"zucchini", "Zucchina", 40, 60, 600, 18000},
  {"pepper", "Peperone", 38, 58, 600, 21600},
  {"eggplant", "Melanzana", 38, 58, 600, 21600},
  {"cucumber", "Cetriolo", 42, 62, 600, 18000},
  {"basil", "Basilico", 40, 60, 360, 14400},
  {"parsley", "Prezzemolo", 38, 58, 360, 14400},
  {"rosemary", "Rosmarino", 20, 35, 300, 28800},
  {"sage", "Salvia", 22, 38, 300, 28800},
  {"strawberry", "Fragola", 40, 60, 480, 18000},
  {"bean", "Fagiolo", 35, 55, 480, 21600},
  {"pea", "Pisello", 38, 58, 420, 18000},
  {"onion", "Cipolla", 28, 45, 360, 28800},
  {"garlic", "Aglio", 25, 42, 360, 28800},
  {"carrot", "Carota", 35, 55, 420, 21600},
  {"potato", "Patata", 38, 58, 600, 21600},
  {"spinach", "Spinacio", 45, 65, 420, 14400},
  {"chard", "Bietola", 42, 62, 420, 14400},
  {"cabbage", "Cavolo", 42, 62, 540, 18000},
  {"fennel", "Finocchio", 40, 60, 480, 18000},
  {"radish", "Ravanello", 40, 60, 300, 14400}
};

const uint8_t CROP_COUNT = sizeof(CROPS) / sizeof(CropProfile);

Zone zones[ZONE_COUNT] = {
  {"zone-1", "Zona 1", 4, 12, &CROPS[0], true, false, 0, 0, 3200, 1200, 0, 0, 0},
  {"zone-2", "Zona 2", 5, 13, &CROPS[1], true, false, 0, 0, 3200, 1200, 0, 0, 0},
  {"zone-3", "Zona 3", 6, 14, &CROPS[8], true, false, 0, 0, 3200, 1200, 0, 0, 0}
};

WebServer server(80);
DNSServer dnsServer;
Preferences preferences;
bool autoEnabled = false;
bool fallbackApActive = false;
unsigned long lastWifiRetryAt = 0;
unsigned long wifiLostAt = 0;

void setup() {
  Serial.begin(115200);
  configurePins();
  stopAllZones();
  preferences.begin("garden", false);
  loadSettings();
  connectWifi();
  configureRoutes();
  server.begin();
}

void loop() {
  if (fallbackApActive) {
    dnsServer.processNextRequest();
  }
  server.handleClient();
  maintainWifi();
  readAllSensors();
  runAutomation();
}

void configurePins() {
  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    pinMode(zones[i].relayPin, OUTPUT);
    writeRelay(zones[i], false);
  }
}

bool hasWifiCredentials() {
  return String(WIFI_SSID).length() > 0;
}

void connectWifi() {
  WiFi.setHostname(SG_HOSTNAME);

  if (!hasWifiCredentials()) {
    Serial.println("WIFI_SSID is empty in config.h.");
    startFallbackAp();
    return;
  }

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long startedAt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startedAt < WIFI_CONNECT_TIMEOUT_MS) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");

  if (WiFi.status() == WL_CONNECTED) {
    onWifiConnected();
  } else {
    Serial.println("Wi-Fi not reachable, starting fallback access point.");
    startFallbackAp();
  }
}

void onWifiConnected() {
  Serial.print("SandrosGarden ready at http://");
  Serial.println(WiFi.localIP());

  MDNS.end();
  if (MDNS.begin(SG_HOSTNAME)) {
    MDNS.addService("http", "tcp", 80);
    Serial.println("Also reachable at http://" SG_HOSTNAME ".local");
  }
}

void startFallbackAp() {
  if (String(AP_SSID).length() == 0 || String(AP_PASSWORD).length() < 8) {
    Serial.println("Fallback Wi-Fi not started: set AP_SSID and AP_PASSWORD (8+ chars) in config.h.");
    return;
  }

  // AP+STA: la rete di riserva resta attiva mentre si riprova il Wi-Fi di casa.
  WiFi.mode(hasWifiCredentials() ? WIFI_AP_STA : WIFI_AP);
  WiFi.softAP(AP_SSID, AP_PASSWORD);
  dnsServer.start(DNS_PORT, "*", WiFi.softAPIP());
  fallbackApActive = true;
  lastWifiRetryAt = millis();

  Serial.print("Fallback Wi-Fi active. Open http://");
  Serial.println(WiFi.softAPIP());
}

void stopFallbackAp() {
  dnsServer.stop();
  WiFi.softAPdisconnect(true);
  WiFi.mode(WIFI_STA);
  fallbackApActive = false;
  Serial.println("Home Wi-Fi is back, fallback access point stopped.");
}

void maintainWifi() {
  if (!hasWifiCredentials()) {
    return;
  }

  if (!fallbackApActive) {
    // Wi-Fi di casa caduto dopo l'avvio: si aspetta il riaggancio automatico,
    // poi si accende la rete di riserva per non restare senza dashboard.
    if (WiFi.status() == WL_CONNECTED) {
      wifiLostAt = 0;
    } else if (wifiLostAt == 0) {
      wifiLostAt = millis();
      Serial.println("Home Wi-Fi lost, waiting for it to come back...");
    } else if (millis() - wifiLostAt >= WIFI_CONNECT_TIMEOUT_MS) {
      wifiLostAt = 0;
      Serial.println("Home Wi-Fi still down, starting fallback access point.");
      startFallbackAp();
    }
    return;
  }

  if (WiFi.status() == WL_CONNECTED) {
    // Il router e' tornato (es. dopo un blackout): si torna alla rete di casa.
    stopFallbackAp();
    onWifiConnected();
    return;
  }

  // Riprova solo se nessuno sta usando la rete di riserva, perche' la ricerca
  // del router puo' interrompere per qualche secondo il collegamento al telefono.
  unsigned long now = millis();
  if (now - lastWifiRetryAt >= WIFI_RETRY_INTERVAL_MS && WiFi.softAPgetStationNum() == 0) {
    lastWifiRetryAt = now;
    Serial.println("Retrying home Wi-Fi...");
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

void configureRoutes() {
  for (uint8_t i = 0; i < WEB_ASSET_COUNT; i++) {
    const WebAsset *asset = &WEB_ASSETS[i];
    server.on(asset->path, HTTP_GET, [asset]() {
      server.sendHeader("Cache-Control", "no-cache");
      server.send_P(200, asset->contentType, asset->body);
    });
  }
  server.on("/index.html", HTTP_GET, redirectToDashboard);
  server.onNotFound(handleNotFound);
  server.on("/api/state", HTTP_GET, handleState);
  server.on("/api/stop", HTTP_ANY, []() {
    stopAllZones();
    autoEnabled = false;
    saveSettings();
    handleState();
  });
  server.on("/api/auto", HTTP_ANY, handleAuto);
  server.on("/api/zone/start", HTTP_ANY, handleManualWater);
  server.on("/api/zone/crop", HTTP_ANY, handleCropAssignment);
  server.on("/api/zone/calibration", HTTP_ANY, handleCalibration);
}

void redirectToDashboard() {
  server.sendHeader("Location", String("http://") + server.client().localIP().toString() + "/");
  server.send(302, "text/plain", "");
}

void handleNotFound() {
  if (server.uri().startsWith("/api/")) {
    server.send(404, "application/json", "{\"error\":\"not found\"}");
    return;
  }

  // Con la rete di riserva i telefoni aprono pagine di prova (captive portal):
  // le rimandiamo alla dashboard.
  redirectToDashboard();
}

void handleState() {
  server.send(200, "application/json", buildStateJson());
}

void handleAuto() {
  autoEnabled = server.arg("enabled") == "1" || server.arg("enabled") == "true";
  saveSettings();
  handleState();
}

void handleManualWater() {
  Zone *zone = findZone(server.arg("id"));
  if (zone == nullptr) {
    server.send(404, "application/json", "{\"error\":\"unknown zone\"}");
    return;
  }

  startWatering(*zone, zone->crop->maxWateringSeconds);
  handleState();
}

void handleCropAssignment() {
  Zone *zone = findZone(server.arg("id"));
  const CropProfile *crop = findCrop(server.arg("crop"));

  if (zone == nullptr || crop == nullptr) {
    server.send(404, "application/json", "{\"error\":\"unknown zone or crop\"}");
    return;
  }

  zone->crop = crop;
  saveSettings();
  handleState();
}

void handleCalibration() {
  Zone *zone = findZone(server.arg("id"));
  if (zone == nullptr) {
    server.send(404, "application/json", "{\"error\":\"unknown zone\"}");
    return;
  }

  if (server.hasArg("dry")) {
    zone->dryReading = server.arg("dry").toInt();
  }
  if (server.hasArg("wet")) {
    zone->wetReading = server.arg("wet").toInt();
  }

  saveSettings();
  handleState();
}

void readAllSensors() {
  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    zones[i].rawReading = analogRead(zones[i].sensorPin);
    zones[i].moisture = moisturePercent(zones[i].rawReading, zones[i].dryReading, zones[i].wetReading);
  }
}

int moisturePercent(int raw, int dryReading, int wetReading) {
  if (dryReading == wetReading) {
    return 0;
  }

  int percent = map(raw, dryReading, wetReading, 0, 100);
  return constrain(percent, 0, 100);
}

void runAutomation() {
  unsigned long now = millis();
  Zone *activeZone = currentActiveZone();

  if (activeZone != nullptr) {
    if (now >= activeZone->wateringEndsAt || activeZone->moisture >= activeZone->crop->targetMoisture) {
      stopZone(*activeZone);
      activeZone->lastWateredAt = now;
    }
    return;
  }

  if (!autoEnabled) {
    return;
  }

  Zone *candidate = nullptr;
  int strongestDeficit = 0;

  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    Zone &zone = zones[i];
    if (!zone.autoEnabled || zone.crop == nullptr) {
      continue;
    }

    unsigned long cooldownMs = (unsigned long)zone.crop->cooldownSeconds * 1000UL;
    if (zone.lastWateredAt > 0 && now - zone.lastWateredAt < cooldownMs) {
      continue;
    }

    int deficit = zone.crop->minMoisture - zone.moisture;
    if (deficit > strongestDeficit) {
      strongestDeficit = deficit;
      candidate = &zone;
    }
  }

  if (candidate != nullptr) {
    startWatering(*candidate, candidate->crop->maxWateringSeconds);
  }
}

void startWatering(Zone &zone, uint16_t maxWateringSeconds) {
  stopAllZones();
  unsigned long now = millis();
  zone.active = true;
  zone.wateringStartedAt = now;
  zone.wateringEndsAt = now + (unsigned long)maxWateringSeconds * 1000UL;
  writeRelay(zone, true);
}

void stopAllZones() {
  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    stopZone(zones[i]);
  }
}

void stopZone(Zone &zone) {
  zone.active = false;
  zone.wateringStartedAt = 0;
  zone.wateringEndsAt = 0;
  writeRelay(zone, false);
}

void writeRelay(Zone &zone, bool active) {
  bool level = RELAY_ACTIVE_LOW ? !active : active;
  digitalWrite(zone.relayPin, level ? HIGH : LOW);
}

Zone *currentActiveZone() {
  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    if (zones[i].active) {
      return &zones[i];
    }
  }
  return nullptr;
}

Zone *findZone(String zoneId) {
  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    if (zoneId == zones[i].id) {
      return &zones[i];
    }
  }
  return nullptr;
}

const CropProfile *findCrop(String cropId) {
  for (uint8_t i = 0; i < CROP_COUNT; i++) {
    if (cropId == CROPS[i].id) {
      return &CROPS[i];
    }
  }
  return nullptr;
}

String buildStateJson() {
  String json = "{\"autoEnabled\":";
  json += autoEnabled ? "true" : "false";
  json += ",\"zones\":[";

  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    Zone &zone = zones[i];
    if (i > 0) {
      json += ",";
    }

    json += "{\"id\":\"";
    json += zone.id;
    json += "\",\"name\":\"";
    json += zone.name;
    json += "\",\"status\":\"";
    json += zone.active ? "on" : "off";
    json += "\",\"moisture\":";
    json += zone.moisture;
    json += ",\"rawReading\":";
    json += zone.rawReading;
    json += ",\"dryReading\":";
    json += zone.dryReading;
    json += ",\"wetReading\":";
    json += zone.wetReading;
    json += ",\"cropId\":\"";
    json += zone.crop->id;
    json += "\",\"minMoisture\":";
    json += zone.crop->minMoisture;
    json += ",\"targetMoisture\":";
    json += zone.crop->targetMoisture;
    json += "}";
  }

  json += "]}";
  return json;
}

void loadSettings() {
  autoEnabled = preferences.getBool("auto", false);

  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    String prefix = String("z") + String(i);
    String cropId = preferences.getString((prefix + "crop").c_str(), zones[i].crop->id);
    const CropProfile *crop = findCrop(cropId);
    if (crop != nullptr) {
      zones[i].crop = crop;
    }
    zones[i].dryReading = preferences.getInt((prefix + "dry").c_str(), zones[i].dryReading);
    zones[i].wetReading = preferences.getInt((prefix + "wet").c_str(), zones[i].wetReading);
  }
}

void saveSettings() {
  preferences.putBool("auto", autoEnabled);

  for (uint8_t i = 0; i < ZONE_COUNT; i++) {
    String prefix = String("z") + String(i);
    preferences.putString((prefix + "crop").c_str(), zones[i].crop->id);
    preferences.putInt((prefix + "dry").c_str(), zones[i].dryReading);
    preferences.putInt((prefix + "wet").c_str(), zones[i].wetReading);
  }
}
