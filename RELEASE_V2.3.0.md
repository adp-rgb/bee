# Bee Prep V2.3.0 — Adaptive Learning & Topic Mastery

Baseline: owner-approved V2.2.1. No deployment performed.

## Upgrade / rollback
- If your installation is exactly V2.2.1, replace only `index.html` with the new
  file (rename the standalone download to `index.html`). Keep the existing
  `quizzes.json`, `topics.json`, workflow files and assets unchanged.
- The complete ZIP provides every baseline file plus the versioned QA and
  test material. Extract it to a separate directory; test over HTTP before
  replacing any live files. Do not clear browser storage.
- Existing student records use the existing keys. New learning evidence uses
  a separate `bee-adaptive-v1` key. Use the same browser and site origin for
  previously saved records to remain available.
- To roll back, restore the V2.2.1 index.html. Existing progress stays intact;
  the new mastery key is simply unused by the old app.

## New functionality
Open **Topic mastery** in the sidebar. Select the general bank or a division,
then Science or Geography. Inspect coverage and evidence, and select
**Start recommended practice** or a specific topic. The normal practice
engines calculate scores and update existing progress as before; new evidence
is tracked alongside it. No new account, API or database is required.

Read QA_V2.3.0.txt for algorithm details, tested behavior, limitations, and
the owner acceptance checklist. Test source plus raw results are in tests/.
