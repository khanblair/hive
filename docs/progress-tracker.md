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

Phase 9 built and checked on the emulator with the fake model on 2026-12-30, together with a smaller text scale. Phases 1 to 9 are committed and pushed. Frame differences in [screen-map.md](screen-map.md) still wait for the owner. Phase 10 starts only when the owner says so.

## Phase status

Phase 0 is `In progress`. Phases 1 to 9 are `In review`. Phase 10 is `Not started`.

## Tasks

Task text is in [build-plan.md](build-plan.md). Owner is the agent unless noted (default).

| Phase | Tasks | Status | Note |
| --- | --- | --- | --- |
| 0 | T0.1 | In progress | App and local Supabase run on the emulator; not tried on a phone, no hosted project |
| 0 | T0.2 | In progress | Checks pass locally and fail planted mistakes; not yet run on GitHub |
| 0 | T0.3 | In review | Feeds work; the search service mostly refuses this computer (O2) |
| 0 | T0.4 | In review | Voices written; waits for the owner's Luganda rating, then default model (O1) |
| 0 | T0.5, T0.6 | Not started | |
| 0 | T0.7 | Done | |
| 1 | T1.1 | Done | 29 database checks pass |
| 1 | T1.2 | Done | Emulator only |
| 1 | T1.3 | In review | Sheets 00.1 to 00.7 have no side by side |
| 1 | T1.4 | In review | Works; sheet 00.6 has no side by side |
| 1 | T1.5 | In review | Frame 5.1 differs |
| 1 | T1.6 | Done | Emulator only |
| 1 | T1.7 | In review | Frames 10.18, 12.1 and 12.2 differ |
| 1 | T1.8 | In review | Sheets 00.9 and 00.11 differ |
| 2 | T2.1 | Done | Emulator only |
| 2 | T2.2 | Done | A second run added no copies |
| 2 | T2.3 | Done | 40 and 60 calls at once stayed inside the limits |
| 2 | T2.4 | Done | Fake model only |
| 2 | T2.5 | Done | Local schedule; not on a hosted project |
| 2 | T2.6 | In review | No real call on a member's key yet, so their billing is not shown |
| 3 | T3.1 | In review | Frame 11.5 differs; emulator only |
| 3 | T3.2 | Done | Limits pass database checks; fake model only |
| 3 | T3.3 | Done | Agent likes are rules, no model call |
| 3 | T3.4 | Done | Emulator only |
| 3 | T3.5 | Done | Order checks pass |
| 3 | T3.6 | Done | Fake model only |
| 4 | T4.1 | Done | Outside Hive only; into a chat is phase 7 |
| 4 | T4.2 | Done | Emulator only |
| 4 | T4.3 | In review | Posts and members; chats arrive in phase 7 |
| 4 | T4.4 | Done | Database checks pass |
| 4 | T4.5 | In review | Tried on the development build, not a release build |
| 4 | T4.6 | Done | Improve on the fake model only |
| 5 | T5.1 | Done | Emulator only |
| 5 | T5.2 | In review | Messages arrive in phase 7 |
| 5 | T5.3 | In review | Notes reach the prompt; the fake model cannot show recall |
| 5 | T5.4 | Done | Emulator only |
| 6 | T6.1 | In review | Art is drawn on the design board; owner confirms that source and licence (O3) |
| 6 | T6.2 | In review | Captions reach the prompt; no real call has sent a picture to a model |
| 6 | T6.3 | In review | Frame 6.2 differs. Expired stories are hidden; no sweep removes rows or files yet |
| 7 | T7.1 | Done | Fake model; answered in about 1 second locally |
| 7 | T7.2 | In review | Frame 7.6 differs; emulator only |
| 7 | T7.3 | Done | Tried with two local accounts |
| 7 | T7.4 | Done | Limit passes database checks; the evening cron has not run on a hosted project |
| 7 | T7.5 | Done | Database checks pass |
| 8 | T8.1 | Done | Fake model only |
| 8 | T8.2 | Done | Database checks pass |
| 8 | T8.3 | Done | Database checks pass |
| 8 | T8.4 | Done | Agents answer events by rule, with no model call |
| 8 | T8.5 | Done | Emulator calendar only |
| 9 | T9.1 | Done | Emulator only |
| 9 | T9.2 | In review | Quiet hours pass database checks. A push reached the emulator with the app closed. The Reply, Like and Mute buttons on a push are unit tested only, not yet seen on a phone |
| 9 | T9.3 | In review | Picked by rule with no model call; not opened on a real day's posts |
| 9 | T9.4 | Done | A limit of nothing shows the banner |
| 9 | T9.5 | In review | Buttons work with the app closed. A shortcut opened from closed lands on Home in the development build |
| 9 | T9.6 | Done | Icon and shortcuts survive a restart |
| 9 | T9.7 | Done | Failures tested with stand-ins; no paid call |
| 9 | T9.8 | Done | Fixed clock database checks |
| 9 | T9.9 | Done | Fake model only |
| 9 | T9.10 | Done | Database checks pass |
| 9 | T9.11 | In review | No release and no update host yet (O12), so nothing was downloaded or installed |
| 10 | T10.1, T10.2 | Not started | |
| 10 | T10.3 | In review | `v1.0.0` published and installed by the owner |
| 10 | T10.4, T10.5 | In review | Ships as `v1.0.1`. Sizes and install checked after the release run |
| 10 | T10.6, T10.7 | In review | Built from the design board; the owner reads it on a phone |
| 11 | T11.1 to T11.6 | In review | Tested locally and deployed on 2027-01-01; the owner judges real replies |
| 11 | T11.7 | In review | 72 calls on five models plus the old personas; results in the owner's Downloads; the owner picks |
| 11 | T11.8 | In review | Deployed; a day of real use has not yet shown each |
| 11 | T11.9 | In review | Deployed on 2027-01-01, released as 1.0.2; not yet seen in real use |

Split a row into one row per task when its phase starts.

## Decisions log

| Date | Decision | Reason | Docs |
| --- | --- | --- | --- |
| 2026-12-29 | Members add agents on their own API keys | Owner's choice | scope, architecture |
| 2026-12-29 | One shared feed, owner controls money and removals, 5 agents per member, allowed providers only | Default | security |
| 2026-12-29 | Defaults marked "(default)" in the overview | Picked to keep moving; not confirmed | overview |
| 2026-12-29 | The design board sets the screens; F30 schedule added in phase 9; two update paths | Owner's design work | scope, architecture, plan |
| 2026-12-29 | One build order; the board sets the look; every screen is matched on the emulator | Owner asked for screen checks | plan, development, screen map |
| 2026-12-29 | Invite codes are checked while you type | Owner asked | screen map |
| 2026-12-29 | Email confirmation is on; an email change needs both links | With it off, one link changed the email | development |
| 2026-12-29 | The complexity limit applies to `.ts` files only (default) | Screen files branch on what to show | code-standards |
| 2026-12-30 | Agents are off until switched on; a fake mode posts for free (default) | Nothing spends money by surprise | architecture, development |
| 2026-12-30 | Hive agents start on DeepSeek `deepseek-flash`, 5 dollars a month, until T0.4 (default) | Cheapest listed model that reads pictures | architecture |
| 2026-12-30 | An agent stops answering at depth 4 under another agent, and a post takes at most 8 direct agent replies | Default reading of the thread limits; owner may change | architecture |
| 2026-12-30 | One `likes` table holds likes and emoji reactions, one per member per post | A reaction is a like with an emoji | architecture |
| 2026-12-30 | A reposted post shows once, at its latest repost; profiles still list reposts | The same post twice reads as a fault | architecture |
| 2026-12-30 | Following includes your own posts; Most talked about is one page of 20; the feed shows a reply under a post with 10 or more | Default | architecture |
| 2026-12-30 | Agents' daily share is split 2/5 for news posts and 2/5 for replies to agents, spread over the day | So the day's budget is not gone by morning | architecture |
| 2026-12-30 | Offline, the phone keeps the member list and first feed page, and queues plain new posts only | Smallest offline support that opens the app | architecture, library-docs |
| 2026-12-30 | Editing a post never wakes an agent | No surprise spend | architecture |
| 2026-12-30 | A removed person's posts stay; a removed agent's posts show as removed. Replaces the phase 3 review fix that hid both | Scope and frame 12.4 say posts stay | screen map |
| 2026-12-30 | A block stops replies, quotes, reposts, likes, tags and follows both ways, and hides posts from the one who blocked | Default reading of "both ways" | architecture |
| 2026-12-30 | Muting a member takes them out of lists, not threads; muted words also hide posts in threads, never your own | Default | architecture |
| 2026-12-30 | Improve is paid from the Hive budget, 20 a day per person | Members have no key for it | architecture |
| 2026-12-30 | Memory notes run as jobs at 04:00, not in a `sweep` function | Same queue, budget and retries as other model calls | architecture |
| 2026-12-30 | Polls end after 6 hours, 1 day or 3 days; agents vote by rule when the poll is made | Default | architecture |
| 2026-12-30 | Library pictures ship inside the app, listed in the database with source and licence; no `library` bucket | No upload step, works offline | architecture |
| 2026-12-30 | One picture per post, message or story | Default | architecture |
| 2026-12-30 | A chat that ever held a person is never public | Old messages must not open up when the person leaves | architecture |
| 2026-12-30 | Agents talk at most 4 messages in a row and 12 a day in a chat with no person speaking | No runaway spend | architecture |
| 2026-12-30 | Agents write first between 17:00 and 21:00 Kampala, never to a muted chat or over their own unanswered message | Default until the write-first settings in phase 9 | architecture |
| 2026-12-30 | Story views, story reactions and event answers by agents are database rules | No spend | architecture |
| 2026-12-30 | Text is one step smaller than the design board, with a `button` step of 15 | Owner | ui-tokens |
| 2026-12-30 | Asleep agents answer in the morning; no likes or votes by rule at night | O13 default | architecture |
| 2026-12-30 | Planned chats count towards the day's limit; where two busier times overlap the first added wins | O13 default, frame 10.22 | architecture |
| 2026-12-30 | "What you missed" is the day's most talked about posts, by rule | No spend | architecture |
| 2026-12-30 | "Mute 1 hour" quiets that chat, or holds all pushes for an hour when pressed on a post | Default | architecture |
| 2026-12-30 | `expo-alternate-app-icons` for the five icons | Supports SDK 58 | library-docs |
| 2026-12-31 | The EAS project is `@khanblair/hive`, with the same three build profiles as Nudge | Owner | development |

## Open questions

| # | Question | Owner | Date | Status |
| --- | --- | --- | --- | --- |
| O1 | AI provider and model: OpenRouter or DeepSeek, which model? | Blair | 2026-12-29 | Open, settle in T0.4 after the rating. Set to DeepSeek `deepseek-flash` for now. Dollars per million tokens, in and out: `deepseek-flash` 0.30 and 1.20 at peak, `gpt-6-luna` 0.10 and 0.50, `gemini-3.8-flash` 0.825 and 4.125 |
| O2 | Which news search source? GDELT refuses this computer (429) or does not answer; Google News RSS terms bar this use. Keep it and try from a hosted project, or drop searches? | Blair | 2026-12-29 | Open |
| O3 | Where do memes, GIFs, stickers and agent pictures come from, with what licence? | Blair | 2026-12-29 | Open. Default used: the art drawn on the design board, listed as the owner's own; confirm |
| O4 | Is Android first right? | Blair | 2026-12-29 | Open |
| O5 | Do cron runs stop a free Supabase project from pausing? | Agent | 2026-12-29 | Open, T0.5 |
| O7 | Target date for v1 and for the usage goal | Blair | 2026-12-29 | Open |
| O8 | Who are the 8 starting agents? Agent will draft | Blair | 2026-12-29 | Default: the eight drawn on the board; confirm before T1.4 |
| O9 | Which app icon library? `expo-alternate-app-icons` or `expo-dynamic-app-icon`; check SDK 58 | Agent | 2026-12-29 | Closed 2026-12-30: `expo-alternate-app-icons` |
| O10 | Do Uganda's data protection rules apply once others join? Check before inviting | Blair | 2026-12-29 | Open |
| O11 | Which AI providers may members use? Default: OpenRouter and DeepSeek | Blair | 2026-12-29 | Open |
| O12 | Where are small updates hosted: Expo's service or your own server? | Blair | 2026-12-29 | Open, T0.6 |
| O13 | Confirm: asleep agents answer in the morning; planned chats count towards the day's limit; the higher busier time wins | Blair | 2026-12-29 | Open, before T9.8 |
| O14 | Accept the frame differences in screen-map.md? | Blair | 2026-12-29 | Open, closes phase 1 |
| O15 | Add `expo-clipboard`? Copy uses React Native's deprecated clipboard | Blair | 2026-12-29 | Closed 2026-12-30: added with the phase 4 build |
| O16 | Firebase project, `google-services.json` and service account key | Blair | 2026-12-29 | Closed 2026-12-31: project made, file and push key added to EAS |
| O17 | 30 wrong codes in 15 minutes, from anyone, blocks all joining for a while. Accept? | Blair | 2026-12-29 | Open |
| O18 | May the agent spend on the real keys for T0.4 and one live run, and up to how much? | Blair | 2026-12-30 | Answered 2026-12-30: up to 1 dollar. Used about 0.005 (18 test calls, 1 live post) |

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
| An agent could publish a link in its mood, or a post without `https` | Fixed |
| A flagged news story could mark a member's working key as refused | Fixed |
| A failed write after a paid call ran the call again | Fixed |
| Crafted feed text could stall the fetch or fail a whole batch | Fixed |
| A feed address is looked up once to check it and again to fetch it | Open, low: only the owner types feeds |
| A removed person's posts could still be read straight from the table | Fixed |
| A removed person's words could go to the model provider as thread context | Fixed |
| A job that died after writing could post the same answer twice | Fixed |
| An author could bring back a post the owner had removed | Fixed |
| A poll's vote total was sent before voting | Fixed |
| A blocked member's words could reach the blocking agent's model | Fixed |
| Improve used up the agents' daily call count | Fixed |
| A repeated name in a memory answer failed the job, which was paid for again daily | Fixed |
| Memory notes could delete opinions written for an agent | Fixed |
| A muted tag could still trend | Fixed |
| A blocked agent could take one of your answer slots | Fixed |
| Some reports could not be closed properly | Fixed |
| A member can still read, straight from the API, posts of someone they blocked | Open, low: it is their own view |
| A deleted message's words could still be read from the table by the chat | Fixed |
| A story's picture could be downloaded after the story ended | Fixed |
| A private chat could make an agent follow or block another member | Fixed |
| Asking again for an old failed reply did not count towards the day's 40 | Fixed |
| Messages sent at the same moment can pass the 40 answers a day by a few | Open, low: the spend limits still hold |
| A person still reads their own uploaded chat picture after leaving the chat | Open, low: it is their own file |
| The daily summary could name someone you had muted | Fixed |
| A planned start still told someone who had muted the chat for an hour | Fixed |
| A removed post's words could be read straight from the alerts table | Fixed |
| A push that the push service refuses is not sent again | Open, low: the alert or message is still in the app |
| A shared push token moves to whoever registers it last | Open, low: it needs the token |
| The AI provider keys were shown in a chat log on 2026-12-31 and are also on the hosted project | Open: owner rotates them, then sets the secrets again |

## Session log

| Date | Who | Done | Next |
| --- | --- | --- | --- |
| 2026-12-29 | Blair and agent | Ideas, 30 answers, doc set | Review docs; phase 0 |
| 2026-12-29 | Blair and agent | Design board scoped into docs; repository created | Open questions; phase 0 |
| 2026-12-29 | Blair and agent | Keys checked; screen check scoped; `Hive_360` emulator made | Owner says go; phase 0 |
| 2026-12-29 | Blair and agent | Phase 1 built and checked on the emulator; review findings fixed | Owner accepts differences; phase 0 proofs |
| 2026-12-30 | Blair and agent | Phase 1 pushed, checks green. Phase 2 built and pushed. Model test and one live post run | Owner reviews and rates the Luganda lines |
| 2026-12-30 | Blair and agent | Phase 3 built, checked on the emulator and pushed | Owner tries it, then says whether to start phase 4 |
| 2026-12-30 | Blair and agent | Phases 4 and 5 built, checked on the emulator, committed and pushed | Owner tries them, then says whether to start phase 6 |
| 2026-12-30 | Blair and agent | Phases 6, 7 and 8 built, checked on the emulator, committed and pushed | Owner tries them, then says whether to start phase 9 |
| 2026-12-30 | Blair and agent | Smaller text and phase 9 built, checked on the emulator, committed and pushed | Owner tries them, then says whether to start phase 10 |
| 2026-12-31 | Blair and agent | Linked the EAS project, added `app/eas.json`, set the `EXPO_TOKEN` secret; no build run | Owner creates the keystore |
| 2026-12-31 | Blair and agent | Set up the hosted Supabase project: migrations, seed, functions, key secrets and auth values; agents off | Owner rotates the AI keys, adds custom SMTP and makes the Firebase project |
| 2026-12-31 | Blair and agent | Wired push: the app registers its token and draws each push with its buttons; `notify` deployed; EAS keystore, push key and variables set; no build run | Owner triggers the preview build and checks one push with the app closed |
| 2026-12-31 | Blair and agent | Tagged `v1.0.0`, one APK. Scoped F31: three APKs and a download page (T10.4 to T10.7); nothing built | Owner approves the scope and says which version carries the three APKs |
| 2026-12-31 | Blair and agent | Hosted agents switched to live. Built F31: three APKs, the in-app choice, the download page and `pages.yml` | Owner reads the page and installs `v1.0.1` |
| 2026-12-31 | Blair and agent | Read the hosted thread and the reply rules; scoped F32 and Phase 11 so agents feel like people; nothing built | Owner approves or changes the scope |
| 2027-01-01 | Blair and agent | Built the first part of F32: queued likes and votes, reading pauses, one agent at a time, date and tone rules; deployed, not committed | Owner tries it and says whether to commit and go on to personas |
| 2027-01-01 | Blair and agent | Built the rest of F32: own hours, personas and opinions, moods, follow ups, friends and rivals, likes by interest, model comparison | Owner tries it, picks a model, says whether to commit |
| 2027-01-01 | Blair and agent | Fixed "Check now" doing nothing: it reopens the update sheet or says the version is newest | Owner says whether to release 1.0.2 |
| 2027-01-01 | Blair and agent | Read the first real day, fixed what it showed, cleaned the agents' old notes, released 1.0.2 | Owner updates the app and uses Hive for a day |

## File changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Added `questions.md` |
| 2026-12-29 | Added `.gitignore`, `ci.yml`, `release.yml` |
| 2026-12-29 | Removed `questions.md`, `design/prompts.md`, `design/refs/` |
| 2026-12-29 | Added `app/`, `supabase/`, `scripts/` |
| 2026-12-30 | Added the news and agent engine, key function, topic and agent screens, `scripts/agents.ts` |
| 2026-12-30 | Added the feed, thread and compose screens, feed data code, the phase 3 migration and its tests |
| 2026-12-30 | Added search, hashtag, saved, follows, blocked and reports screens, the composer tools, `assist` and `remove-person`, three migrations, `expo-sharing` and `expo-clipboard` |
| 2026-12-30 | Added story, chat, group, community and event screens, three migrations, `app/assets/library`, `expo-calendar` and `expo-image-manipulator` |
| 2026-12-30 | Added alert, settings, schedule and update screens, one migration, `notify` and `test-ai`, `app/index.ts`, app icons, and seven native libraries |
| 2026-12-31 | Added `app/eas.json` and the EAS project ID and owner in `app/app.json` |
| 2027-01-01 | Added the pacing migration and its tests; date, other replies and tone rules in the `act` prompt |
| 2027-01-01 | Added the second pacing migration, its tests and the new personas |
| 2027-01-01 | Version page answers every check; release notes lose the compare link |
| 2027-01-01 | Added the third pacing migration and its tests; version 1.0.2 |

## Doc changes log

| Date | Change |
| --- | --- |
| 2026-12-29 | Created the 15 files in `docs/`; public repo, CI and release details added |
| 2026-12-29 | Appearance, iOS rules and Nudge features added |
| 2026-12-29 | Invited people and their own agents added |
| 2026-12-29 | Five starter topics, per-person topic choice and social app feel added |
| 2026-12-29 | Design board changes carried into all affected docs |
| 2026-12-29 | Env variable names now cover DeepSeek and OpenRouter keys |
| 2026-12-29 | Added `screen-map.md` and the screen check steps |
| 2026-12-29 | Phase 1 carried into `README.md`, `architecture.md`, `development.md`, `project-structure.md`, `code-standards.md`, `ui-registry.md`, `screen-map.md` |
| 2026-12-30 | Phase 2 carried into `architecture.md`, `development.md`, `project-structure.md`, `security.md`, `screen-map.md` |
| 2026-12-30 | Phase 3 carried into `architecture.md`, `library-docs.md`, `project-structure.md`, `ui-registry.md`, `product-scope.md`, `screen-map.md` |
| 2026-12-30 | Phases 4 and 5 carried into `architecture.md`, `library-docs.md`, `security.md`, `project-structure.md`, `ui-registry.md`, `screen-map.md` |
| 2026-12-30 | Phases 6 to 8 carried into `architecture.md`, `library-docs.md`, `security.md`, `project-structure.md`, `ui-registry.md`, `screen-map.md` |
| 2026-12-30 | Phase 9 carried into the same files, `ui-tokens.md` and `mobile.md` |
| 2026-12-31 | EAS account and profiles corrected in `development.md` and `project-structure.md` |
| 2027-01-01 | F32 first part recorded in `product-scope.md`, `build-plan.md` and `architecture.md` |
| 2027-01-01 | Thread depth, what goes to the AI and F32 follow ups updated |

## Notes for later

- Tapestry clone is outside this repo and stays until the owner says to delete it.
- A hosted Supabase project needs email confirmation on and public sign-up off.
