# Boreal Bound planner audit — 21 December 2026

## Problems addressed

- First-time users were routed through packing, meals and costs before seeing trips. Trip details now lead directly to the journal, with Send journal above the review.
- Broad park networks competed with specific published itineraries. Only route outlines are matched; destination research is separate.
- Experience answers were collected without showing how route demands compare. Results now flag longer trips and longer carries than the entered ranges, without claiming ability or suitability.
- The Ontario collection had only three itinerary outlines. Six are now checked against municipal sources, with access warnings, booking links and capacity checks.
- Previously submitted results could still be selected after changes. Stale results now require refreshing the journal before a new selection.
- Required fields, TBD dates and user-entered estimate filters already existed. Retain them, along with saved journals and the existing artwork.

## Limits and next research

Driving-distance and cost filters use entered route estimates; there is no map or live pricing API. Do not display unknown values as zero or invent automatic quotes. No booking availability or current-condition feed exists. Source outlines do not provide campsite-by-campsite itineraries or certify group suitability. Route expansion should add access logistics, site capacities and map-verified daily itineraries with attributable sources before claiming full itinerary generation.


## Saved-plan reliability follow-up

Reproduced three additional gaps:

- Trip preference changes could exclude a selected route without marking the saved Trip plan. Readable and JSON reports also omitted current matching checks.
- Applied cost totals remembered the route but not the origin, group, dates or duration. Old amounts could be reapplied to changed plans without an explicit review.
- A saved route ID removed from the catalogue could leave the journal in a Trip plan view with no matching route content.

Added shared route and cost review logic, captured selection/application context, explicit acknowledgement before reusing stale costs, and a journal fallback for missing routes. The UI, readable report, printed report and JSON export now carry the same review requirements. Existing amounts and route-specific notes are retained. Verification includes the original checks plus regression coverage for edited durations, preferences, research versions, old estimates, missing routes and export consistency.
