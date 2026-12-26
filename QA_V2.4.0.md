# V2.4.0 QA and rule verification
Date: 22 December 2026 JST. Status: implemented locally, automated checks passed, real browser/physical device acceptance pending.

## Source and change control
Accepted input: Bee_Prep_V2.3.0_Adaptive_Learning_Topic_Mastery.zip
SHA-256: 366a2fde5251355cf7c9d99f6c74b77c0acc7d037d60c716ad4f39f9a3cf6f13.
Extracted to a separate directory; original archive and release directory left intact. All baseline files except index.html and two test files (test_integration.cjs fixture extension, test_integrity.py version expectation) are byte-identical. New tests, QA and release notes added. Existing workflows remain unexecuted except offline fixture validation; no GitHub/Firebase actions, no purchase or deployment.

## Official IAC evidence register (consulted 22 December 2026)
| Source | Verified fact | Implementation treatment |
|---|---|---|
| [Asia IAC International Bee Rules, updated 2025](https://iacompetitionsasia.com/wp-content/uploads/2025/07/IAC-Bee-Rules-Updated-2025.pdf), pp.1–2 | Regional setup 30 tossups; 3 prelims; correct +1; bonus at six points; third incorrect interruption −1 except if exactly 3 eligible at start; no deduction after reading; single attempt; 3s windows | Applied to standalone general 30-question practice. Short division drills intentionally no bonus. |
| [Asia IAC Online Bee Rules, updated 2025](https://iacompetitionsasia.com/wp-content/uploads/2025/07/IAC-Online-Bee-Rules-Updated-2025.pdf), pp.1–2 | Same bonus and wrong-answer structure; 5s to answer and after reading | Separate 5s profile; not deemed definitive due to webpage conflict. |
| [Asia online competition rules webpage](https://iacompetitionsasia.com/online-competition-rules/) | Specifies 3s online timing rather than 5s | 3s profile also available; verify event-specific instructions. |
| [2026–27 Online Regional Finals](https://iacompetitionsasia.com/regional-finals/) | 3 preliminary rounds and a final, 30 tossups per round | Standalone practice rounds, not qualification or official tournament simulation. Event page qualification criterion differs from generic rule sheet; not coded. |
| [Tokyo Regional Finals](https://iacompetitionsasia.com/tokyo-regional-finals/) | 3 prelims of 25–30 tossups | 30-question general practice target; not claim exact Tokyo packet length. |
| [Older moderator guide](https://iacompetitionsasia.com/wp-content/uploads/2024/01/IAC-Moderator-Guide-BEE.pdf) | Earlier eight-point target | Superseded for this model by the newer 2025 Asia six-point rules; do not use older eight-point schedule. |

The same newer document says six correct answers in introductory prose and six points in the scoring section. Implementation interprets this as a net six-point threshold, including deductions, consistent with the scoring table; confirm event-specific interpretation if required. No American domestic playoff scoring imported. Fictional rivals and chunked reading are pedagogical approximations; no official endorsement or prediction. In-person and online timing refer to speaking in competition; the UI translates those limits to typed submission. A 20s accommodation is explicitly nonofficial. Source content is paraphrased; no new official question content copied.

## Results
- Existing main bank: 300 IDs, 150 per subject, same exact bytes.
- Embedded division bank: 48 IDs, same exact payload, 24 qualifying and 24 buzzer. 3 buzzer items in each subject/division pair. No content regenerated.
- General full-round pool: distinct normalized multi-sentence prompts, 36 Science and 132 Geography, no age claims. Existing duplicate texts retained in original bank.
- Original bank tests 6, original baseline integrity tests 3, original offline pipeline 1, original mastery core 15, original application DOM integration 5: 30 existing tests.
- New engine tests 18 and deterministic application DOM integration tests 2: 20 new tests.
- Test outputs in tests/test-results-v240.txt.
- No actual browser launch succeeded: /usr/bin/chromium launcher points to missing /usr/lib/chromium/chromium; Playwright's bundled path also absent. Hence visual layout, actual keyboard event dispatch, real audio output, screen reader behavior, and physical devices are not verified. Browser test script provided, runnable where Playwright and Chromium are already installed, see below. System did not download/install/pay for browser.
- Actual scripts exercised in Node VM with deterministic DOM, mock fetch, isolated storage and controllable clock; not represented as browser tests. Checks include original regression scenarios, timed reading, answer timeout, wrong answers, report, source review, pause on navigation, and isolated storage.

## Reproduce
From bee-main:
```sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs
python3 -m unittest -v test_bank.py
python3 tests/test_integrity.py
python3 tests/test_pipeline_offline.py
python3 validate_bank.py
```
Optional where Playwright and Chromium are available:
```sh
CHROMIUM_PATH=/path/to/chromium node tests/test_competition_browser.cjs
```
Browser script runs a local server and blocks external requests, so it checks functional flow rather than confirming CDN-styled visual fidelity. Manual desktop and mobile acceptance is still needed. See RELEASE_V2.4.0.md.
