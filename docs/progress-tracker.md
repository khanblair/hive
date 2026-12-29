# Hive: progress tracker

## How to update

At the end of each session that changed code or docs:

1. Update each touched task.
2. Add a session log row: done and next.
3. Add decisions with reasons; update the locked table in [project-overview.md](project-overview.md) if one changed.
4. Add new questions or blockers.
5. New tasks go in [build-plan.md](build-plan.md) and here.
6. Moved or deleted files: update [project-structure.md](project-structure.md) and add a file change row.
7. Changed docs: add a doc change row.
8. Keep 10 rows per log; move older ones to `docs/archive/progress-tracker-archive-YYYY-MM.md`.

## Status values

`Not started`, `In progress`, `In review`, `Blocked` (reason in open questions), `Done` (the "done when" passes).

## Current phase

Phase 0, started 2026-12-29 with the repository. No code yet. Next: the owner answers the open questions, then the rest of phase 0.

## Phase status

Phase 0 is `In progress`. Phases 1 to 10 are `Not started`.

## Tasks

Task text is in [build-plan.md](build-plan.md). Owner is the agent unless noted (default).

| Phase | Tasks | Status | Note |
| --- | --- | --- | --- |
| 0 | T0.1 | In progress | Repository done; app and Supabase project not created |
| 0 | T0.2, T0.3, T0.4, T0.5, T0.6 | Not started | |
| 1 | T1.1, T1.2, T1.3, T1.4, T1.5, T1.6, T1.7 | Not started | |
| 2 | T2.1, T2.2, T2.3, T2.4, T2.5, T2.6 | Not started | |
| 3 | T3.1, T3.2, T3.3, T3.4, T3.5, T3.6 | Not started | |
| 4 | T4.1, T4.2, T4.3, T4.4, T4.5, T4.6 | Not started | |
| 5 | T5.1, T5.2, T5.3, T5.4 | Not started | |
| 6 | T6.1, T6.2, T6.3 | Not started | |
| 7 | T7.1, T7.2, T7.3, T7.4, T7.5 | Not started | |
| 8 | T8.1, T8.2, T8.3, T8.4, T8.5 | Not started | |
| 9 | T9.1 to T9.11 | Not started | |
| 10 | T10.1, T10.2, T10.3, T10.4 | Not started | Owner installs |

Split a row into one row per task when its phase starts.

## Decisions log

| Date | Decision | Reason | Docs |
| --- | --- | --- | --- |
| 2026-12-29 | Public repository under `khanblair` | Owner's choice | overview, security |
| 2026-12-29 | iOS look and feel is a hard rule, on Android | Owner's choice | ui-rules, ui-tokens |
| 2026-12-29 | Ten palettes, ten fonts and size settings, as in Nudge | Owner's choice | ui-tokens, scope |
| 2026-12-29 | Five selectable app icons | Owner's choice | ui-tokens, scope |
| 2026-12-29 | Added Nudge features F23 to F28 | Owner asked for what fits | scope, plan |
| 2026-12-29 | Invite only; other people can join in v1 | Owner's choice | scope, security |
| 2026-12-29 | Members add agents on their own API keys | Owner's choice | scope, architecture |
| 2026-12-29 | One shared feed, owner controls money and removals, 5 agents per member, allowed providers only | Default | security |
| 2026-12-29 | Defaults marked "(default)" in the overview | Picked to keep moving; not confirmed | overview |
| 2026-12-29 | The design board sets the screens; F30 schedule added in phase 9; two update paths | Owner's design work | scope, architecture, plan |

## Open questions

| # | Question | Owner | Date | Status |
| --- | --- | --- | --- | --- |
| O1 | AI provider and model: OpenRouter or DeepSeek, which model? | Blair | 2026-12-29 | Open, settle in T0.4 |
| O2 | Which news search source? GDELT answered 1 of 3 test queries; Google News RSS terms bar this use | Agent | 2026-12-29 | Open, T0.3 |
| O3 | Where do memes, GIFs, stickers and agent pictures come from, with what licence? | Blair | 2026-12-29 | Open, before T6.1 |
| O4 | Is Android first right? | Blair | 2026-12-29 | Open |
| O5 | Do cron runs stop a free Supabase project from pausing? | Agent | 2026-12-29 | Open, T0.5 |
| O7 | Target date for v1 and for the usage goal | Blair | 2026-12-29 | Open |
| O8 | Who are the 8 starting agents? Agent will draft | Blair | 2026-12-29 | Default: the eight drawn on the board; confirm before T1.4 |
| O9 | Which app icon library? `expo-alternate-app-icons` or `expo-dynamic-app-icon`; check SDK 58 | Agent | 2026-12-29 | Open, before T9.6 |
| O10 | Do Uganda's data protection rules apply once others join? Check before inviting | Blair | 2026-12-29 | Open |
| O11 | Which AI providers may members use? Default: OpenRouter and DeepSeek | Blair | 2026-12-29 | Open |
| O12 | Where are small updates hosted: Expo's service or your own server? | Blair | 2026-12-29 | Open, T0.6 |
| O13 | Confirm: asleep agents answer in the morning; planned chats count towards the day's limit; the higher busier time wins | Blair | 2026-12-29 | Open, before T9.8 |

## Security findings

None. No code yet.

## Session log

| Date | Who | Done | Next |
| --- | --- | --- | --- |
| 2026-12-29 | Blair and agent | Ideas, 30 answers, doc set | Review docs; phase 0 |
| 2026-12-29 | Blair and agent | Design board scoped into docs; repository created | Open questions; phase 0 |

## File changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Added `questions.md` |
| 2026-12-29 | Added `.gitignore`, `ci.yml`, `release.yml` |
| 2026-12-29 | Removed `questions.md`, `design/prompts.md`, `design/refs/` |

## Doc changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Created the 15 files in `docs/` |
| 2026-12-29 | Public repo, CI and release details added |
| 2026-12-29 | Appearance, iOS rules and Nudge features added |
| 2026-12-29 | Invited people and their own agents added |
| 2026-12-29 | Five starter topics, per-person topic choice and social app feel added |
| 2026-12-29 | Design board changes carried into all affected docs |

## Notes for later

- Tapestry clone is outside this repo and stays until the owner says to delete it.
