# Boreal Bound

A Canadian canoe trip planner built around one field notebook. A brief introduction leads into a full-page workspace with illustrated Trip, Gear, Meals, Costs and Summary sections. The summer-camp setting is decorative, rather than a second navigation system.

## Run

Requires Node.js 20 or newer. No application dependencies or installation required.

```sh
npm start
npm run check
npm test
```

The development server runs on port 3000. The production site is static and is published from the `main` branch root on GitHub Pages. `.nojekyll` preserves the static files.

## Current functionality

- Five-stage questionnaire with resumable progress and support for a destination the user already knows
- Three sourced Ontario destination profiles, with reasons and source links
- Shared trip details, starter gear checklist, meal notes, person-days and group budget target
- Browser-local persistence, automatic section resume, JSON export and printable summary
- Responsive illustrated notebook navigation, focus management and reduced-motion support
- Compatibility with plans saved by the earlier camp-map prototype

The research collection contains destination profiles, not fully verified route itineraries. Prices, driving times, campsite availability and current conditions are not generated. Unsupported requests show a clear empty state. See `docs/research.md` for sources and matching limitations.

Plans remain in the current browser. Clearing browser storage removes them; export a backup before doing so. Do not upload exported personal trip plans to the public repository. Accounts, collaboration, detailed itineraries and live conditions are not implemented.

## Verification

`npm test` checks destination matching. Python browser checks require Playwright, Chromium and a running local server:

```sh
python tests/onboarding.py
python tests/smoke.py
python tests/planner.py
python tests/notebook.py
```

These cover the end-to-end planning flow, autosave, export, validation, existing saved-plan migration, navigation, mobile layouts, print and reduced motion.

## Artwork

The illustrated desk background was generated for the approved camp-inspired direction. Navigation uses inline SVG drawings and live HTML labels. No form text or navigation controls are baked into the artwork.
