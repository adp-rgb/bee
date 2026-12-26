# BeeProject V2.5.0 — QA, change control, and regression report
Date: 22 December 2026 (JST). Status: local build and automated verification PASS; owner browser/device acceptance pending.

## Accepted baseline preservation
Input: user-approved V2.4.0 (all 10 owner checks passed), SHA-256 1b1191e0357ca6bc787f61906a80ec83e6c3eaacea30709064cb04c0db7f40bc. Extracted separately; original ZIP not edited.
- 31 of 35 prior files are byte-identical, including quizzes.json, topics.json, rules.json, generation scripts, workflows and old release QA.
- Four changed files: index.html (daily revision UI, isolated scheduler, narrow launch/navigation and outcome hooks, header version); tests/test_integration.cjs (extended deterministic fixture and 5 new tests); tests/test_integrity.py (release version assertion only); tests/test_competition_browser.cjs (release version assertion only).
- The embedded division-bank, mastery-core, competition-core and competition-ui payloads are byte-identical. Existing 300 questions (150 Science, 150 Geography, five modes × 30), 48 division questions (24 qualifying, 24 buzzer), 22 previously repeated exact general texts, and all external reference URLs unchanged.
- Data sources are inherited from the accepted release; no new question generation, external source ingestion or IAC rule changes. No purchases, GitHub actions, deployment, actual student data mutations or new runtime dependencies. Tests use isolated fixture storage. Existing style CDN and baseline workflow dependencies unchanged.

## Executed validation
| Category | Count | Status |
|---|---:|---|
| Existing V2.3.0 mastery core | 15 | PASS |
| Existing V2.3.0 DOM integration | 5 | PASS |
| Existing V2.4.0 competition engine | 18 | PASS |
| Existing V2.4.0 DOM integration | 2 | PASS |
| Original Python bank tests | 6 | PASS |
| Original baseline integrity tests | 3 | PASS |
| Original offline pipeline fixture test | 1 | PASS |
| New revision core tests | 22 | PASS |
| New revision DOM integration | 5 | PASS |
| Total named automated tests | 77 | PASS |

Additional independent validation: full question-bank validator, SHA-256 baseline manifest (31 unchanged, 4 expected changed, 4 protected inline payloads), Python compilation, ZIP integrity. The previous bank test results and reports remain intact. See tests/test-results-v250.txt.

## Revision design and decisions
- Separate workspace preserves the previous Revision & progress page. Existing engines score unchanged and trigger new revision records once per terminal outcome; intermediate tossup guesses, navigating away, unanswered questions and arena results do not create a new scheduled result.
- Rule-based schedule chosen for accessibility and predictability (not AI-generated or psychometrically validated). Fixed 1, 3, 7, 14, 30-day intervals, early correct does not postpone, wrong/skipped due now with one-day restart, device local date for goal, fixed 24 hours for intervals. Spaced recall measures observed due outcomes including self-rated flashcards, not actual long-term retention or examination readiness.
- Read-only legacy seeding, no automatic persisted migration. Bounded mastery evidence may undercount true earlier history; legacy snapshots do not invent attempts or dates; general missed hashes are suggestions only. The earlier division due schedule is deliberately preserved, and can differ from the new schedule.
- Daily plan filters exact IDs and scope. Due-first, missed priority, no forced future reviews, one format per set, max 10 per set. A daily target is per subject/bank, distinct IDs attempted today; overdue is based on a known due date before local midnight. Duplicate main prompts are deduplicated per set using existing hash, not removed from database or treated as one permanent ID.
- Storage: versioned new scheduler key, isolated namespace, saved target, robust decode and availability warning. Sequential writers refresh first, but concurrent tabs are not atomic; no cloud sync. General progress reset includes general scheduler data and retains division data; corrupted unknown records are not destructively overwritten.
- UI selection, weekday calendar and retention cards use safe text DOM construction; no added external requests. Native input controls and keyboard-focus CSS. Calendar can be refreshed explicitly if the page remains open through a due time.

## Remaining gate and limits
Actual real-browser attempt failed before loading any page because Chromium launcher pointed to missing /usr/lib/chromium/chromium. Playwright bundled executable also missing. No browser package was installed. No claims of desktop/mobile visual, actual keyboard event, real local audio, or accessibility assistive technology validation. Actual release inline scripts were executed in deterministic Node VM with DOM/storage/fetch/time fixtures. Browser smoke test and previous arena test are included for an environment already having the browser. Current release is pending owner acceptance, not designated stable yet.

## Reproduce
From bee-main:
```sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs
python3 -m unittest -v test_bank.py
python3 tests/test_integrity.py
python3 tests/test_pipeline_offline.py
python3 validate_bank.py
python3 tests/verify_v250_baseline.py
```
With already-installed Chromium/Playwright:
```sh
CHROMIUM_PATH=/path/to/chromium node tests/test_revision_browser.cjs
CHROMIUM_PATH=/path/to/chromium node tests/test_competition_browser.cjs
```
Automated browser scripts block external requests and are functional checks rather than proof of CDN-styled visual fidelity. Manual owner test procedure in RELEASE_V2.5.0.md.
