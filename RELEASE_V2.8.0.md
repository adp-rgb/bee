# BeeProject V2.8.0 — Question Bank Expansion & Content Quality
**Date:** 2026-12-26 (JST) · **Release status:** candidate for owner acceptance.

## Scope and preservation
Accepted V2.7.0 (owner: 10/10 acceptance checks) is the rollback baseline. Its original ZIP was not edited. V2.8.0 adds 60 main-bank MCQs (6 per subject/mode) plus 32 division-specific questions (2 qualifying MCQs and 2 progressive two-clue buzzer items per subject/division). Main bank grows from 300 to 360, division bank from 48 to 80, combined stored records from 348 to 440 (+26.4%). Main Science and Geography each have 180 entries; each of four divisions has 10 per subject (5 MCQ, 5 buzzer). Main raw counts are not unique-prompt counts due to legacy duplicate records.

All 300 accepted main IDs and 48 division IDs and all their fields remain unchanged; the 300 accepted topic rows remain unchanged. No localStorage schema, scoring rules, mobile navigation, adaptive/mastery logic, competition core, revision, reports, backups or planner changes. New IDs 301–360 and 32 globally distinct division IDs. The main revision, planner and report denominator therefore expands naturally; a learner's old coverage percentage can fall without progress loss. Main standard additions are MCQs, not full official pyramidal tossups; solo buzzer additions are original two-clue drills. Division difficulty is an editorial estimate, not an official test calibration.

Official IAC public resource pages and 8 linked guides checked 2026-12-26. We do not include official PDF files, past competition questions, subscription archive data or official question wording. Use independent fact-based prompts, answer explanations, and per-item links to page/section/fact. No verified blanket redistribution licence; rights reserved. This is not an IAC-affiliated or endorsed bank. Frequency is not measured despite the historical Frequently Asked label. Check source and rights again before any future publication/commercial distribution. No guarantee that a guide or third-party link remains accessible.

## GitHub Actions failure reported by owner
Screenshots show existing hosted `research-and-generate` job failing during `agent.py` build_index in ChromaDB's ONNXMiniLM_L6_V2 tokenizer: AttributeError: tokenizers.Tokenizer has no attribute enable_truncation. This is a research/dependency-path exception; screenshot does not establish the exact incompatible version pair. The accepted ZIP still contained a scheduled AI job with dependency installation, Gemini secrets and commit/push, and its legacy shell pipeline did the same.

V2.8.0 package replaces that workflow with **manual, read-only reviewed-bank validation**; local `bash run_pipeline.sh` uses Python standard library and does not invoke the research agent, download a model, scrape, generate, write the bank, install packages, commit or push. Historic `agent.py`, dependencies and topic builder retained for reference, not authorized as the V2.8 workflow. This avoids the failing dependency path rather than claiming a ChromaDB/tokenizers patch. Scheduled AI generation/auto-push is intentionally disabled in the candidate ZIP. Restoring automated generation requires a separately approved compatibility, content rights and zero-cost review. Live Github remains unchanged; no real hosted success claimed. Existing CSS/Pages workflows remain baseline files, not invoked.

## Run
Extract ZIP to its own folder, open Terminal in `bee-main`:
```sh
bash run_pipeline.sh
python3 -m http.server 8000
```
Open http://localhost:8000 in Chrome or Safari. Use same origin/port as old baseline if explicitly testing existing local progress; export backup first. Local validation safe to repeat. Do not run the historic research scripts or deploy. For full automated regressions see QA_V2.8.0.md.

## Ten owner acceptance checks
1. Version reads V2.8.0; open desktop and mobile menu and visit every workspace; no clipping or loss of functionality.
2. Confirm 360 main entries, 180 each subject, 36 in every each of the five subject modes (raw entries; legacy duplicates may be deduplicated for practice).
3. Verify every division has 5 qualifying and 5 buzzer items per subject; no cross-division leakage; two-clue additions reveal in sequence.
4. Answer new main items, flip flashcards, check explanations and cited official study-guide links/page; verify no official question or frequency claims.
5. Answer a new division MCQ and buzzer; inspect answer, explanation, source reference and correct/incorrect/skip outcomes.
6. Reload old progress using a backup of accepted V2.7.0 at the same origin; no changed legacy IDs, history or settings; updated coverage denominator expected.
7. Check adaptive mastery, daily revision, missed-question review and planner launch new IDs in correct scope; reports and backups still work.
8. Check competition timer, pause, buzz, scoring, short division drill and full general round; no scoring changes.
9. Run `bash run_pipeline.sh` offline without Gemini key or installed research dependencies; confirm no modified tracked content, no commit/push. Inspect new manual read-only workflow; approve retirement of scheduled generation before eventual separate deployment.
10. Review content source/item register, duplicate and similarity reports and QA limits; independently spot-check facts and correctness; confirm no costs and no GitHub changes.

**Stop before V2.9.0 pending owner acceptance.**
