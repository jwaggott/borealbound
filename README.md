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

1. Enter group size, days on trip and a departure date or explicit TBD. Answer longest canoe trip, longest portage and whitewater class; the trip name and starting town are optional.
2. Review the journal and send it to find trips immediately. Gear, meals and costs are optional at this stage.
3. Compare published route duration, distance, access and carries. Experience checks identify a longer trip or carry than the entered range without treating past experience as a qualification. Refine region, water, camping style and carries after seeing the first options.
4. Add road-distance and per-person cost estimates for each route, then filter. Unknown estimates are identified and can be kept or excluded; prices and driving distances are not fetched automatically.
5. Choose a route, follow the current-map, campsite capacity and conditions checklist, and use the managing organisation’s booking link. Plan gear, meals and costs in the same notebook; export or print it.

Suggestions use a local rules-based matcher, not a remote AI service. The collection has six published Ontario route outlines, two Nova Scotia outlines, the full Bowron circuit in British Columbia, and three broader Ontario destination profiles. Only route outlines appear as matched trips; destination profiles are separate research links and never claim to fit a duration. Ontario is the default region. Six Ontario outlines were checked against the municipality’s route, permit and FAQ pages on 21 December 2026. See `docs/research.md`.

Published durations and explicit carry limits affect the shortlist; camping style and carries above the recorded experience range affect ordering. Experience checks flag demands above recorded ranges and do not certify suitability. Unknown carry lengths are not zero. Gear and meals do not determine route suitability. Live conditions, road distances, prices, group limits and campsite availability are not generated. Changing starting town invalidates old road estimates; group size, dates and trip length invalidate old cost estimates. Stale submissions must be refreshed before a new route can be selected. Earlier saved journals and destination names remain readable and exportable.

Meal quantities are original starter cooking estimates, not nutritional prescriptions. Packaged ingredient labels, dietary needs, quantities, storage and cooking directions need review by the group. Equipment quantities are planning suggestions, not confirmation of legal compliance or readiness.

Plans remain in the current browser. When another tab changes the journal, the older tab pauses saving and offers a recovery download before loading the latest copy. Export a backup before clearing browser storage. Earlier category checkmarks and meal notes are preserved; users confirm individual equipment quantities in the new packing plan. The export includes entered data, itemized equipment, the current menu and aggregated groceries. No file upload or document import is required.

## Verification

`npm test` covers matching, equipment scaling, dietary exclusions, no-cook choices and grocery arithmetic. The browser checks require Python Playwright, Chromium and a running development server:

```sh
python tests/save_conflict.py
python tests/review.py
python tests/cost_reporting.py
python tests/report.py
python tests/access.py
python tests/itinerary.py
python tests/itinerary_copy.py
python tests/planning_guidance.py
python tests/plan_reviews.py
python tests/route_first.py
python tests/onboarding.py
python tests/planner.py
python tests/packing_handoff.py
python tests/smoke.py
python tests/notebook.py
python tests/published_routes.py
python tests/western_route.py
python tests/route_comparison.py
python tests/trip_details.py
```

They cover validation, journal submission, meals, dietary preferences, quantities, grocery checkmarks, stale-result detection, exports, legacy journals, phone-to-desktop layouts, published route facts, carry limits and expandable shortlists.

## Artwork and history

The desk background is generated artwork. Navigation drawings and controls are live SVG and HTML. User-facing text is not baked into images.

Commits use the repository owner’s GitHub-provided private commit address and record AI assistance in implementation messages. The original history before attribution correction is retained on `backup/before-author-correction`; the correction preserved code and timestamps.

The initial questionnaire is one Trip details section. Legacy broad experience labels remain preserved until the user chooses a concrete answer; incomplete older journals can still be read and exported but must complete the required fields before generating a new shortlist. Navigation animations respect reduced-motion preferences.


## Daily plans and costs

Selecting a route opens Trip plan. Enter map-checked start and finish points, paddling distance, travel notes and overnight campsite for each day. Dates follow departure date, or remain TBD. The final day has no overnight site. These are user-entered plans, not generated navigation instructions. Booked-by-me marks are personal records; changes to the date or campsite require marking them again. No reservation is made or verified by the app.

Daily notes are stored separately by route and survive reloads, switching routes and temporarily shortening a trip. Export schema version 3 includes the selected route’s source facts, dated daily plan and cost summary, alongside the original saved state. Itineraries do not force route suggestions to regenerate; changing route-matching inputs still does.

Costs show a subtotal until all five categories are entered (zero is valid). A complete group estimate can be divided by group size and explicitly applied to the selected route’s cost filter. Changing routes shows a review warning rather than silently transferring those figures. Live prices and driving distances are still not fetched.


## Readable and printed journals

Download readable journal saves a self-contained HTML file with trip details, sourced route facts, daily notes, costs, assigned packing, recipe quantities and cooking steps, and the grocery list. It opens without a network connection and includes no external scripts, images or styles. Treat it as personal information when sharing.

Print journal prints that complete report regardless of the selected notebook view. Use the browser’s Save as PDF option for a PDF copy. It does not print the app navigation or background artwork, change saved entries, or mark unconfirmed details as complete. Export journal remains the structured JSON backup.


## Reviewing saved choices after edits

Trip plan compares a saved route with the current duration and region/water/portage preferences. Changing the starting town, group size, dates or duration is called out separately, and an older route-research version requires review. A route removed from the collection falls back to journal review rather than leaving an empty Trip plan view. Saved itinerary notes are retained.

Applying a complete cost estimate records its route, origin, group size, duration and departure date. If those details change, the cost editor keeps the amounts but asks the planner to review them before applying them again. Older applied estimates with no saved context are also marked for review.

The JSON export includes additive `generatedPlan.review.route` and `generatedPlan.review.costs` arrays. The readable and printed journal display the same checks. These are consistency checks, not a suitability, live-price or booking assessment.

## Tested static releases

Run npm ci, npm run check, npm test and npm run build. The dist directory contains a standalone publishable app with bundled JavaScript and content-versioned styles; server code, tests and dependencies are excluded. Source modules remain available for debugging.

Check Boreal Bound runs unit checks and browser journeys against that exact static build on the public GitHub repository. Publish Boreal Bound is prepared to deploy the successful main-branch run’s artifact after the checks pass. The repository currently keeps branch publication because the connected integration cannot change Pages settings; selecting GitHub Actions under Settings > Pages enables artifact publication without changing the public URL. Until then, the deployment workflow skips and the existing branch site stays active. A manual Check Boreal Bound run on main can repeat the release. Browser checks accept CHROMIUM_PATH and BOREAL_URL for other local installations. No paid API or external account is used in these tests.

## Equipment and menu reviews

Opening a section does not mark it reviewed. The equipment and meal pages each offer an explicit review checkbox. Relevant trip, quantity, arrangement, menu, portion, ingredient-exclusion or recipe changes make that review outdated while retaining the entered plan. Packing counts and grocery checkmarks do not invalidate the planning review. The journal’s next action and both readable/JSON exports use the same review status. These reviews record the planner’s acknowledgement, not a readiness or safety assessment.

The existing branch-published site also uses the bundled, versioned entry assets now. Run npm run build and commit index.html, branch-release.json and the generated root boreal.*.js/style.*.css files with runtime changes. Source modules and style.css remain editable; npm start rebuilds before serving. The last five generated entry generations are retained to support cached older HTML pages. Switching Pages to GitHub Actions is still needed only for deploying the tested artifact automatically; current branch publication already gets versioned assets.

Day-by-day planning offers explicit shortcuts to copy an entered campsite or the previous day’s finish into an empty place field. These are one-time copies, not linked fields: later edits do not overwrite your daily entries. Collapsed days show the entered start and finish, and booking records still require reconfirmation after campsite or date changes.

Selected trips now include a route-specific launch and return plan. Same-access trips derive their take-out from the launch; one-way trips keep a separate take-out and return arrangement. Earlier one-way notes stay saved when changing the finish choice. Explicit shortcuts can fill empty daily start/finish fields, and differing access labels produce review notes without overwriting the itinerary. JSON, readable and printed journals include the same effective access facts and review notes. These are planner-entered arrangements, not access or shuttle confirmations.

Cost summaries, readable journals and generated JSON category breakdowns share strict numeric parsing. Explicit zero remains zero; blank, boolean, structured, hexadecimal and out-of-range legacy values remain unestimated. Raw saved entries stay in the journal for recovery.

Gear includes a downloadable packing handoff grouped by the recorded person responsible, with arrangements and quantities still to pack. Excluded items are omitted. Changing responsibility invalidates the equipment review; packing changes do not. Canonical quantities are shared across the checklist, journal and exports; malformed overrides cannot hide suggested items or fabricate packed completion. Raw saved entries remain in the exported journal for recovery.

Daily plans flag differing labels between a day’s finish and its campsite, or the next day’s start and the previous overnight stop. These are place-name review notes, not geographic validation or booking blocks; planner entries remain untouched. The same notes appear in JSON and readable/printed journals.

Meals > Grocery list offers a standalone grocery-list download using the current menu, portions, packed quantities and dietary notes. It needs no account or network after download and does not change the saved plan.
