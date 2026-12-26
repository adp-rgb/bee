# V2.8.1 QA — 26 December 2026 JST
Release candidate; owner acceptance pending. Automated checks executed locally against the candidate.

## Executed tests
| Suite | Passed |
| --- | ---: |
| JavaScript mastery/integration/competition/revision/reports/planner/assessment/topics safety | 150/150 |
| Bank invariants | 6/6 |
| Historical integrity | 3/3 |
| V2.8 content quality | 12/12 |
| V2.8.1 format/CLI/workflow safety | 4/4 |
| Responsive CSS/DOM contract | 5/5 |
| Historical pipeline integration (stubbed network SDK, temp files) | 1/1 |
| Total distinct tests | 181/181 |

The baseline manifest verifies 57 unchanged original files and 11 protected inline script payloads. All 360 main questions, 80 division questions and 360 topic records byte-identical, including existing IDs and sources. The accepted archive and candidate are separate. Direct invocation `python3 -S agent.py` without API keys passed the offline validation suite; unsupported generation flags exit 2 before third-party imports. All four browser scripts syntax-check. Attempted planner browser test failed to start (missing /usr/lib/chromium/chromium); no actual-browser/physical-device pass claimed. DOM/VM regression covers scoring, navigation (including mobile toggle, Escape/outside-click/resize), storage migration and reports. Real browser and mobile visual acceptance remains pending. No GitHub changes or remote run.

## Reproduce
```sh
bash run_pipeline.sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs tests/test_planner.cjs tests/test_assessment.cjs tests/test_topics_safe.cjs
# Historical regression fixture only; needs preexisting pydantic, not a release requirement:
PYTHONDONTWRITEBYTECODE=1 python3 tests/test_pipeline_offline.py
# Optional real browser tests (require a functioning Chromium and Playwright):
node tests/test_planner_browser.cjs
```

## 10 owner acceptance checks (all pending)
1. Extract into a separate folder, open index, confirm V2.8.1/version and existing navigation.
2. Check both subjects and all five quiz modes contain 36 items per subject/mode, and normal MCQ grading/source links work.
3. General Arena/Bee Round in both subjects: clue questions only, no new MCQ prompts; correct, wrong, lockout, timeout and bonus behaviors.
4. Short drill does not claim full round; division remains five qualifying and five buzzer items per subject/division and stays isolated.
5. Check reviewed aliases (e.g. Mt Kilimanjaro, Bosphorus), incorrect/unreviewed answers rejected, exact MCQ choice grading unchanged.
6. Knowledge base both subjects, all 360 entries, normal display/error/retry, safe text.
7. Mastery, revision and existing student history/backup/restore intact; no new storage dependency.
8. Reports, print, planner, past/future dates and study launch intact.
9. Mobile Safari/Chrome and desktop visual checks: open/close menu, navigation, quiz/Arena/knowledge base and orientation/resize. Real browser tests not executed successfully in this environment.
10. Run offline validation without credentials; review GitHub incident recovery. Live GitHub remediation is a separate owner-controlled task and remains OPEN until a green new run exists; do not treat this checklist as proof of remote repair.

## Cost and scope
No new subscriptions, APIs, databases, installs, data collection, question generation or deployment. Commercial review deferred. Existing legacy requirements are retained only for historical context and not installed by the new workflow.
