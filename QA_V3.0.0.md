# V3.0.0 QA and owner acceptance (27 December 2026 JST)

## Automated result
- 42 Python tests pass (including 7 new V3 integrity/source/structural checks); offline reviewed bank and historic baseline verifier pass.
- 174 Node tests pass (including 14 new journey/mock tests; all 160 V2.9.0 tests retained).
- 77 of 89 accepted files byte-identical; 12 intentionally extended files, including version assertions, docs, validation command and integration tests. 17 of 19 original inline script bodies byte-identical. Accepted 360 general-bank entries, 80 division entries and 360 topic records intact.
- Five additional official index links verified, plus source locators for 12 original supplemental drills. Current Gold Set unavailable as a direct link; no packet imports.
- Desktop/mobile **structural and functional DOM-fixture regression passes**: all 15 routes, accessibility/menu contract, existing 900/480 breakpoints, flexible grids, 48px actions, no new persistent keys. Actual browser rendering **BLOCKED**: Chromium launcher is installed but underlying binary is missing. Alternate Qt WebEngine 5.15.2 (Chromium 83) loaded the local page and 360 rows, but offscreen viewport 0×0 and lacks standard Object.hasOwn used by the accepted baseline. This cannot substitute for real-browser desktop/mobile acceptance. No physical-device pass claimed. Test script provided below.
- No additional expenditure, no GitHub write, no deployment. Commercialization stays on hold. Existing external Tailwind fallback and prior legacy workflows retained; legacy disabled workflow state not changed remotely.

## Reproduce offline
```sh
bash run_pipeline.sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs tests/test_planner.cjs tests/test_assessment.cjs tests/test_topics_safe.cjs tests/test_preparation.cjs tests/test_journey.cjs
```
With existing Playwright and a usable Chromium executable:
```sh
CHROMIUM_PATH=/path/to/chromium node tests/test_journey_browser.cjs
```
Older browser scripts are in tests/test_*_browser.cjs. No GitHub run is required. Use a fresh test browser/profile so student data is not affected.

## Ten owner acceptance checks (pending)
1. Extract ZIP, start local HTTP server, check Overview shows V3.0.0 and prior menu/practice access remains.
2. Learning journey Science/Geography and General/division selections show appropriate counts and recommendations.
3. Complete recommended practice, return and verify evidence updated, no duplicate or wrong-scope items.
4. Test planner, daily revision, reports, preparation and arena handoffs with existing progress retained.
5. General Science and Geography mock each starts 50 separate questions; choose/change/clear/jump; answer hidden before grading.
6. Grade mock, verify correct + incorrect + blank = 50, only answered attempts recorded once, no cutoff or official judgment.
7. Navigate away/back, check timer continues; discard unfinished paper and confirm no attempts recorded; timer expiry grades once.
8. Complete a supplementary drill in each subject, check explanation and source link; no impact on baseline metrics and no division drill shown.
9. Check resource links, scope labels, Gold Set availability note; verify old tools intact and no subscription needed.
10. Test real desktop Chrome and mobile Safari/Chrome (including 320–390 CSS px), navigation drawer open/close, focus, no horizontal overflow, and persistence after reload. This rendered check remains pending until run on a usable browser.

Do not accept or deploy until completing owner checks, especially #10 and any browser automation. A historical green workflow run is not proof for this candidate.
