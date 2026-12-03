# Boreal Bound

A Canadian canoe trip planner built around one illustrated field journal. Development is AI-assisted, with product direction and review by the repository owner.

## Run

Requires Node.js 20 or newer. The app has no external runtime dependencies.

```sh
npm start
npm run check
npm test
```

The development server uses port 3000. GitHub Pages publishes the static app from the `main` branch root.

## Journal workflow

1. Enter group, experience, timing, travel, budget and trip preferences.
2. Review a specific packing plan, grouped into six sections. Suggested quantities depend on people, canoe count and tent capacity. Adjust quantities, record packed amounts, and assign owned, borrowed or rental equipment.
3. Review an editable daily menu with ingredient quantities and preparation instructions. Change meals, servings, dietary exclusions and no-cook preference. The grocery list combines quantities and tracks the amount packed.
4. Enter costs and transportation notes, then review the journal.
5. Send the journal to create an explained destination shortlist. Choose a destination, edit the plan, and export or print the journal.

Suggestions use a local rules-based matcher, not a remote AI service. The current research collection contains three Ontario destination profiles, not fully verified itineraries. Region, water preference and trip style affect the shortlist. Gear and meal plans accompany the journal but do not determine route suitability. Prices, driving times, group limits, current conditions and campsite availability are not generated. See `docs/research.md`.

Meal quantities are original starter cooking estimates, not nutritional prescriptions. Packaged ingredient labels, dietary needs, quantities, storage and cooking directions need review by the group. Equipment quantities are planning suggestions, not confirmation of legal compliance or readiness.

Plans remain in the current browser. Export a backup before clearing browser storage. Earlier category checkmarks and meal notes are preserved; users confirm individual equipment quantities in the new packing plan. The export includes entered data, itemized equipment, the current menu and aggregated groceries. No file upload or document import is required.

## Verification

`npm test` covers matching, equipment scaling, dietary exclusions, no-cook choices and grocery arithmetic. The browser checks require Python Playwright, Chromium and a running development server:

```sh
python tests/onboarding.py
python tests/planner.py
python tests/smoke.py
python tests/notebook.py
```

They cover validation, journal submission, meal changes, dietary preferences, quantities, grocery checkmarks, stale-result detection, exports, legacy saved plans, and phone-to-desktop layouts.

## Artwork and history

The desk background is generated artwork. Navigation drawings and controls are live SVG and HTML. User-facing text is not baked into images.

Commits use the repository owner’s GitHub-provided private commit address and record AI assistance in implementation messages. The original history before attribution correction is retained on `backup/before-author-correction`; the correction preserved code and timestamps.
