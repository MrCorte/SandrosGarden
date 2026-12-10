# ESP32-S3 Firmware Setup

This guide prepares the first firmware upload once the ESP32-S3 board arrives.

## Firmware Location

```text
firmware/esp32-sandrosgarden/esp32-sandrosgarden.ino
```

## Required Arduino IDE Setup

1. Install Arduino IDE.
2. Install the ESP32 board package from Espressif.
3. Select an ESP32-S3 board matching the board you bought.
4. Open `firmware/esp32-sandrosgarden/esp32-sandrosgarden.ino`.
5. Copy `config.example.h` to `config.h`.
6. Fill in the home Wi-Fi credentials and choose a name and password for the fallback Wi-Fi in `config.h`. The sketch does not compile without `config.h`.
7. Upload the sketch.
8. Open Serial Monitor at `115200`.
9. Read the printed local URL and open it from a phone: the dashboard is served by the ESP32 itself and switches to ESP32 mode automatically. With mDNS it is also at `http://sandrosgarden.local` (works on iPhone and most computers; some Android phones need the IP).

`config.h` is ignored by git so no Wi-Fi name or password is ever committed. Keep the credentials only there.

## Dashboard Served by the ESP32

The files in `web/` are embedded in the firmware through the generated header `web_assets.h`. After any change in `web/`, regenerate it before uploading:

```bash
npm run build:firmware
```

`npm test` fails if `web_assets.h` is out of date.

## Fallback Wi-Fi (Access Point)

If the home Wi-Fi is not set or not reachable within 20 seconds, the ESP32 creates its own Wi-Fi, with the name and password set in `config.h` (`AP_SSID`, `AP_PASSWORD`, at least 8 characters). The dashboard is then at `http://192.168.4.1` (most phones open it automatically as a login page).

While the fallback network is active the ESP32 retries the home Wi-Fi every 2 minutes, only when no phone is connected to the fallback network, and switches back as soon as the router answers (for example after a power cut when the router boots slower than the ESP32). Watering and automation keep running in both modes.

## Default Bench Pin Map

These defaults are placeholders for the first bench test and must be checked against the exact ESP32-S3 board pin labels.

| Zone | Sensor ADC pin | Relay pin |
|---|---:|---:|
| Zona 1 | GPIO 4 | GPIO 12 |
| Zona 2 | GPIO 5 | GPIO 13 |
| Zona 3 | GPIO 6 | GPIO 14 |

Rules:

- Power soil sensors from 3.3V.
- Do not feed ESP32 ADC pins with more than 3.3V.
- Power the relay module as required by the module label.
- Start with LEDs or relay clicks only, no valves and no 12V irrigation load.
- If the relay module does not switch reliably from 3.3V GPIO signals, use a MOSFET driver or transistor interface.

## First Firmware Test

1. Upload firmware with no sensors or relays connected.
2. Confirm Serial Monitor prints an IP address.
3. Open `/api/state` in the browser.
4. Connect one sensor to zone 1.
5. Confirm `moisture` changes in `/api/state`.
6. Connect relay channel 1.
7. Call `/api/zone/start?id=zone-1`.
8. Confirm only relay 1 changes state.
9. Call `/api/stop`.
10. Confirm every relay is OFF.

## Calibration Procedure

For each sensor:

1. Read `/api/state` with the sensor dry and note the raw behavior from Serial debugging if added.
2. Put the sensor in wet soil or water-contact test medium and note the wet raw reading.
3. Store values:

```text
/api/zone/calibration?id=zone-1&dry=3200&wet=1200
```

The default firmware values are only starting assumptions.

## Next Firmware Improvements

- Add raw sensor values to `/api/state` during calibration.
- Add stronger JSON parsing if commands become more complex.
