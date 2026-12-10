# SandrosGarden

SandrosGarden is a smart garden project for helping manage a small vegetable garden with safer, simpler irrigation and monitoring.

## Current Status

The project currently has a local software prototype for validating the garden logic before the ESP32 hardware arrives.

Implemented:

- Tested garden-state model.
- Local dashboard simulator.
- Crop catalog with numeric moisture thresholds.
- Crop assignment per irrigation zone.
- Global automatic mode.
- Automatic watering priority based on the driest eligible zone.
- Safety stop when target moisture is reached or max watering time expires.
- Cooldown after automatic watering.
- Bench-test wiring guide for the first hardware tests.

## V1 Goal

The first version focuses on a hybrid setup:

- ESP32 as the smart controller.
- Serious irrigation components for valves, tubing, fittings, filter, and drip lines.
- 2 active irrigation zones.
- 1 extra zone prepared for later expansion.
- Soil moisture monitoring for each active zone.
- Local web dashboard from a phone on the same Wi-Fi network.
- Manual and automatic watering controls with safety limits.

## Safety Principles

- Use 12V DC normally closed valves.
- Keep all valves off at startup.
- Allow only one zone active at a time.
- Add a maximum watering timer for each zone.
- Use an IP65/IP67 enclosure, cable glands, and a fuse on the 12V line.

## Design Spec

The current V1 design is documented here:

- [Smart Garden V1 Design](docs/superpowers/specs/2026-05-24-smart-garden-v1-design.md)

## Local Software Prototype

Run tests:

```bash
npm test
```

Run the local dashboard simulator:

```bash
npm run serve
```

Then open:

```text
http://localhost:8080
```

The simulator includes:

- crop assignment per zone
- numeric min/target moisture thresholds
- global Auto ON/OFF
- automatic watering of the driest eligible zone first
- Stop control that closes every simulated zone and disables Auto
- ESP32 connection mode for testing the real controller over local Wi-Fi
- raw sensor display and dry/wet calibration fields

## ESP32 Firmware Prep

Firmware scaffold:

- [ESP32 firmware](firmware/esp32-sandrosgarden/esp32-sandrosgarden.ino)
- [Example Wi-Fi config](firmware/esp32-sandrosgarden/config.example.h)

The ESP32 serves the dashboard itself at its IP address (or `http://sandrosgarden.local`). If the home Wi-Fi is not reachable it creates its own fallback network (name and password set only in the local `config.h`) with the dashboard at `http://192.168.4.1`. After changing files in `web/`, run `npm run build:firmware` to refresh the embedded copy.

Hardware and API docs:

- [ESP32-S3 Firmware Setup](docs/hardware/esp32-s3-firmware-setup.md)
- [Local ESP32 API](docs/api/local-esp32-api.md)

## Bench Testing

Before connecting water or 12V valves, follow:

- [Bench-Test Wiring Guide](docs/hardware/bench-test-wiring.md)
