# BeeProject V2.8.1 — Stability & Assessment Correctness
Release candidate, 26 December 2026 (JST). Owner acceptance pending.

Accepted V2.8.0 (10/10 owner checks) remains separate, unchanged. This is a maintenance release; commercialization is parked, not included. No GitHub commit, push, workflow run or deployment was performed. No paid service or new dependency.

## Changes
- Arena and general Bee Round now select only explicitly reviewed, ID-and-content-bound clue formats, rather than detecting a tossup by sentence count. 190 legacy rows are format-eligible (150 Geography, 40 Science); after Arena deduplication, 132 Geography and 36 Science unique entries. All 170 other main rows are excluded from typed general practice, including all 60 new V2.8.0 MCQs. They remain in normal quiz modes. Unknown/edited formats fail closed.
- Division qualifying and buzzer banks unchanged: each subject/division has five of each; short division drills remain distinct from a full simulated round. General short pools are labelled short practice, without full-round bonus/six-correct stopping rule.
- Shared typed answer handling uses exact normalized text and reviewed per-item aliases; math punctuation/operators preserved. No permissive substring/fuzzy matching, automatic mathematical equivalence or inferred unit conversion. Qualifying/MCQ choice grading unaffected. Existing data and permanent IDs preserved.
- Knowledge base safely constructs text DOM; source data is not rendered as HTML. HTTP/JSON errors, empty data and retry are visible.
- GitHub Actions: local replacement workflow is manual, contents-read-only, no pip install, no model downloads/calls, no generation and no git write. Direct agent CLI validates offline without importing the research dependencies; generation flags fail closed. Legacy imports retained for historical regression only, not a supported research workflow.
- V2.8.0 banks are identical by byte hash; no edits to accepted question or topic content, source registers, division tiers, mastery, revision, reporting, planner or mobile scripts. Format review is not a factual or licensing certification.

## Run
Extract ZIP to a separate folder. In bee-main, use `python3 -m http.server 8000` and visit http://localhost:8000. Use the same origin as your previous local copy if checking existing local student progress; do not clear browser storage. Back up progress before swapping files. For offline validation, `bash run_pipeline.sh`. For full JavaScript test command, see QA. Do not run the archived research generation scripts, use API keys, or install requirements for this maintenance release. See the recovery document before any owner-authorized GitHub update.

## Limitations
All 150 JS and 31 Python checks passed, including simulated mobile navigation. Real Chromium could not launch in this environment (missing executable), thus physical-device/browser visual checks remain owner-side. The live GitHub scheduled job is **still unresolved** because no remote writes were authorized. No current GitHub run was started. Existing external CSS and static hosting dependencies were not changed. No new fact or rights review, no commercial release.
