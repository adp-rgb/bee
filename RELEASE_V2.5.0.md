# Bee Prep V2.5.0 — Intelligent Revision & Spaced Repetition
22 December 2026 (JST) · release candidate for owner acceptance.

## Local run (no purchase or deployment)
1. Extract the ZIP to a new directory. Keep the accepted V2.4.0 package as rollback.
2. Open Terminal in the extracted **bee-main** directory, and run `python3 -m http.server 8000`.
3. Open http://localhost:8000. General questions are fetched from quizzes.json, so use HTTP rather than file://.
4. Select **Daily revision** from the sidebar or overview. Choose Science/Geography, General bank or a division, daily target 5/10/20, and study focus.
5. Click **Start next set**. The existing Study Hub multiple-choice or division qualifying/solo-buzzer session opens. Complete it and return to Daily revision for an updated plan.

## What is new
- Personalized due-first daily study plan: immediate misses, earlier missed-hash suggestions, scheduled due reviews, then unseen questions. Mode filters: daily, due only, missed only. One-format sets of at most ten questions; continue with another set as needed. No future review is forced into the queue.
- Target 5, 10 or 20 distinct questions on the local device day for the selected subject and bank; target preference persists locally. Repeated outcomes for one question cannot inflate the daily count. Due reviews remain available after the target is reached.
- 1 / 3 / 7 / 14 / 30 day interval ladder (fixed elapsed 24h days). Correct on or after a due date advances the stage. Early correct leaves the due date intact. Wrong or skipped makes the card due immediately; subsequent correct restarts at one day. Final stage repeats 30 days.
- Seven-day review calendar, due/overdue/scheduled, missed and new counts, coverage and topic retention metrics. Spaced recall = correct due attempts divided by all due attempts after a previous correct answer; self-rated flashcards also count. Not a validated learning prediction.
- General-bank and division question IDs remain separate. 150 IDs per subject in general bank; six per division/subject (three qualifying, three solo buzzer). Division practice is restricted to the chosen subject and division; one format at a time. Duplicate existing general prompts are deduplicated within each set using the original question hash; original IDs are not deleted.
- The scheduler uses a new localStorage record `bee-revision-v1` and target preference `bee-revision-target-v1`. No account, network or paid service is added. It stores IDs, result, timestamps, interval stage and counters only; no names, free-text answers or student identifiers.

## Upgrade and limits
Old `bee-progress`, `bee-adaptive-v1`, and `bee-division-practice-v1` records are kept; the Daily revision page reads earlier history without changing it. When an item has its first new completed outcome, its schedule is seeded from the bounded earlier mastery history where available; only observed timestamps are reused. If no mastery history exists, a legacy division snapshot can provide the prior result and known due date (not a fabricated timestamp or attempt count). An undated snapshot gets a current review recommendation, not an overdue claim. Earlier general missed hashes suggest a review, without inventing past attempts. Earlier forgotten history outside the bounded mastery records cannot be recovered.

Existing division review and topic mastery retain their original calculations and may display different values from Daily revision (the new scheduler gates interval advancement by spacing). The Competition Arena stays session-only, as accepted in V2.4.0; arena outcomes do not create revision records. Existing General reset now resets the new general scheduler entries too, but preserves division progress. On damaged, unsupported or denied storage, the scheduler warns and keeps changes in session without overwriting unknown saved data. No cross-device sync; ordinary sequential local updates are supported, simultaneous writes in separate tabs are not transactionally guaranteed. Calendar refreshes on entry, focus, selection, storage change or Refresh plan; device clock/time zone affects dates.

No question content, IAC scoring rules, workflows or dependency lists changed. No new licence or infrastructure cost, no GitHub commit or deployment.

## Owner acceptance
Check on the MacBook and smartphone:
1. Version V2.5.0 and ten previous V2.4.0 acceptance features, including arena, mastery, original revision, resource links and existing settings.
2. Daily revision opens from overview and sidebar; responsive view has readable controls and cards.
3. General bank: Science and Geography; start set, answer wrong, return, choose Missed answers only, retry correctly.
4. Confirm due-now drops after correct and upcoming calendar shows scheduled review; repeat correct early without postponing due date.
5. Select each of four divisions and both subjects; only six matching questions, in single-format qualifying or solo-buzzer sets. Wrong/skipped items become due.
6. Set daily target to 5, reload and verify preference and schedule survive on the same browser origin.
7. Previously stored V2.4.0 results remain; earlier missed suggestions appear without changing old data upon viewing.
8. Check date rollover, retention metrics with a due review after 24 hours (or optional automated tests), and General reset retains division data.
9. Competition Arena still works and its outcomes remain session-only.
10. Inspect QA_V2.5.0.md and report any issue before acceptance. Desktop/mobile browser verification is pending because the headless executable was not installed in the development environment.

Do not run AI agent or deploy in order to test this release.
