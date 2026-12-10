#pragma once

// Copy this file to config.h and fill in local Wi-Fi credentials.
// config.h is ignored by git.

const char *WIFI_SSID = "your-wifi-name";
const char *WIFI_PASSWORD = "your-wifi-password";

// Fallback Wi-Fi created by the ESP32 when the home Wi-Fi is not reachable.
// Choose your own name and password (at least 8 characters).
const char *AP_SSID = "your-fallback-wifi-name";
const char *AP_PASSWORD = "your-fallback-wifi-password";
