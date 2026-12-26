# BeeProject V2.6.0 — QA and regression report

Status: release candidate; automated suites and static baseline verification passed; real-browser/print-preview/device acceptance pending.

## Accepted baseline integrity
Input: user-accepted V2.5.0, all 10 owner acceptance checks passed. Input archive SHA-256: `c47ce291f2f30ad96ec58522f0d85b6a3546966bf1ca1f1bfe0515551f4a69af`. Input ZIP left unchanged; separate extracted working directory.
- 37 of 42 prior files byte-identical (question banks, topics, rules, generators, workflows, historical documentation, and other files). Five expected changes: index.html, tests/test_integration.cjs, tests/test_integrity.py, tests/test_competition_browser.cjs, tests/test_revision_browser.cjs. Last three changes update release assertions only.
- Five protected inline script payloads remain identical: division-bank, mastery-core, mastery-ui, competition-core, revision-core. Main question bank: 300 questions (150 per subject, five modes of 30); division practice: 48 questions. Previously accepted resource links and data unchanged.
- Narrow new hooks on terminal main and division practice results, a read-only revision snapshot, UI navigation/refresh, general reset and session-only Arena summary. Existing scoring, rule and scheduler algorithms unchanged. No new source ingestion or IAC rule modifications.
- No GitHub commit/push, deployment, paid services, API, database, account creation or real student data mutation. Tests use synthetic isolated storage. Existing external links and runtime/workflow dependencies retained; no extra cost.

## Automated results
| Category | Count | Result |
|---|---:|---|
| V2.5.0 JavaScript regression tests | 67 | PASS |
| V2.5.0 Python bank, integrity, offline pipeline | 10 | PASS |
| New report-core tests | 22 | PASS |
| New report DOM integration tests | 6 | PASS |
| Total named automated tests | 105 | PASS |

Additional checks: bank validator, SHA-256 manifest verification, Python compilation and new browser test syntax. Historical release assertions adjusted only to V2.6.0; historical manifest verifiers remain archived and are not run against the new release. Full execution log: tests/test-results-v260.txt.

New core test coverage includes date bounds and future events, scopes, unknown IDs, bounded history, storage errors, current vs dated evidence, revision metrics, seven-key backup validation, error handling and rollback. DOM fixtures execute the actual release scripts with local synthetic storage, clock, UI, download and reload simulations: report navigation, actual quiz and flashcard terminal outcomes, due review, scope isolation, Arena state, earlier snapshot, reset behavior, JSON backup/restoration and invalid files.

## Design decisions and limits
- New reporting key bee-report-v1 retains the latest 5,000 terminal results (bounded history, no fabricated backfill or inferred historic dates). Repeated outcomes count separately. Earlier aggregate totals/coverage are separately identified, not double counted.
- Coverage and due indicators use prior engine evidence, not a full historical log, and may undercount older practice; period reports filter by the device's local calendar. Skips count in overall accuracy. Spaced recall is an observed outcome after a previous correct answer became due. Flashcard outcomes are self-rated; solo buzzer and general tossup are not equivalent to competition performance. Arena is deliberately excluded from persistent history; latest aggregate exists only in the tab. No psychometric or official qualification score prediction.
- Seven-key versioned JSON backup validates structure, known keys and supported record versions. One file replaces all supported keys, including clearing absent ones. Confirm and close other tabs, retain current backup first. Restore checks saved values, attempts rollback on failure and reloads on success. Rollback is best-effort in the event storage becomes inaccessible. Backup is limited to 2 MiB; strict validation may reject unsupported/corrupt legacy records rather than overwrite them. Local-only, unencrypted files; no cross-device auto-sync. Multiple tabs are not atomic. Browser storage limits, profile settings and user deletion still apply.
- Print stylesheet is report-only when Reports is selected. Native print dialog and responsive UI implemented; real print/PDF rendering and physical device behavior not validated.

## Remaining release gate
The real-browser smoke test was attempted but failed before any page loaded: /usr/bin/chromium was a wrapper, and /usr/lib/chromium/chromium was absent; Playwright's bundled Chromium executable was also absent. No browser installation, paid work or deployment attempted. Consequently browser layout, print pagination, native file download/picker and physical mobile operation require owner verification. The included browser smoke script can run where Playwright and Chromium already exist. See RELEASE_V2.6.0.md for ten owner checks. Do not advance to V2.7.0 without acceptance.

## Reproduce
From bee-main:
```sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs
python3 -m unittest -v test_bank.py
python3 tests/test_integrity.py
python3 tests/test_pipeline_offline.py
python3 validate_bank.py
python3 tests/verify_v260_baseline.py
```
With already-installed Playwright and Chromium:
```sh
CHROMIUM_PATH=/path/to/chromium node tests/test_reports_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_revision_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_competition_browser.cjs
```
Browser smoke tests block external requests; they are functional checks, not proof of CDN-styled visual fidelity.
