# Boreal Bound

A Canadian canoe trip planner organized as an illustrated summer camp.

## Run

Requires Node.js 20 or newer. No dependencies or installation required.

```sh
npm start
```

Open port 3000. Run `npm run check` for syntax validation.

## First milestone

- Accessible camp navigation and responsive area menu
- Trip details, starter gear checklist, meal notes and budget
- Browser-local persistence, trip JSON export and printable summary
- Native dialog focus handling and reduced-motion support

The approved generated camp rendering is a temporary visual foundation. Its embedded labels should become separate artwork and live text in a future visual pass. On small screens, the explicit area menu provides navigation.

Route recommendations, researched route records, accounts, collaboration and public deployment are not implemented. Costs are entered by the user in CAD. No route data or prices are invented.

Data remains on the current browser. Export a backup before clearing browser storage.

## Questionnaire and destination research

The trip room has five stages: group, experience, dates, travel and budget, and preferences. An initial Ontario shortlist links to official sources for Bon Echo, Kawartha Highlands and Algonquin. These profiles are research starting points, not complete route itineraries. Unsupported requests return a clear empty state. See `docs/research.md`.

All areas share the selected destination, group size and trip length. Meal planning shows person-days; budgeting shows the group target derived from the per-person amount. Estimates remain user supplied.

Run `npm test` for matching checks. Browser smoke and questionnaire checks are in `tests/smoke.py` and `tests/planner.py`; they require Python Playwright, Chromium and a running local server. The website itself has no dependencies.

## GitHub Pages

The site is static and uses relative asset URLs, including its JavaScript modules. Publish the `main` branch root using GitHub Pages. `.nojekyll` keeps the static output unchanged. Do not upload exported personal trip plans to the public repository. The Node server is for local development only.

## Guided first visit

A short introduction explains the planner and offers Start planning or Explore camp. The questionnaire remembers its current stage, and destination selection leads into gear, meals, costs and a summary. Preparation forms save while typing. A returning visitor can resume the last area. Workspace navigation remains available at every stage.

The public page has no About section, repeated footer navigation, storage notice or welcome panel in the illustration. `tests/onboarding.py` verifies first visits, resuming, the full preparation handoff, custom destinations and mobile navigation.
