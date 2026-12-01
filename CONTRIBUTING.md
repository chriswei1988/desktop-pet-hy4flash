# Contributing

Thanks for your interest in improving the cat-ear desktop pet.

## Development setup

1. Install [Node.js](https://nodejs.org/) 18 or newer.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm start
   ```

   If your shell injects `ELECTRON_RUN_AS_NODE`, clear it first:

   ```bash
   env -u ELECTRON_RUN_AS_NODE -u NODE_OPTIONS npm start
   ```

## Project structure

- `main.js` — Electron main process: window, tray, IPC, single-instance lock.
- `preload.js` — context bridge exposing `petAPI` to the renderer.
- `desktop-pet.html` — renderer: artwork, actions, state, interactions, and styles.
- `assets/` — action sprites and tray icon.
- `start-pet.vbs` / `electron-launcher.js` — silent startup chain.
- `setup-autostart.ps1` — Windows autostart manager.

## Guidelines

- Keep the app local-only. Do not add account login, telemetry, or cloud APIs without a version bump and explicit product decision.
- Do not commit personal paths, machine names, credentials, or runtime logs.
- Use relative paths for all scripts so the project can be moved as a whole.
- Update `CHANGELOG.md` for user-visible changes.
- Run `node --check main.js` and `node --check preload.js` before opening a pull request.

## Pull requests

Describe what changed, why it changed, and how you verified it. Keep pull requests focused and small.
