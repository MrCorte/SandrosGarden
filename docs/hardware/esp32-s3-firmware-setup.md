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

If the home Wi-Fi is not set, not reachable within 20 seconds at startup, or drops for more than 20 seconds later on, the ESP32 creates its own Wi-Fi, with the name and password set in `config.h` (`AP_SSID`, `AP_PASSWORD`, at least 8 characters). The dashboard is then at `http://192.168.4.1` (most phones open it automatically as a login page).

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
3. Run the local dashboard with `npm run serve`.
4. Open `http://localhost:8080`.
5. Change Fonte from `Simulatore` to `ESP32`.
6. Enter the ESP32 URL printed in Serial Monitor.
7. Confirm the dashboard shows connected state and zone values.
8. Open `/api/state` directly in the browser if the dashboard cannot connect.
9. Connect one sensor to zone 1.
10. Confirm `rawReading` and `moisture` change in the dashboard.
11. Connect relay channel 1.
12. Press Bagna for zone 1.
13. Confirm only relay 1 changes state.
14. Press Stop.
15. Confirm every relay is OFF.

## Calibration Procedure

For each sensor:

1. Select `ESP32` as dashboard source.
2. Leave the sensor dry or in dry soil.
3. Read the zone `Raw` value.
4. Copy that value into `Dry`.
5. Put the sensor in wet soil or the chosen wet test medium.
6. Read the zone `Raw` value again.
7. Copy that value into `Wet`.
8. Press `Calibra`.

The same calibration can be stored manually with:

```text
/api/zone/calibration?id=zone-1&dry=3200&wet=1200
```

The default firmware values are only starting assumptions.
The firmware maps `dry` to `0%` and `wet` to `100%`.

## Next Firmware Improvements

- Add stronger JSON parsing if commands become more complex.
