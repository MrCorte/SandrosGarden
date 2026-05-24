# Bench-Test Wiring Guide

This guide covers the first bench test without water, valves, or 12V irrigation hardware.

## Goal

Validate the ESP32, soil moisture sensors, relay module, LED simulation, and dashboard behavior before buying or connecting the hydraulic parts.

## Parts

- ESP32-S3 DevKit.
- USB-C data cable.
- Breadboard.
- Dupont jumper wires.
- 3 capacitive soil moisture sensors.
- 4-channel 5V relay module.
- LEDs and 220 ohm or 330 ohm resistors.

## Sensor Rule

Power the capacitive soil moisture sensors from 3.3V, not 5V.

The ESP32 analog pins must not receive more than 3.3V.

## Relay Rule

The relay module is powered from 5V. The ESP32 control pins are 3.3V logic.

Many 5V relay modules accept 3.3V control signals, but this must be tested before relying on it. If the relay does not switch reliably, replace it with a MOSFET driver module or add an intermediate transistor driver.

## LED Simulation

Use LEDs to represent future irrigation zones:

- LED 1 means zone 1 valve would be open.
- LED 2 means zone 2 valve would be open.
- LED 3 means zone 3 valve would be open.

Each LED needs a resistor in series.

## First Test Order

1. Connect ESP32 by USB and upload a blink sketch.
2. Read one moisture sensor from an analog pin.
3. Read all moisture sensors.
4. Switch relay channel 1.
5. Switch relay channels 1, 2, and 3 one at a time.
6. Confirm only one simulated zone can be active at once.
7. Confirm Stop turns all simulated zones off.

## Safety Notes

- Do not connect 12V valves during the first test.
- Do not connect anything to mains voltage.
- Keep the USB-powered bench test separate from the future irrigation power system.
- Label each wire once the pinout is confirmed.
