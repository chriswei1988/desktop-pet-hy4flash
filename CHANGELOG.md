# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-01

### Changed
- Bumped project version to V1.01.
- Updated PRD and project documentation to V1.01.

### Fixed
- Gateway refresh script now auto-detects the current gateway port from `CODEBUDDY_SERVICE_PROXY_URL`, so a WorkBuddy restart no longer leaves the pet pointing at a stale port and stuck in "running" state.
- Long task text in the current-task card is now height-capped with internal scrolling instead of overflowing the panel.

### Security
- Removed hard-coded local absolute paths from the task-dispatch prompt; now uses a relative "current working directory" description.
- Release package excludes all runtime personal data (`daily-tasks.json`, `workbuddy-task-queue.jsonl`, `wb-gateway.json`); these are generated locally at runtime and git-ignored.

## [1.0.0] - 2026-12-01

### Added

- Transparent, borderless, always-on-top desktop pet window anchored to the bottom-right corner.
- Original cat-ear maid artwork with five actions: idle, wave, happy, shy, and sleep.
- Click, double-click, drag, right-click menu, and quick-action panel interactions.
- Mood value and current state display with visual feedback.
- Randomized speech bubbles and particle effects for different actions.
- Toggleable sound effects generated with the Web Audio API.
- Size slider (160–380) and distraction-free desktop mode.
- System tray integration with show/hide, always-on-top, reset position, and quit.
- Silent startup script and Windows autostart management script.
- Single-instance lock and clean environment launcher.
- Project documentation: README, PROJECT_V1.0.md, and PRD_V1.0.md.

### Removed

- Account login, cloud model selection, and online chat features from earlier prototypes.
- All account credentials, cloud endpoints, session cookies, and machine-specific paths.

### Security

- Confirmed no network requests, no account data, and no stored login cookies.
