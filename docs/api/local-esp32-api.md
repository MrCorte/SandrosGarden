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

## Calibration Fields

- `rawReading`: current analog reading from the ESP32 ADC.
- `dryReading`: raw reading saved for dry soil or air.
- `wetReading`: raw reading saved for wet soil.
- `moisture`: calibrated percentage derived from raw/dry/wet.
