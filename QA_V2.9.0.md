# BeeProject V2.9.0 regression and owner acceptance

Date: 2026-12-27 JST. Candidate, separate ZIP; owner review pending.

## Automated results
- 35 Python unit/contract tests in `bash run_pipeline.sh` plus the historical offline fixture (1 test) = 36. Both baseline-integrity scripts and reviewed-bank validator pass independently.
- 160 JavaScript tests, including 150 accepted regression tests and 10 new preparation tests.
- Total counted tests: **196 passed**, zero failed. Actual local runtimes Node 24.24.0 and Python 3.12.16; candidate GitHub validation workflow retains the previous specified Node 22 and Python 3.11 (not rerun remotely).
- Desktop/mobile: deterministic DOM navigation, state changes and responsive structural checks passed. All 13 routes, disclosure, focus, Escape, desktop resizing model, actual selection and scoring code tested. No rendered-viewport or physical-device PASS claimed.
- Browser test launch attempted with installed Playwright; the Chromium wrapper cannot find /usr/lib/chromium/chromium. Connected browser cannot reach localhost service. Tests for real desktop 1280px, tablet 768px and phone 390/320px included but pending. No installs, paid resources or public hosting used.
- Historic 80-file baseline manifest, exact data hashes and protected inline payloads verified. ZIP integrity and fresh-extraction tests recorded in tests/test-results-v290.txt.

## Local commands
From the extracted bee-main directory:
```sh
bash run_pipeline.sh
PYTHONDONTWRITEBYTECODE=1 python3 tests/test_pipeline_offline.py
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs tests/test_planner.cjs tests/test_assessment.cjs tests/test_topics_safe.cjs tests/test_preparation.cjs
python3 -m http.server 8000
```
Open http://localhost:8000/ using a private/incognito test profile. Do not reset live student data. If Playwright and working Chromium are already installed, run `CHROMIUM_PATH=/path/to/chromium node tests/test_preparation_browser.cjs` and existing `test_*_browser.cjs` suites. This is optional local infrastructure; no new paid service is required. Do not use GitHub upload/merge to preview.

## Ten owner acceptance checks (pending owner confirmation)
1. V2.9.0 badge; existing Overview, practice, Study Hub and revision intact.
2. Desktop sidebar and Overview card open Competition preparation, and other pages hide it.
3. Mobile phone/tablet: open menu, select preparation, menu collapses, correct label and no horizontal overflow; return to Overview. Desktop 1280px and mobile widths 390 and 320 also check readability, labels and buttons.
4. General Science and Geography show 180 entries each; select all four divisions and verify 10 matching entries per subject.
5. Fresh profile shows no invented accuracy/readiness; try questions and verify correct/incorrect, coverage and readiness threshold.
6. New coverage set starts correct subject and bank with exact unseen IDs, <=5 questions. Complete the set and verify saved progress.
7. Answer wrong/skip, return to weak-topic challenge; retry, then select recall for scheduled correct prompts. Check no-set behavior.
8. Select division qualifying or buzzer; launch and then return to preparation to confirm correct format and progress. Arena opens correct subject/scope; existing scoring intact.
9. Compare topic and source counts to CSV and existing official links; confirm no new questions, claims of official qualification or paid sources.
10. Reopen in same test profile; existing mastery/revision/reports and previous local progress remain. Run offline suites, confirm no unexpected GitHub deployment or expenditure. Production recovery workflow remains untouched.

Do not approve production until the manual rendered desktop and mobile check is complete. Commercialization on hold.
