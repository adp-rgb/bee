# BeeProject V2.7.0 — QA, baseline preservation and regression

Release candidate. Automated regression, deterministic desktop/mobile navigation logic and static responsive contracts passed. Real-browser and physical-device visual/print validation blocked; owner acceptance required.

## Accepted baseline integrity
Accepted V2.6.0 archive SHA-256: f0e70ece916cf200714e800dc696351e284999f34bc325058365c8d7a2bc888c. Source archive unchanged.
- 42 of 49 prior files are byte-identical. Seven expected changes: index.html; tests/test_integration.cjs; tests/test_reports.cjs; tests/test_integrity.py; and the previous three browser smoke tests (version expectations and mobile menu navigation). Previous reports and test logs retained as historical evidence. Test suite now includes new planner core, responsive contracts and browser script.
- Seven protected script payloads byte-identical: division-bank, mastery-core, mastery-ui, competition-core, competition-ui, revision-core, revision-ui. Prior content, official reference links, question IDs (300 general, 48 division), rules, generators, topics, workflows and existing dependencies unchanged.
- Narrow index changes: new menu/owner workspace; planner settings, planning and print CSS; one local load-refresh hook; planner workspace exclusion from hidden quiz shortcuts; backup envelope v2 and explicit v1 compatibility. No existing scoring or scheduling algorithms changed.
- No new runtime requests, APIs, storage services, purchases, provider accounts, actual student data mutations, commits/pushes or deployment. Tests use synthetic data and fixture storage. Existing CDN links remain baseline dependencies.

## Executed validation
| Test set | Count | Result |
|---|---:|---|
| V2.6.0 named automated regressions | 105 | PASS |
| New planner core tests (planning, dates, settings, filters, balance, limits, backup) | 22 | PASS |
| New DOM integration (actual scripts: planner, menu, backup) | 10 | PASS |
| New static responsive and accessibility contracts | 5 | PASS |
| Total | 142 | PASS |

127 JS tests and 15 Python tests. Additional full bank validator, baseline manifest verification, Python compilation, browser smoke-test syntax checks, and archive integrity. See tests/test-results-v270.txt. Historic release manifest verifiers are preserved but not run against the newer version.

New desktop/mobile logical regression: all twelve workspaces in DOM fixture, menu disclosure and aria state, active link, selection-close, Escape/focus, outside click, resize desktop reset, programmatic study launch, and static responsive/print rules. Desktop and mobile viewport rendering cannot be inferred from these static and DOM fixture results. Real-browser smoke script includes desktop 1280px, tablet 768px and smartphone 390px/320px, route navigation, page scroll-width checks, planner practice, persistence and print-media smoke. Owner must run/inspect actual views; no browser test pass is claimed.

## Design choices and known limits
- Planner uses deterministic existing evidence, not generative AI. Default general bank, both subjects, 20 minutes, no event date. Date is entered by user; not verified IAC schedule. Device local calendar and current clock. Calendar changes reflected on workspace entry, focus, explicit refresh and storage change (no background notifications). If date is passed, no new schedule until date cleared/updated.
- Two minutes/question planning estimate; not stopwatch or time consumed. Distinct question goal includes today's saved outcomes (incorrect/skipped also count), deduplicates same-subject prompts by prior hash. Coverage milestone is from evidence of actual attempted prompts, not previous missed hash suggestions alone. Existing hash collisions/limited older evidence and incomplete storage can affect estimates.
- Subject balance chooses less-used subject when both eligible; within a subject missed/previous then due then new, weak/review-suggested mastery before other same-priority items. May introduce a new question in second subject while first still has due items. Once goal is met, repeated missed work is left in Daily revision. No early scheduled reviews forced. Forecast only uses known dates and assigns each distinct prompt at most once; no invented mastery, future results, or assumed future scheduling. Launch homogeneous batches up to 10 items. Current learning engines retain their own calculations and report counters.
- Milestones and preparation phase are local guidance, not official IAC rules or statistical readiness/qualification claims. No external data ingestion.
- Mobile menu is a nonmodal disclosure with one navigation tree. CSS applies screen breakpoints at 900px/480px, preserves desktop sidebar, targets at least 48px menu items, local scroll inside menu/tables. Sticky header height is measured by ResizeObserver where available. No attempt to mask whole-page overflow; visual and physical validation remains.
- Planner settings saved under new versioned key; old progress is unchanged until practice, restore or reset. v2 backups include planner; version 1 backups accepted and retain current planner settings. v2 is not backward-importable in V2.6.0. Backups private, unencrypted local JSON, not synced. Restore replaces listed records and attempts verified rollback on failures. Multiple tabs are not atomic. Existing storage and report history caps remain.
- Print styling and handler verified structurally/in fixture; actual browser pagination and print PDF output pending. No generated PDF supplied because requested deliverable is the app ZIP.

## Browser blocker
Local Chromium wrapper is present but /usr/lib/chromium/chromium (actual executable) and bundled Playwright Chromium are absent. A remote cloud-browser attempt to open the local HTTP development server returned ERR_CONNECTION_REFUSED; the browser could not inspect the local page. No alternative deployment, browser installation or policy bypass was attempted. Thus actual desktop/mobile rendering, touch, file picker, print preview and no horizontal overflow require owner acceptance. Browser smoke scripts are included and syntax checked, not claimed executed. Tests block external requests when run and do not prove full CDN-styled fidelity.

## Reproduce
```sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs tests/test_planner.cjs
python3 -m unittest -v test_bank.py
python3 tests/test_integrity.py
python3 tests/test_pipeline_offline.py
python3 tests/test_responsive_contract.py
python3 validate_bank.py
python3 tests/verify_v270_baseline.py
```
On an environment already having Playwright and Chromium:
```sh
CHROMIUM_PATH=/path/to/chromium node tests/test_planner_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_reports_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_revision_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_competition_browser.cjs
```
Use RELEASE_V2.7.0.md for the ten owner acceptance checks. Stop before V2.8.0 pending approval.
