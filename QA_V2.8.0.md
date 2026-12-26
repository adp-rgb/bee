# QA — BeeProject V2.8.0 (2026-12-26 JST)

## Results
| Check suite | Count | Result |
|---|---:|---|
| Existing JavaScript regressions (mastery, competition, revision, reports, planner, integration) | 127 | PASS |
| New DOM fixture integration: new main item explanations/sources, division exact ID and sources, link safety | 3 | PASS |
| Existing Python bank, integrity, offline pipeline and responsive contracts | 15 | PASS |
| New content-quality checks | 12 | PASS |
| Total named automated tests | 157 | PASS |

Additional checks: full bank validator, SHA-256 baseline verifier, syntax-check browser scripts, archive verification. Regression expectations changed only for deliberate expanded counts and version, plus the integrity tests that now verify old row prefixes rather than the full old unchanged files. Historical manifest verifiers remain intact but are not intended for newer versions. See test-results-v280.txt.

Baseline SHA-256 `8713338e37fae0671e7d0633003e97e28afa6fb3bd9abace4fb1502c7eeaf1bb`. Verification proved 40 unchanged baseline files, 12 byte-identical protected inline script payloads, 348 legacy question rows and 300 legacy topic rows unchanged. The version banner, source-aware feedback/topic view, settings information, embedded division-bank append, data counts, tests, README and offline workflow/pipeline changed intentionally. Scoring rules, main storage contracts and protected learning engines unchanged. Lost historical source fields caused by a future invocation of the legacy topic builder are not acceptable; the read-only workflow guards against this.

## Content QA
- 92 original additions: 60 MCQs in main modes, 16 division MCQs and 16 two-clue division buzzer drills. All 92 have explanations, original-practice disclosure, official-subject URL and page/locator. The eight public guides and official resource listing were inspected on 2026-12-26; each new item is linked to the corresponding factual concept. Some quantitative items apply original hypothetical numbers to source concepts.
- Main answer indices distributed 15/16/15/14; division MCQ 4/4/4/4. Runtime shuffling is preserved. No newly duplicated normalized prompts; legacy 22 extra exact repeats retained (22 beyond first, not necessarily 22 groups). 13 token-Jaccard >=0.60 pairs involving new entries examined: similar capital question patterns, different places and answers. This is a heuristic, not exhaustive semantic deduplication. Intentional overlap in concepts across modes or levels is not an exact duplicate.
- Legacy 190 main entries lack item-level source citations; old 110 and 48 division items retain their original source metadata. Do not claim all legacy facts independently validated or commercially cleared. The full bank remains 440 stored records, and practice may deduplicate old identical prompts.
- New division ratings are editorial; buzzer clues short, not official-length tossups. No added official exam claims, statistical recurrence, competition qualification guarantee or copyrighted past-question text. Public access is not a redistribution licence. No protected guide PDFs bundled.
- Fact checking was performed by comparing guide concepts and original answers during authoring, plus structural checks; not independent human educational/legal review. Owner spot-check remains required. Links may change.

## Evidence files
- content/v280-sources.json: eight-guide register and public official resource pages.
- content/v280-item-register.csv: 92 question IDs/source locators and key answers.
- content/v280-main.psv, content/v280-division.psv: original authored input.
- content/v280-coverage.csv: coverage before/after.
- content/v280-legacy-exact-duplicates.csv: preserved legacy duplicates.
- content/v280-similarity-review.csv: flagged and reviewed question pairs.
- tests/v280-baseline-manifest.json: canonical record hashes and unchanged-file checks.

## Screenshot incident and cost
The user screenshot is evidence of a failure in a previously deployed GitHub workflow (ChromaDB tokenizer lacks enable_truncation). Local V2.8.0 candidate workflow avoids that path: manually dispatched, read-only token, no credentials persisted, no secret, no package install, no model, no git write. Local run_pipeline.sh executed successfully without network services. It does not fix or test the remote dependency combination itself; automated generation is disabled and existing remote workflow was not modified. Local execution requires Python 3 and no paid API or hosted minutes. Future owner-run GitHub manual validation may use their existing Actions allowance; no runs in this release.

## Browser limitation
Executed Playwright launch attempt; /usr/bin/chromium launcher exists but /usr/lib/chromium/chromium absent. No actual browser desktop/mobile visual pass; no live GitHub Actions run or physical-device validation. Desktop/mobile logical DOM and static responsive regressions passed, all four browser scripts syntax checked. Owner should run all checks in RELEASE_V2.8.0.md before acceptance. No external requests are required by new features (source links open only on click).

## Reproduce
```sh
bash run_pipeline.sh
node --test tests/test_mastery.cjs tests/test_integration.cjs tests/test_competition.cjs tests/test_revision.cjs tests/test_reports.cjs tests/test_planner.cjs
python3 tests/test_pipeline_offline.py
python3 tests/test_responsive_contract.py
for f in tests/*_browser.cjs; do node --check "$f"; done
```
On an environment with Chromium and Playwright already installed, separately execute the four browser smoke scripts under tests/ (competition, revision, reports, planner). Review 390px/320px mobile navigation and desktop.
