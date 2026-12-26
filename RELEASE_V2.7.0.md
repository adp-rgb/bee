# BeeProject V2.7.0 — Intelligent Study Planner, Competition Preparation & Mobile-Friendly Navigation

Release candidate for owner acceptance. Based on the accepted V2.6.0 ZIP (10/10 owner checks). Zero additional expenditure; no GitHub commits, pushes, deployment, new external services, dependencies or accounts.

## Run locally
Extract the ZIP into a new folder and retain the V2.6.0 archive separately. From the extracted `bee-main` directory:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000 in your browser. The same device/browser profile and origin (host, scheme, port) retain accepted localStorage data. Stop the old local server before starting the new one; a new origin has separate data. Download a V2.6.0 Reports backup before upgrading if possible. Use a separate test browser profile for acceptance and destructive/reset/restore tests.

## Study planner
Open **Study planner** in the workspace menu or overview. Choose the general bank or one of the four divisions, Science, Geography or both, and 10/20/30/45/60 minutes per day. Enter a competition date yourself (optional). The countdown uses local calendar dates; the app never supplies an unverified official date. Clear the date using Clear date. A past date pauses scheduling until changed or cleared. Competition day itself is included, subsequent days are not scheduled.

- Today: estimates two minutes per distinct question; this is not measured time or a timer. Completed distinct questions in the selected bank/subjects count toward today's goal from saved revision/mastery evidence. Older records lacking a date do not create invented completion. Same-subject identical general prompts count once. No forced early review of scheduled items; if due later today, Refresh plan when it becomes due.
- The planner balances both subjects when possible, first targeting missed or due items and then unused questions with weak/review-suggested topics prioritized within each subject. If a subject runs out, the other can use the remaining capacity. Start next set launches up to 10 precise questions in the existing engine, one subject and format at a time. General-bank sets use multiple choice; division sets use qualifying or solo buzzer as applicable. Return to Study planner after practice for automatic recalculation, or refresh manually. The planner's distinct-question budget is a planning limit, not a block on studying; Daily revision remains available for repeat misses or extra due practice.
- Seven-day rolling estimate: today's remaining work plus six subsequent local days. Schedules currently known due dates and unused prompts once, not hypothetical future correct answers or new spaced-review dates. Current results will change the next estimate; dates beyond the configured competition have no plan. The forecast is not an immutable commitment, calendar notification or guarantee of completion.
- Milestones: half of available distinct prompts covered, outstanding due work cleared, observed buzzer/tossup exposure, and today's goal. These are configurable-scope practice indicators, not official IAC criteria or predictors. The general bank is not division-rated; limited evidence for small division banks is not high-confidence readiness.
- Print weekly plan uses the browser's print dialog and a light report-only stylesheet. Choose Save as PDF or a printer.

## Mobile-friendly menu
The original desktop sidebar keeps its navigation and single active workspace, plus the new planner link. At widths of 900px or less, including phones/tablets, a sticky compact hamburger disclosure displays the active workspace. Tap it to open the scrollable list, choose a workspace to close it, or close via outside tap or Escape (keyboard focus returns to the toggle). All links share the existing navigation tree; no duplicate desktop menu. At narrow widths the list, planner fields and weekly cards use one-column layouts, and tables remain locally scrollable. Returning to desktop resets the disclosure state. No new icon/font requests.

## Local data and backups
New settings key: `bee-planner-v1`, versioned schema. Changing preferences is the only planner persistence action; viewing or generating a plan does not write practice outcomes. Existing scoring, question IDs, scheduler, mastery, report history and Arena storage rules remain unchanged. Corrupt/newer planner preferences are retained and a warning indicates session-only settings.
Reports now exports backup envelope version 2 with eight explicit storage keys, including planner preferences. Imports accept both version 1 (V2.6.0, seven keys, retains current planner preferences) and version 2 (eight keys, also replaces/clears preferences). No merge. No third-party upload or cloud database. The new version-2 format will not import into V2.6.0; retain your earlier backup if downgrading. Existing validation, rollback verification, explicit confirmation and reload remain. Keep files private and close other BeeProject tabs before restoring. General reset continues to remove main-bank progress only; preferences are retained.

## Ten owner acceptance checks
1. Confirm V2.7.0 label, desktop sidebar, existing practice/resource links and all previously accepted functions.
2. Open Study planner: select Science/Geography/both, general bank or each of four divisions, and study duration; confirm no out-of-scope question IDs or inflated daily budget.
3. Enter a future competition date, today, and past date. Confirm countdown, appropriate phase and schedule limit; clear date to resume.
4. Start the suggested set, answer one question, return to Study planner and verify updated distinct progress, future review and balanced remaining schedule. For division practice verify exact format and division; don't duplicate Arena outcome.
5. With earlier saved mastery/revision evidence, check missed/due and weak-topic priority, daily goal and rolling plan. Check the earlier Reports workspace remains accurate.
6. Print weekly plan to PDF or paper; inspect print preview (heading, date, scope, study duration, seven days, readable topics/milestones, no menu or controls). Verify previous student report printing remains intact.
7. On smartphone (e.g. 390px and 320px) open/close hamburger, visit all 12 workspaces and check active highlighting, automatic closure, no horizontal page scrolling, native controls and touch targets.
8. On tablet and desktop, resize between layouts; check Escape/outside closure, focus, desktop menu remains visible, scroll inside opened menu, and no content loss. Use actual device browsers.
9. Reload to confirm preferences and saved practice persist. Export a V2.7 backup, change synthetic settings/progress and restore. Import an older V2.6 backup and ensure current planner settings remain. Invalid file must not overwrite data.
10. Repeat essential study, division practice, competition, mastery, daily revision, reports, backup/reset and official-source regression flows. Confirm no new payment, API, deployment or data dependency.

## Verification status
142 named automated tests passed (127 JS, 15 Python), including 37 new checks. Responsive DOM and static contract tests passed, but actual rendered browser, mobile physical-device and print preview checks are pending: local Chromium's binary was missing; remote browser could not connect to the local development server. Included smoke tests are ready for an already-installed Playwright/Chromium environment. See QA_V2.7.0.md and tests/test-results-v270.txt. Stop before V2.8.0 pending owner acceptance.
