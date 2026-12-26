# Bee Prep V2.6.0 — Student Performance Dashboard & Reports

Release candidate for owner acceptance. Built exclusively from the accepted V2.5.0 baseline; no GitHub commit, deployment, purchases, provider accounts or new runtime dependencies.

## Start locally
Extract this ZIP to a new folder, keeping the accepted V2.5.0 ZIP separately. In the extracted `bee-main` directory run:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000 in a browser. Use the same browser profile, host and port as the previous version if you want to retain its localStorage progress. A different origin or private window has separate storage. Do not run two versions at the same origin simultaneously. Before upgrading, keep a separate backup of existing local browser data; V2.5.0 did not have the new JSON export feature.

## New Reports workspace
- View completed practice outcomes, correct answers, accuracy, distinct questions, current coverage and current due items. Filter by subject, general bank or each of the four divisions, and Today / Last 7 days / Last 30 days.
- Daily activity within the selected date range, subject and topic breakdown, due-priority ordering, observed spaced recall, and solo buzzer/tossup accuracy.
- Current coverage and due indicators use existing mastery, revision and legacy records; they are not period totals. The lifetime general-bank aggregate is displayed separately, not added to new dated totals (which begin in V2.6.0).
- Latest Arena summary is available in the same tab only, independent of the date filter, and not counted in dated history. No claim of actual qualification likelihood or official competition readiness.
- Print / save PDF opens the browser's print dialog with a dedicated light print stylesheet and hides controls. Choose the browser's print or PDF destination.
- Download a private JSON backup of all seven supported BeeProject keys (all subjects, banks and settings represented by those keys), including earlier saved progress. Select a compatible backup, inspect the validation preview, explicitly confirm replacement, and reload. Absent saved records in a backup clear the corresponding keys. No merge or cloud sync. The workflow attempts and verifies rollback on storage failures; if rollback cannot be verified, stop and recover from a known good backup. Keep backup files private: they are not encrypted. Unsaved session data and Arena summaries are excluded. Close other tabs before backup, restore or reset. Backups do not include unrelated browser storage.
- Retain latest 5,000 dated completed outcomes across banks, with an explicit dropped-history count. No typed student answers, personal names, or external reporting service. Device local calendar; repeated attempts count separately; skips contribute to overall accuracy denominator; flashcards are self-rated. No invented historical activity. Earlier progress remains available through existing functions.

## Ten owner acceptance checks
Use a test profile or back up data before any destructive check.
1. Version V2.6.0 displays; earlier workspaces and official references still open.
2. Reports opens with correct empty-state totals for a fresh profile, or earlier evidence separately on upgrade.
3. Complete one Science question and one Geography question. Verify attempts, correct/wrong totals, subject filter and daily graph.
4. Switch Today / 7 days / 30 days and inspect date labels; unchanged period evidence is not replicated into past dates.
5. Complete qualifying and solo buzzer practice in a selected division. Check correct scope, topic and attempt counts; division data does not leak to other scopes.
6. Verify current mastery coverage and due items against existing revision and mastery workspaces; check observed spaced recall after a due review (or use existing due data).
7. Complete a practice Arena round; report shows matching tab-only summary without adding dated outcomes. Reload and confirm summary disappears.
8. Print / save as PDF: inspect print preview and ensure the selected report, filters expressed in header, tables and readable figures are present while sidebar and backup controls are hidden.
9. Download a valid backup; change saved test progress; import and confirm restoration, then verify the reload and the original saved values. Try malformed JSON, and cancel a valid restore confirmation; neither should change data.
10. Check desktop and mobile layout and earlier study, adaptive learning, competition and spaced repetition flows; ensure no unexpected external service or expense.

Automated validation and exact baseline preservation evidence: QA_V2.6.0.md, tests/test-results-v260.txt and tests/v260-baseline-manifest.json. Live browser execution is pending because the Chromium executable was absent in the build environment. Stop before V2.7.0 pending owner acceptance.
