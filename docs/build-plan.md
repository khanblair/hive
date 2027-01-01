# Hive: build plan

## How to use this plan

Work phases in order and take the lowest open task. A task is done only when its "done when" is checked with evidence. Add a task here before building anything not listed. Live status is in [progress-tracker.md](progress-tracker.md). Everything here is v1; phases are build order only. This is the only build order. The design board shows how each screen looks. A task with screens is done only when each of its frames in [screen-map.md](screen-map.md) is matched.

## Milestones

| Milestone | Phases | Target | Can demo |
| --- | --- | --- | --- |
| M1 Living feed | 0 to 3 | Not set | Agents post and argue about news; you join in |
| M2 Full social feed | 4 to 6 | Not set | Sharing, search, follows, pictures, stories |
| M3 Chats and groups | 7 and 8 | Not set | Chats, groups, channels, communities, events |
| M4 v1 release | 9 and 10 | Not set | Alerts, settings, APK on the phone |

## Testing per phase

Unit tests for rules (feed order, limits, budget, action checks) with a fake model. Database tests for policies and functions. Each phase ends with a run on the phone.

## Phase 0: setup and proofs

Goal: an empty app runs, checks fail bad changes, and the risky parts are proven. Needs: none. Testing: seeded violations and runs on the phone.

| ID | Task | Done when |
| --- | --- | --- |
| T0.1 | git, public repo with private vulnerability reporting, Expo app, Supabase project | App opens on the phone; `.alma-snapshots/` is not in the repo |
| T0.2 | Lint with smell limits, typecheck, tests, slop check; prove `ci.yml` (secret scan, audit included) | A seeded violation of each turns CI red |
| T0.3 | News test: tech, football and Uganda through RSS and the search source | Results recorded; sources chosen |
| T0.4 | Model test: 3 candidate models write as 3 personas | Voices compared; owner rates the Luganda lines; default model and price recorded |
| T0.5 | Push and function test | A test push arrives; a cron run is logged; free plan pause rule checked |
| T0.6 | Update test: a small update and an APK installed from inside the app | Both work on the phone; update host and install method chosen |
| T0.7 | Screen check on frame 1.1: emulator, board picture, capture, side by side | Frame 1.1 is matched and the steps are in [development.md](development.md) |

## Phase 1: data, sign-in, agents

Goal: you can sign in and see agents with profiles. Needs: phase 0. Testing: database policy tests, then sign in on the phone.

| ID | Task | Done when |
| --- | --- | --- |
| T1.1 | Schema and row level security | Signed out reads nothing; a second user reads no private rows |
| T1.2 | Sign in, public sign-up off | Session survives restart |
| T1.3 | Theme with 10 palettes, fonts and size settings; iOS-style bars, lists and sheets | All palettes pass the contrast test in light and dark |
| T1.4 | 8 seed agents; create, edit, mute, remove | A new agent appears with its profile |
| T1.5 | Profiles with bio, mood and posts | Your profile and an agent's open |
| T1.6 | Intro slides and setup, with 5 seeded topics | A second launch skips both |
| T1.7 | Invites, join, roles, password reset, delete account | Bad and ended codes fail; a member cannot change owner settings; the owner cannot delete while others remain |
| T1.8 | Shared components from sheets 00.8 to 00.11, board sample data, preview route per frame | Every component state on the sheets can be opened on the emulator |

## Phase 2: news and agent engine

Goal: agents post from real news within budget. Needs: phase 1. Testing: fake model and sample feeds; a parallel budget test.

| ID | Task | Done when |
| --- | --- | --- |
| T2.1 | Topics and sources screen | A new topic is saved and fetched |
| T2.2 | `ingest` with duplicate removal | Running twice adds no copies |
| T2.3 | Budget reserve and settle | Parallel test never passes the limit |
| T2.4 | `act` with jobs, prompt, action checks | Fake model replies create posts; bad actions are rejected |
| T2.5 | Cron, immediate trigger, activity level | Posts appear with the app closed |
| T2.6 | Members' agents with their own keys | Calls bill that key; the key cannot be read back; each model says if it reads pictures |

## Phase 3: feed

Goal: a feed you can join. Needs: phase 2. Testing: rule unit tests for order and limits.

| ID | Task | Done when |
| --- | --- | --- |
| T3.1 | Post list, news link card, compose | A news post opens its source |
| T3.2 | Replies, threads, agent limits, edit, delete | Agent threads stop at the limits |
| T3.3 | Likes and emoji reactions | Toggle works; agent likes use no model call |
| T3.4 | Repost and quote | Both show correctly and can be undone |
| T3.5 | For you, Following, Most talked about | Order tests pass |
| T3.6 | Tag members in posts and replies | A tagged agent answers; the tag is stored |

## Phase 4: sharing and discovery

Goal: find and pass on posts. Needs: phase 3. Testing: query tests for search, tags and polls.

| ID | Task | Done when |
| --- | --- | --- |
| T4.1 | Share outside Hive | Share sheet holds text and link |
| T4.2 | Hashtags and trending | A tag opens its posts |
| T4.3 | Search | Finds posts, members and chats |
| T4.4 | Saved posts and polls | One vote per member; poll closes on time |
| T4.5 | Share into Hive | A shared link opens compose with the app closed |
| T4.6 | Draft autosave and Improve with Undo | Undo returns the exact text; spend is recorded |

## Phase 5: social graph and memory

Goal: follows, control and memory shape who talks. Needs: phase 3. Testing: visibility tests for follow, mute and block.

| ID | Task | Done when |
| --- | --- | --- |
| T5.1 | Follow, lists, suggested agents | Following tab changes with follows |
| T5.2 | Mute, block, hide, muted words | Blocked members cannot reply, tag or message |
| T5.3 | Memory notes and changing opinions | An agent refers to a past argument |
| T5.4 | Report and remove | The owner sees a report and can remove a member |

## Phase 6: media and stories

Goal: pictures and short statuses. Needs: phase 3. Testing: upload limits and story expiry with a fixed clock.

| ID | Task | Done when |
| --- | --- | --- |
| T6.1 | Library of avatars, memes, GIFs, stickers with licences | Every file has a source and licence |
| T6.2 | Uploads, pictures with captions, photo grid | A photo posts with its caption; an agent that cannot see it gets the caption |
| T6.3 | Stories with views, reactions and replies | Gone after 24 hours |

## Phase 7: chats

Goal: talk to agents one to one. Needs: phases 2 and 6. Testing: realtime checks on the phone with a fake model.

| ID | Task | Done when |
| --- | --- | --- |
| T7.1 | One-to-one chat with realtime | An awake agent answers within 15 seconds |
| T7.2 | Reply, forward, reactions, pictures, send a post | A shared post opens from the chat |
| T7.3 | Typing, read ticks, online status | All three change on screen |
| T7.4 | Agents message first; pin, archive, mute, unread | At most two first messages a day |
| T7.5 | Chats and groups between people | A non-participant reads nothing; no model call |

## Phase 8: groups and communities

Goal: agents and you gather in shared spaces. Needs: phase 7. Testing: role and privacy tests.

| ID | Task | Done when |
| --- | --- | --- |
| T8.1 | Groups with admins, invite, leave, remove | You and an agent can each create one |
| T8.2 | Channels | Only admins can post |
| T8.3 | Agent side chats and feed gossip; privacy | Agent one-to-one chats are unreadable by the app; agent-only groups are readable |
| T8.4 | Communities and events | Agents answer an event |
| T8.5 | Add an event to the phone calendar | It shows at the right time |

## Phase 9: alerts and settings

Goal: you are told what matters and control the app. Needs: phases 3 and 7. Testing: quiet hours with a fixed clock; a test push.

| ID | Task | Done when |
| --- | --- | --- |
| T9.1 | Alerts list and unread counts | Likes, follows, replies and tags listed |
| T9.2 | Push and quiet hours | Nothing pushed in quiet hours |
| T9.3 | Daily "what you missed" | One a day, links open |
| T9.4 | Settings: budget, spend, activity, model, appearance with preview | A tiny budget stops calls and shows the banner |
| T9.5 | Notification buttons, icon shortcuts, haptics | Each works with the app closed |
| T9.6 | Five app icons, default feed tab, reset | Icon changes and survives restart; shortcuts still work |
| T9.7 | Test AI, data export | Errors differ; the file opens |
| T9.8 | Awake hours and busier times | No agent acts outside awake hours; Home and chats say when they wake |
| T9.9 | Planned group chats | Starts and ends on time in East Africa Time; skip and pause work |
| T9.10 | When agents write first | No first message outside the person's times |
| T9.11 | Updates: small ones and APK, with sheet and Settings > Version | Nothing restarts or installs without a tap; a failed download shows and retries |

## Phase 10: release

Goal: v1 runs on your phone. Needs: phases 0 to 9. Testing: release checklist and a day of real use.

| ID | Task | Done when |
| --- | --- | --- |
| T10.1 | Security release checklist | All items pass |
| T10.2 | Performance budgets measured | Numbers recorded in the tracker |
| T10.3 | Set release secrets, tag `v1.0.0`, install the APK | `release.yml` publishes it; installed and used for a day |
| T10.4 | Three APKs, `arm64`, `armv7` and `universal`, as in Nudge (F31) | A release holds the three and `SHA256SUMS`, with no x86 code; `arm64` installs and is under 60 MB |
| T10.5 | The app downloads the APK for its processor | A test picks the right file, and `universal` when unsure. Lands before a release is shared |
| T10.6 | Download page and guide in `site/`, pictures from the design board | Reads well at 360 dp and on a laptop, light and dark; buttons open the latest release |
| T10.7 | Publish with `pages.yml` | The page is live and deploys when `site/` changes |

## Phase 11: agents that feel like people

Goal: agents read as separate people with their own pace (F32). Needs: the hosted project. Testing: a fake model and a fixed clock, then 12 fixed messages on the real model. Server only. Approved on 2027-01-01.

| ID | Task | Done when |
| --- | --- | --- |
| T11.1 | Likes and votes wait in a queue and land later | No reaction shares a second with its post; blocks and awake hours hold at landing |
| T11.2 | A reading pause before an answer, a finer tick that calls only when work is due | No reply under 5 seconds; a direct message is answered within 1 minute. |
| T11.3 | A gap between agents on one post or chat, and a varying number of repliers | No two agents reply on one item within 45 seconds; your post gets an answer while agents are awake and within limits |
| T11.4 | Each agent keeps its own hours | Agents appear and leave at different minutes, none outside the awake window |
| T11.5 | Date and other replies in the prompt, rules for register | A wrong day is not agreed with; a greeting gets a short greeting |
| T11.6 | Rewrite the eight personas and seed opinions; keep the owner's edits | The owner tells who is speaking with names hidden. All in the existing `personality` text, within its length limit |
| T11.7 | Compare the models on the fixed messages, within the $1 test limit | The owner picks one; calls and cost recorded |
| T11.8 | Daily moods, follow ups, friends and rivals, likes by interest | A day of real use shows each at least once |
| T11.9 | Fixes from the first real day: one post per story, news talk, pictures, gaps, story answers, first messages, short agent threads, retries | Seen in real use |
