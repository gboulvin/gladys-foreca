# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-13

### Added

- First version of the Foreca integration, created from the Gladys JavaScript template.
- Foreca cloud client (API key, location, temperature unit, refresh interval) and a forecast device per location: temperature, feels-like, humidity, pressure, wind, precipitation rate, UV index and condition.
- Scene triggers `rain_started` and `condition_changed`, scene action `refresh_forecast`, dashboard widget `forecast`.
- Cloud-only transport, descriptions and texts in English, French, German and Spanish, documentation in the four languages, new cover image.

### Changed

- The SDK was already at its latest version (0.16.1): no upgrade needed.

### Removed

- The template demo devices (plug, light, switch, camera, motion sensor, Open-Meteo weather station) with their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-foreca/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-foreca/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-foreca/releases/tag/v1.1.0
