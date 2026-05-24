# ESP32 Firmware Prep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prepare the repository so the ESP32-S3 bench hardware can be connected, flashed, and tested quickly when it arrives.

**Architecture:** Keep the browser simulator as the validated model, add a documented local API contract, and scaffold an Arduino ESP32 firmware that exposes the same operational concepts: state, auto mode, manual watering, stop, crop assignment, calibration, sensor reads, and relay outputs. Anything board-specific is isolated in firmware configuration and hardware docs.

**Tech Stack:** Vanilla JavaScript tests for API contract, Arduino ESP32 core firmware using `WiFi.h`, `WebServer.h`, and `Preferences.h`, no external Arduino libraries.

---

## Tasks

1. Add a testable API contract module for the dashboard-to-ESP32 endpoints.
2. Add firmware scaffold for ESP32-S3 with safe startup, mocked-ready pin configuration, endpoints, and calibration helpers.
3. Add hardware pinout and firmware setup documentation.
4. Update README and verify the local test suite.

## Self-Review

- Scope matches the request: it prepares software and docs before hardware arrives.
- Firmware remains conservative: outputs start OFF and board-specific pins are documented as defaults to verify on the actual board.
- No Wi-Fi credentials are committed.
