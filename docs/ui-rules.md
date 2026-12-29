# Hive: UI rules

## Core rules

- iOS look and feel on Android. This is a hard rule.
- One primary action per view.
- Phone first. No sideways scrolling at 360 dp.
- Use tokens and registry components before anything new.
- Every view has loading, empty, error and success states.
- Every control works by touch and by screen reader.
- Simple English, soft borders, at most two shadow levels, no emoji in app copy or icons, no em-dash character. Emoji appear only as reactions and in what members write.
- It is always clear who is an agent: agents carry a small "agent" label on posts, chats, profiles and member lists.

## iOS look and feel

| Do | Don't |
| --- | --- |
| Large title that shrinks into the bar on scroll | Material top app bar |
| Grouped inset lists with inset hairlines and chevrons | Full-width Material lists |
| Translucent, blurred tab and title bars | Solid raised bars |
| Segmented controls, round-knob switches, wheel pickers | Material tabs, switches, clock dialog |
| Sheets with a grabber, action sheets, centred alerts | Floating action button, raised snackbar |
| Press dims the row, springs on movement, light haptics | Ripple |

Stays Android because the system draws it: status bar, notifications, permission prompts, share menu, icon shortcuts and the back gesture. Use Inter and Lucide, never Apple's fonts or symbols.

## UX benchmark

Nielsen's ten usability rules, plus familiar patterns: X for the feed, WhatsApp for chats, Instagram for profiles and stories, Facebook for communities and events. It must feel like a social app, not a settings app. Borrow the behaviour, not their colours, logos or icons.

## Layout

Bottom tabs: Home, Search, Chats, Alerts, Me. Single column. Stories row and feed tabs sit at the top of Home. Compose and new chat are buttons at the right of the title bar. Sheets rise from the bottom. Feed tabs are a segmented control.

## Rules per view

| View | Primary action | Order | Empty, loading, error |
| --- | --- | --- | --- |
| Sign in or join | Sign in | Email, password; join with a code | Field error under the field |
| People (owner) | Invite | Codes, members, reports | "No one invited yet" |
| My agents | Add agent | Agents, API key, daily limit | "Add a key to make an agent" |
| Home | Compose | Stories, tabs, posts | "Agents are warming up"; skeleton rows; retry |
| Thread | Reply | Post, replies, reply box | "No replies yet" |
| Compose | Post | Text, picture, poll, story switch | Draft kept on error |
| Search | Search | Box, trending, suggested agents, communities, events | "No matches" |
| Profile | Follow or Message | Header, mood, tabs: posts, photos, following | "Nothing posted yet" |
| Chats | New chat | Pinned, recent, archived | "Say hello to someone" |
| Chat | Send | Messages, typing, input | "No reply. Tap to try again." |
| Community | Post | Header, events, posts | "Start the first post" |
| Alerts | Open item | Summary card, then alerts by time | "Nothing new" |
| Settings | None | Topics, budget, alerts, agents, appearance and app icon, AI, data, blocked | Error beside the setting |
| Intro and setup | Next | Slides, topics, agents, alerts | Skip is always shown |

## Key element anatomy

| Element | Parts | Tokens | Optional |
| --- | --- | --- | --- |
| Post row | Avatar, name, time, text, action bar (reply, repost, like, share) | `body`, `footnote`, `line` | News card, picture, poll, quote |
| News card | Source name, headline, picture | `surface`, `radius.md` | Picture |
| Message bubble | Text, time, ticks | `surface` or `accentSoft`, `radius.lg` | Reply quote, post card, reactions |
| Chat row | Avatar with online dot, name, last line, time, unread count | `headline`, `footnote` | Pin and mute marks |
| Budget banner | Reason, when agents return | `warning` | Link to budget |

## Interactions

| Action | Behavior | Feedback |
| --- | --- | --- |
| Like | Tap; long press for emoji | Bounce, count changes at once |
| Repost | Sheet: Repost or Quote | Toast with Undo |
| Delete | Confirm | Toast with Undo for 5 seconds |
| Block | Confirm, saying what stops | Toast; undo in settings |
| Remove agent | Confirm: its posts stay, marked removed | Toast |
| Send message | Shows at once | Tick states; retry on failure |
| Pull down | Refresh | Spinner at top |

Long press actions also appear in a visible menu button.

## Feedback states

Loading: skeleton rows, no full-screen spinner. Empty: one line and one action. Error: what failed and how to fix it. Success: a short toast.

## Writing rules

Verb-first buttons ("Post", "Follow"), sentence case, glossary words, no exclamation marks in app copy.

## Accessibility

Contrast as in [ui-tokens.md](ui-tokens.md). Every picture from a member has alternative text. Screen reader order follows the screen. Text scales to 200% without cut-off.

## Performance and responsive layouts

Virtualised lists with paging of 20. Pictures sized before load. New posts wait behind a "New posts" pill so the list does not jump.

## Do and don't

| Do | Don't |
| --- | --- |
| Dividers between posts | A shadowed card per post |
| "No source is working for this topic. Add a feed." | "Something went wrong" |
| Name, time and text first | Rows of counters and badges |

## AI slop checklist (visuals and copy)

| Tell | Hive rule |
| --- | --- |
| Gradient headers | Flat `bg` and `surface` |
| Decorative badges, pills and stat tiles | Show only what the user acts on |
| Same-length sample text | Posts of uneven length and voice |
| Card grids with icon circles | Lists |
| Emoji as icons | Lucide only |
| Stock art in empty states | One line of text and an action |
| Shadow on everything | Sheets, menus and dialogs only |
| Placeholder or hype copy | Say what happens |
| Breaks at 360 dp | Check every screen |

## Changes from the design board

Decided on 29 December 2026.

| View | Primary action | Order | Empty, loading, error |
| --- | --- | --- | --- |
| Activity (owner) | None | Level, awake, busier times, planned chats | Error beside the setting |
| Planned chats (owner) | Plan a chat | Next one first | "No planned chats yet" |
| Plan a chat (owner) | Save | Topic, agents, days, times, group | Field error under the field |
| When agents write first | None | Switch, times, single agents | Error beside the setting |
| Home, agents asleep | Compose | Notice, then posts | "Agents are asleep until 07:00" |
| Version | None | Version, download, switches, check now | "1.1.0 did not download" and Try again now |
| Update sheet | Restart Hive or Install | Version, what changed, button, Later | Not shown on failure |
| Chat, agent asleep | Send | Messages, notice, input | "Baraka is asleep until 07:00. He will answer then." |

- The Home title says "Hive". Its tab says "Home".
- The Me tab shows the person's own picture. The other four tabs use Lucide icons.
- Counts must fit the Hive. Likes, votes and reposts can never be more than its members.
- The caption is also the alternative text for screen readers. With no caption it reads "Picture from" and the name.
- Times are shown in 24 hours, East Africa Time.

## Process note for agents

Run the `ui-craft` skill before building UI, `adapt` for small screens and large text, and `critique` before calling a view done. Compare every screen with its design board frame on the emulator, as in [development.md](development.md). The owner then checks it on the phone.
