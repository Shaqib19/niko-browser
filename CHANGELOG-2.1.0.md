# Niko Browser 2.1.0

## Interface redesign

- Replaced the previous high-contrast purple interface with a restrained graphite-and-sage visual system and a matching light theme.
- Improved the tab strip, navigation toolbar and address field spacing.
- Simplified the secondary navigation: Home, Bookmarks, History and Downloads remain visible; Privacy Centre, Performance, Settings and appearance are grouped under More.
- Added consistent inline SVG line icons for the primary browser controls.
- Refined the start page, quick-access tiles, recent pages, bookmarks, history, settings, privacy, performance and AI screens.
- Added low-motion interaction feedback for tabs, buttons, dropdowns, cards, page changes and progress.
- Added a `prefers-reduced-motion` rule to respect the operating-system accessibility setting.

## Preserved functionality

The redesign preserves the existing Electron main process, isolated website renderers, preload API, navigation rules, downloads, private sessions, encrypted local data, filter-list handling, Gemini integration and performance telemetry. No new third-party runtime dependency was added for the redesign.

## Version

- App version: 2.1.0
- The Electron runtime and security policy were not changed by this visual refresh.
