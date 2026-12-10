# Local ESP32 API

The ESP32 firmware exposes a small HTTP API on the local Wi-Fi network.

The dashboard simulator currently uses local state, but these endpoints define the contract for the real hardware integration.

## Endpoints

### `GET /api/state`

Returns current controller state.

Example response:

```json
{
  "autoEnabled": false,
  "zones": [
    {
      "id": "zone-1",
      "name": "Zona 1",
      "status": "off",
      "moisture": 42,
      "rawReading": 2100,
      "dryReading": 3200,
      "wetReading": 1200,
      "sensorFault": false,
      "autoEnabled": true,
      "cropId": "tomato",
      "minMoisture": 35,
      "targetMoisture": 55
    }
  ]
}
```

### `POST /api/stop`

Stops every zone and disables automatic mode.

The current firmware accepts any HTTP method for easier bench testing from a browser.

### `POST /api/auto?enabled=1`

Enables or disables automatic watering.

Use:

- `enabled=1` to enable Auto.
- `enabled=0` to disable Auto.

### `POST /api/zone/start?id=zone-1`

Manually starts watering one zone. The firmware closes all other zones first.

### `POST /api/zone/crop?id=zone-1&crop=tomato`

Assigns a crop profile to a zone and stores it in ESP32 preferences.

### `POST /api/zone/calibration?id=zone-1&dry=3200&wet=1200`

Stores sensor calibration values for a zone.

Use dry and wet raw readings measured from the real sensor once the hardware arrives.

The firmware maps `dry` to `0%` and `wet` to `100%`, then clamps values outside that range.

## Safety Behavior

- All relays are set OFF during startup.
- Only one zone can be active at a time.
- Auto mode never opens a zone during cooldown.
- Active watering stops when target moisture is reached.
- Active watering also stops when max watering time expires.
- `/api/stop` always closes all zones and disables Auto.
- Sensors are read every 5 s as the average of 16 samples.
- A sensor whose averaged raw reading is more than 300 outside the calibrated dry/wet range is flagged with `sensorFault: true` (unplugged, shorted or floating pin). A faulty zone is skipped by Auto, an active zone with a faulty sensor is closed, and `/api/zone/start` answers `409 {"error":"sensor fault"}`.
- `/api/zone/calibration` answers `400 {"error":"invalid calibration"}` when a value is outside 0-4095 or dry and wet are less than 200 apart.
- Zone 3 is out of Auto by default (`autoEnabled: false`) until a sensor is wired. Enable it with `POST /api/zone/auto?id=zone-3&enabled=1` (saved across reboots; `enabled=0` excludes a zone and closes it if active).
- Manual start takes a fresh sensor reading before checking for a fault.
- Saved calibration values that fail validation (e.g. from older firmware) are ignored at startup and the defaults are kept.
- Watering time is measured as elapsed time, so it keeps working when `millis()` wraps after about 49 days.
- A task watchdog reboots the board if the main loop hangs for 15 s; startup closes every valve.

## Calibration Fields

- `rawReading`: current analog reading from the ESP32 ADC.
- `dryReading`: raw reading saved for dry soil or air.
- `wetReading`: raw reading saved for wet soil.
- `moisture`: calibrated percentage derived from raw/dry/wet (0 when `sensorFault` is true).
- `sensorFault`: true when the raw reading is implausible for the saved calibration.

Bench tests: keep each sensor in air or in a cup of water. A floating ADC pin, or one tied to 3V3/GND, is now reported as a sensor fault and the zone cannot be started.
