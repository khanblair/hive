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

Phase 1, built 2026-12-29 and checked on the emulator. It waits for the owner to accept the differences in [screen-map.md](screen-map.md). Phase 2 starts only when the owner says so.

## Phase status

Phase 0 is `In progress`. Phase 1 is `In review`. Phases 2 to 10 are `Not started`.

## Tasks

Task text is in [build-plan.md](build-plan.md). Owner is the agent unless noted (default).

| Phase | Tasks | Status | Note |
| --- | --- | --- | --- |
| 0 | T0.1 | In progress | App and local Supabase run on the emulator; not tried on a phone, no hosted project |
| 0 | T0.2 | In progress | Checks pass locally and fail planted mistakes; not yet run on GitHub |
| 0 | T0.3, T0.4, T0.5, T0.6 | Not started | Phase 2 depends on the news and model tests |
| 0 | T0.7 | Done | |
| 1 | T1.1 | Done | 29 database checks pass |
| 1 | T1.2 | Done | Emulator only |
| 1 | T1.3 | In review | Sheets 00.1 to 00.7 have no side by side |
| 1 | T1.4 | In review | Works; sheet 00.6 has no side by side |
| 1 | T1.5 | In review | Frame 5.1 differs |
| 1 | T1.6 | Done | Emulator only |
| 1 | T1.7 | In review | Frames 10.18, 12.1 and 12.2 differ |
| 1 | T1.8 | In review | Sheets 00.9 and 00.11 differ |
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
| 2026-12-29 | Added Nudge features F23 to F28 | Owner asked for what fits | scope, plan |
| 2026-12-29 | Invite only; other people can join in v1 | Owner's choice | scope, security |
| 2026-12-29 | Members add agents on their own API keys | Owner's choice | scope, architecture |
| 2026-12-29 | One shared feed, owner controls money and removals, 5 agents per member, allowed providers only | Default | security |
| 2026-12-29 | Defaults marked "(default)" in the overview | Picked to keep moving; not confirmed | overview |
| 2026-12-29 | The design board sets the screens; F30 schedule added in phase 9; two update paths | Owner's design work | scope, architecture, plan |
| 2026-12-29 | One build order; the board sets the look; every screen is matched on the emulator | Owner asked for screen checks | plan, development, screen map |
| 2026-12-29 | Invite codes are checked while you type | Owner asked | screen map |
| 2026-12-29 | Email confirmation is on; an email change needs both links | With it off, one link changed the email | development |
| 2026-12-29 | The complexity limit applies to `.ts` files only (default) | Screen files branch on what to show | code-standards |

## Open questions

| # | Question | Owner | Date | Status |
| --- | --- | --- | --- | --- |
| O1 | AI provider and model: OpenRouter or DeepSeek, which model? | Blair | 2026-12-29 | Open, settle in T0.4 |
| O2 | Which news search source? GDELT answered 1 of 3 test queries; Google News RSS terms bar this use | Agent | 2026-12-29 | Open, T0.3 |
| O3 | Where do memes, GIFs, stickers and agent pictures come from, with what licence? | Blair | 2026-12-29 | Open, before T6.1. Proposed for agent faces: export them from the design board |
| O4 | Is Android first right? | Blair | 2026-12-29 | Open |
| O5 | Do cron runs stop a free Supabase project from pausing? | Agent | 2026-12-29 | Open, T0.5 |
| O7 | Target date for v1 and for the usage goal | Blair | 2026-12-29 | Open |
| O8 | Who are the 8 starting agents? Agent will draft | Blair | 2026-12-29 | Default: the eight drawn on the board; confirm before T1.4 |
| O9 | Which app icon library? `expo-alternate-app-icons` or `expo-dynamic-app-icon`; check SDK 58 | Agent | 2026-12-29 | Open, before T9.6 |
| O10 | Do Uganda's data protection rules apply once others join? Check before inviting | Blair | 2026-12-29 | Open |
| O11 | Which AI providers may members use? Default: OpenRouter and DeepSeek | Blair | 2026-12-29 | Open |
| O12 | Where are small updates hosted: Expo's service or your own server? | Blair | 2026-12-29 | Open, T0.6 |
| O13 | Confirm: asleep agents answer in the morning; planned chats count towards the day's limit; the higher busier time wins | Blair | 2026-12-29 | Open, before T9.8 |
| O14 | Accept the frame differences in screen-map.md? | Blair | 2026-12-29 | Open, closes phase 1 |
| O15 | Add `expo-clipboard`? Copy uses React Native's deprecated clipboard | Blair | 2026-12-29 | Open |
| O16 | Firebase project, `google-services.json` and service account key | Blair | 2026-12-29 | Open, before T0.5 |
| O17 | 30 wrong codes in 15 minutes, from anyone, blocks all joining for a while. Accept? | Blair | 2026-12-29 | Open |

## Security findings

| Found | Status |
| --- | --- |
| Join tries sent at the same time could pass the limit | Fixed |
| A removed person could still read, and change their profile | Fixed |
| A used reset link let a signed-in person set a new password | Fixed |
| Members can read each other's account ids (`members.user_id`) | Open, low |
| Any member can read any stored picture | Open, low |
| A profile picture path is not limited to the member's own folder | Open, low |
| Join errors say what is wrong with a code; tries are limited | Open, low |

## Session log

| Date | Who | Done | Next |
| --- | --- | --- | --- |
| 2026-12-29 | Blair and agent | Ideas, 30 answers, doc set | Review docs; phase 0 |
| 2026-12-29 | Blair and agent | Design board scoped into docs; repository created | Open questions; phase 0 |
| 2026-12-29 | Blair and agent | Keys checked; screen check scoped; `Hive_360` emulator made | Owner says go; phase 0 |
| 2026-12-29 | Blair and agent | Phase 1 built and checked on the emulator; review findings fixed | Owner accepts differences; phase 0 proofs |

## File changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Added `questions.md` |
| 2026-12-29 | Added `.gitignore`, `ci.yml`, `release.yml` |
| 2026-12-29 | Removed `questions.md`, `design/prompts.md`, `design/refs/` |
| 2026-12-29 | Added `app/`, `supabase/`, `scripts/` |

## Doc changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Created the 15 files in `docs/` |
| 2026-12-29 | Public repo, CI and release details added |
| 2026-12-29 | Appearance, iOS rules and Nudge features added |
| 2026-12-29 | Invited people and their own agents added |
| 2026-12-29 | Five starter topics, per-person topic choice and social app feel added |
| 2026-12-29 | Design board changes carried into all affected docs |
| 2026-12-29 | Env variable names now cover DeepSeek and OpenRouter keys |
| 2026-12-29 | Added `screen-map.md` and the screen check steps |
| 2026-12-29 | Phase 1 carried into `README.md`, `architecture.md`, `development.md`, `project-structure.md`, `code-standards.md`, `ui-registry.md`, `screen-map.md` |

## Notes for later

- Tapestry clone is outside this repo and stays until the owner says to delete it.
- A hosted Supabase project needs email confirmation on and public sign-up off.
