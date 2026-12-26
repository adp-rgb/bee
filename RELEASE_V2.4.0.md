# Bee Prep V2.4.0 — Competition Simulation & Buzzer Practice
22 December 2026 (JST) · local release candidate; awaiting owner acceptance.

## Run locally (no purchase or deployment)
1. Extract this ZIP; open Terminal in the extracted `bee-main` directory.
2. Run `python3 -m http.server 8000`.
3. Open http://localhost:8000 in your browser. The existing general bank uses HTTP fetch; do not use file://.
4. Choose **Competition arena** from the sidebar or overview. Select subject and division for a three-question drill; choose General bank for a 30-question round. Set room, timing, reading speed and audio.
5. Press **B** or click BUZZ, type the answer, and submit. Pause/resume is available; navigation away pauses active practice. Review completed questions at the end.

The new mode introduces no new packages, API calls, accounts, paid services or storage writes. Existing CDN styling and existing data/agent workflows remain as before. Do not run the AI generation workflow to use this release. This ZIP has not been committed, pushed or deployed.

## Scope and limitations
- All four divisions and both subjects have three source-tagged buzzer items per short drill. No other division is substituted. Full 30-question rounds draw unique normalized prompts from the ungraded general bank (Science 36 eligible; Geography 132 eligible at release). These are not age-calibrated or official round packets; not enough division material for full division-specific rounds. Each round is standalone, not a three-preliminary-plus-final tournament or qualification simulator.
- Select 3-second (in-person and online webpage), 5-second (online PDF) or an intentionally nonofficial 20-second typing accommodation. Answer and post-reading windows use the selected setting. Reading is four-word chunks. Local English audio follows chunks at a fixed pace and may be imperfectly synchronized; no remote voices are selected. Text fallback is always available.
- Simulated rivals are random fictional practice opponents, not actual or calibrated players. No real opponents, speech judging, human prompts or protests. The player gets one attempt per question. Match normalized key/explicit aliases; close paraphrases can be marked wrong. Use review to check such differences.
- A full round stops for the student when the net six-point threshold is reached (or questions run out). Short drills do not earn full-round bonuses. A fictional rival can also reach six and sit out. Room scores are practice scores, not tournament rankings.
- The new session report tracks completed questions only; answering practice is not written to existing mastery, general or division progress. Unanswered due to rivals/time are not counted as knowledge errors. Reloading discards arena session data. Existing topic mastery is unchanged.

## Owner acceptance (MacBook / iPhone)
- Check V2.4.0 header: overview, qualifying, original solo buzzer, study, topic explorer, revision, mastery, resources and settings.
- In each of eight division/subject combinations, verify three questions and that no other division is used.
- Run a general round for each subject, confirm 30 questions without duplicates.
- Verify B and touch buttons; after buzz, no more text is revealed; correct, wrong, timeout, next, early end and report.
- Try 3s and 5s timing, 20s practice, text mode and a local English voice if available.
- Confirm pause freezes the display/timer; switch to other workspace and return; manually resume. Verify no unexpected audio in other workspaces.
- Check portrait/landscape, narrow screen, keyboard focus, scoring/bonus, correct source links and existing progress retained.
- Return any failures before acceptance. Keep V2.3.0 for rollback.

Detailed automated QA: QA_V2.4.0.md and tests/test-results-v240.txt.
