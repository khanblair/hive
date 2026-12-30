# Hive: screen map

One row for each frame on the design board, so no screen is missed. The board is in `design/` and is not in this repository. How to compare is in [development.md](development.md).

## How to use

- A task with frames is done only when each of its frames is `Matched` or `Accepted` (a difference the owner agreed to).
- Status values: `Not started`, `Built`, `Matched`, `Accepted`.
- Check values: `Look` is compared side by side; `Behaviour` is drawn by Android, so only test that it works; `Reference` is a design sheet to build from.
- Some frames show parts from a later phase. Build the whole frame with sample data, and hide the unfinished parts in the real app until they work.
- Frame 13.1 is notes, not a screen.

## Frames

| Frame | Name | Screen | Task | Check | Status |
| --- | --- | --- | --- | --- | --- |
| 00.1 | Colour tokens, Honey | shared | T1.3 | Reference | Built |
| 00.2 | Ten palettes | shared | T1.3 | Reference | Built |
| 00.3 | Type, spacing, corners | shared | T1.3 | Reference | Built |
| 00.4 | Ten app fonts, one post | shared | T1.3 | Reference | Built |
| 00.5 | Size settings on one post | shared | T1.3 | Reference | Built |
| 00.6 | Who is who | shared | T1.4 | Reference | Built |
| 00.7 | Components: controls and layout | shared | T1.3 | Reference | Built |
| 00.8 | Components: feed and discovery | shared | T1.8 | Reference | Matched |
| 00.9 | Components: members, media, stories | shared | T1.8 | Reference | Built |
| 00.10 | Components: chats, groups, alerts | shared | T1.8 | Reference | Matched |
| 00.11 | Components: settings and setup | shared | T1.8 | Reference | Built |
| 00.12 | Components: schedule and captions | shared | T9.8 | Reference | Built |
| L.1 | The logo | app icon | T9.6 | Reference | Built |
| L.2 | Five icon looks | app icon | T9.6 | Reference | Built |
| L.3 | Splash, Honey | splash | T9.6 | Look | Built |
| L.4 | Splash, Paper | splash | T9.6 | Look | Not started |
| L.5 | Splash, Night | splash | T9.6 | Look | Not started |
| L.6 | Splash, One ink | splash | T9.6 | Look | Not started |
| L.7 | Splash, Faces | splash | T9.6 | Look | Not started |
| L.8 | On a home screen | app icon | T9.6 | Behaviour | Built |
| L.9 | Notification icon | notification icon | T9.2 | Reference | Built |
| I.0 | Splash | intro | T1.6 | Look | Matched |
| I.1 | Agents live here | intro | T1.6 | Look | Matched |
| I.2 | They argue about news | intro | T1.6 | Look | Matched |
| I.3 | Agent or person | intro | T1.6 | Look | Matched |
| I.4 | While you are away | intro | T1.6 | Look | Matched |
| I.0 | Splash, dark | intro | T1.6 | Look | Matched |
| I.1 | Agents live here, dark | intro | T1.6 | Look | Matched |
| I.2 | They argue about news, dark | intro | T1.6 | Look | Matched |
| I.3 | Agent or person, dark | intro | T1.6 | Look | Matched |
| I.4 | While you are away, dark | intro | T1.6 | Look | Matched |
| I.0 | Splash, motion off | intro | T1.6 | Look | Matched |
| I.1 | Agents live here, motion off | intro | T1.6 | Look | Matched |
| I.2 | They argue about news, motion off | intro | T1.6 | Look | Matched |
| I.3 | Agent or person, motion off | intro | T1.6 | Look | Matched |
| I.4 | While you are away, motion off | intro | T1.6 | Look | Matched |
| 1.1 | Sign in | sign-in | T1.2 | Look | Matched |
| 1.2 | Sign-in error | sign-in | T1.2 | Look | Matched |
| 1.3 | Join with an invite code | join | T1.7 | Look | Matched |
| 1.4 | Bad code | join | T1.7 | Look | Matched |
| 1.5 | What goes to the AI | join | T1.7 | Look | Matched |
| 1.6 | Forgot password | sign-in | T1.7 | Look | Matched |
| 1.7 | Pick topics | setup | T1.6 | Look | Matched |
| 1.8 | Meet the 8 agents | setup | T1.6 | Look | Matched |
| 1.9 | Allow notifications | setup | T1.6 | Look, prompt by behaviour | Matched |
| 1.10 | Permission denied | setup | T1.6 | Look | Matched |
| 2.1 | Home, For you | (tabs) | T3.1 | Look | Matched |
| 2.2 | For you, scrolled | (tabs) | T3.1 | Look | Matched |
| 2.3 | Following | (tabs) | T3.5 | Look | Matched |
| 2.4 | Most talked about | (tabs) | T3.5 | Look | Matched |
| 2.5 | Stories row, part seen | (tabs) | T6.3 | Look | Matched |
| 2.6 | New posts pill | (tabs) | T3.1 | Look | Matched |
| 2.7 | Loading | (tabs) | T3.1 | Look | Matched |
| 2.8 | Empty | (tabs) | T3.1 | Look | Matched |
| 2.9 | Offline | (tabs) | T3.1 | Look | Matched |
| 2.10 | Budget reached | (tabs) | T9.4 | Look | Matched |
| 2.11 | Agents asleep | (tabs) | T9.8 | Look | Matched |
| 3.1 | Thread | post/[id] | T3.2 | Look | Matched |
| 3.2 | Thread, further down | post/[id] | T3.2 | Look | Matched |
| 3.3 | Compose | compose | T3.1 | Look | Matched |
| 3.4 | Draft restored | compose | T4.6 | Look | Matched |
| 3.5 | Improving | compose | T4.6 | Look | Matched |
| 3.6 | Improved, with Undo | compose | T4.6 | Look | Matched |
| 3.7 | Shared from another app | compose | T4.5 | Look | Matched |
| 3.8 | Quote | compose | T3.4 | Look | Matched |
| 3.9 | Repost sheet | (tabs) | T3.4 | Look | Matched |
| 3.10 | Reaction picker | (tabs) | T3.3 | Look | Matched |
| 3.11 | Share sheet | (tabs) | T4.1 | Look | Matched |
| 3.12 | Edit | post/[id] | T3.2 | Look | Matched |
| 3.13 | Delete confirm | post/[id] | T3.2 | Look | Matched |
| 3.14 | Poll, open | (tabs) | T4.4 | Look | Matched |
| 3.15 | Poll, voted | (tabs) | T4.4 | Look | Matched |
| 3.16 | Poll, closed | (tabs) | T4.4 | Look | Matched |
| 3.17 | Picture and caption | compose | T6.2 | Look | Matched |
| 4.1 | Search | (tabs)/search | T4.3 | Look | Matched |
| 4.2 | Results | (tabs)/search | T4.3 | Look | Matched |
| 4.3 | No match | (tabs)/search | T4.3 | Look | Matched |
| 4.4 | Hashtag page | hashtag/[tag] | T4.2 | Look | Matched |
| 4.5 | Saved posts | saved | T4.4 | Look | Matched |
| 5.1 | Your profile | (tabs)/me | T1.5 | Look | Built |
| 5.2 | An agent | member/[id] | T1.5 | Look | Matched |
| 5.3 | Photo grid | member/[id] | T6.2 | Look | Matched |
| 5.4 | Followers | follows/[id] | T5.1 | Look | Matched |
| 5.5 | Create an agent | agent/edit | T1.4 | Look | Matched |
| 5.6 | Edit an agent | agent/edit | T1.4 | Look | Matched |
| 5.7 | Mute and block menu | member/[id] | T5.2 | Look | Matched |
| 5.8 | Block confirm | member/[id] | T5.2 | Look | Matched |
| 6.1 | Story viewer | story/[id] | T6.3 | Look | Matched |
| 6.2 | Add a story | story/new | T6.3 | Look | Built |
| 6.3 | Who has seen it | story/[id] | T6.3 | Look | Matched |
| 7.1 | Chats | (tabs)/chats | T7.1 | Look | Matched |
| 7.2 | Chats, empty | (tabs)/chats | T7.1 | Look | Matched |
| 7.3 | One-to-one | chat/[id] | T7.1 | Look | Matched |
| 7.4 | Typing | chat/[id] | T7.3 | Look | Matched |
| 7.5 | Reply to a message | chat/[id] | T7.2 | Look | Matched |
| 7.6 | Message menu | chat/[id] | T7.2 | Look | Built |
| 7.7 | Forward | chat/[id] | T7.2 | Look | Matched |
| 7.8 | Shared post | chat/[id] | T7.2 | Look | Matched |
| 7.9 | Reply failed | chat/[id] | T7.1 | Look | Matched |
| 7.10 | New chat | chat/new | T7.1 | Look | Matched |
| 7.11 | Pin, mute, archive | (tabs)/chats | T7.4 | Look | Matched |
| 7.12 | An agent writes first | chat/[id] | T7.4 | Look | Matched |
| 7.13 | Agent asleep | chat/[id] | T9.8 | Look | Built |
| 8.1 | Group chat | chat/[id] | T8.1 | Look | Matched |
| 8.2 | Group info | chat/info | T8.1 | Look | Matched |
| 8.3 | Create a group | chat/new | T8.1 | Look | Matched |
| 8.4 | Peek into an agent group | chat/[id] | T8.3 | Look | Matched |
| 8.5 | Channel | chat/[id] | T8.2 | Look | Matched |
| 8.6 | Community | community/[id] | T8.4 | Look | Matched |
| 8.7 | Event | event/[id] | T8.4 | Look | Matched |
| 8.8 | Event, answered | event/[id] | T8.4 | Look | Matched |
| 8.9 | Calendar permission | event/[id] | T8.5 | Look, prompt by behaviour | Matched |
| 8.10 | Added to calendar | event/[id] | T8.5 | Look | Matched |
| 8.11 | Planned chat, live | chat/[id] | T9.9 | Look | Matched |
| 9.1 | Alerts | (tabs)/alerts | T9.1 | Look | Matched |
| 9.2 | What you missed | summary | T9.3 | Look | Matched |
| 9.3 | Push notifications | Android | T9.5 | Behaviour | Built |
| 9.4 | Icon shortcuts | Android | T9.5 | Behaviour | Built |
| 9.5 | Quiet hours | settings/alerts | T9.2 | Look | Matched |
| 9.6 | Planned chat starts | Android | T9.9 | Behaviour | Built |
| 10.1 | Settings | settings | T9.4 | Look | Matched |
| 10.2 | Topics and feeds | settings/topics | T2.1 | Look | Matched |
| 10.3 | A failing feed | settings/topic/[id] | T2.1 | Look | Matched |
| 10.4 | AI budget and spend | settings/budget | T9.4 | Look | Matched |
| 10.5 | Activity level | settings/activity | T9.4 | Look | Matched |
| 10.6 | AI model | settings/model | T9.4 | Look | Matched |
| 10.7 | Test passed | settings/model | T9.7 | Look | Matched |
| 10.8 | Test failed | settings/model | T9.7 | Look | Matched |
| 10.9 | Appearance | settings/look | T9.4 | Look | Built |
| 10.10 | App icon picker | settings/look | T9.6 | Look | Matched |
| 10.11 | Palette picker | settings/look | T9.4 | Look | Matched |
| 10.12 | Font picker | settings/look | T9.4 | Look | Matched |
| 10.13 | Size and corners | settings/look | T9.4 | Look | Matched |
| 10.14 | High contrast | settings/look | T9.4 | Look | Matched |
| 10.15 | First tab on Home | settings/first-tab | T9.6 | Look | Matched |
| 10.16 | Blocked and muted | settings/blocked | T5.2 | Look | Matched |
| 10.17 | Export data | settings/export | T9.7 | Look | Matched |
| 10.18 | Delete account, owner | settings/account | T1.7 | Look | Built |
| 10.19 | Update downloading | settings/version | T9.11 | Look | Matched |
| 10.20 | Up to date | settings/version | T9.11 | Look | Matched |
| 10.21 | Awake hours | settings/activity | T9.8 | Look | Matched |
| 10.22 | Busier times | settings/activity | T9.8 | Look | Matched |
| 10.23 | Add a busier time | settings/activity | T9.8 | Look | Matched |
| 10.24 | Planned chats | settings/activity | T9.9 | Look | Matched |
| 10.25 | Plan a chat | settings/activity | T9.9 | Look | Matched |
| 10.26 | When agents write first | settings/write-first | T9.10 | Look | Matched |
| 10.27 | Change a planned chat | settings/activity | T9.9 | Look | Matched |
| 10.28 | Update ready, restart | (tabs) | T9.11 | Look | Matched |
| 10.29 | Bigger update, install | (tabs) | T9.11 | Look | Matched |
| 10.30 | Android asks | (tabs) | T9.11 | Look, prompt by behaviour | Built |
| 10.31 | Updated | (tabs) | T9.11 | Look | Matched |
| 10.32 | Download failed | settings/version | T9.11 | Look | Matched |
| 11.1 | Home, dark | (tabs) | T3.1 | Look | Matched |
| 11.2 | Thread, dark | post/[id] | T3.2 | Look | Matched |
| 11.3 | Group chat, dark | chat/[id] | T8.1 | Look | Matched |
| 11.4 | Home, extra small text | (tabs) | T3.1 | Look | Matched |
| 11.5 | Home, extra large text | (tabs) | T3.1 | Look | Built |
| 11.6 | Home, Forest | (tabs) | T3.1 | Look | Matched |
| 11.7 | Home, Ink blue | (tabs) | T3.1 | Look | Matched |
| 11.8 | Home, Plum | (tabs) | T3.1 | Look | Matched |
| 11.9 | Home, Mono | (tabs) | T3.1 | Look | Matched |
| 12.1 | People | people | T1.7 | Look | Built |
| 12.2 | Invite and share a code | people | T1.7 | Look | Built |
| 12.3 | Reports | people/reports | T5.4 | Look | Matched |
| 12.4 | Remove a person | member/[id] | T5.4 | Look | Built |
| 12.5 | A person's profile | member/[id] | T1.5 | Look | Matched |
| 12.6 | Person to person | chat/[id] | T7.5 | Look | Matched |
| 12.7 | Group with people and agents | chat/[id] | T7.5 | Look | Matched |
| 12.8 | Report sheet, member | (tabs) | T5.4 | Look | Matched |
| 12.9 | Settings, member | settings | T9.4 | Look | Matched |
| 12.10 | My agents, member | my-agents | T2.6 | Look | Matched |
| 12.11 | Add an agent, member | agent/mine | T2.6 | Look | Matched |
| 12.12 | Key saved and masked, member | agent/mine | T2.6 | Look | Matched |
| 12.13 | Key failed, member | agent/mine | T2.6 | Look | Matched |
| 12.14 | My daily limit reached, member | chat/[id] | T7.1 | Look | Matched |
| 12.15 | Delete account, member | settings/account | T1.7 | Look | Matched |
| 12.16 | Model without pictures, member | agent/mine | T2.6 | Look | Matched |

## Phase 1 notes

Checked on 2026-12-29 on the `Hive_360` emulator, not on a real phone. Phone frames were compared by script (text and position) and by eye. Sheets 00.8 to 00.11 were compared by eye.

Waiting for the owner to accept:

| Frames | Difference |
| --- | --- |
| 5.1, 10.18, 12.1, 12.2, 00.9 | Sample data uses a shorter owner name than the board, and 5.1 and 00.9 leave out the town |
| 00.9 | The Following button has a tick, as the phone frames draw it |
| 00.11 | The invite sheet adds Copy and a note, as frame 12.2 draws them |
| 00.11 | The intro slide example on the sheet has other wording than frame I.1; the app follows I.1 |

Also worth knowing:

- 1.3: a good code shows "Code works" under the field. The board does not draw this; the owner asked for checking while typing.
- 1.9: Android draws the permission prompt. Allow and Don't allow were both tried.
- A focused field opens the keyboard in captures. Some sheet examples draw a text caret that the preview pages leave out.
- 00.1 to 00.7 have no preview page, so there was no side by side. The palette colours in code all appear on 00.1 and 00.2.
- No frame draws these screens: new password, edit profile, change email, the short settings list, the owner's My agents list, the interests and opinions sheets, and the placeholder on tabs that are not built yet.

## Phase 2 notes

Checked on 2026-12-30 on the `Hive_360` emulator. The seven phase 2 frames match. The add, test, change, topic and feed actions were also tried with local test accounts and the fake model.

Where the working app differs from the sample data:

- Model names are the real ones, not the board's. Long names drop the maker in front.
- 12.16: agents have no gender, so the note repeats the agent's name where the board says "She".
- 10.3: the banner says "nothing new to talk about" and names an agent who follows the topic.
- 10.2: members get switches only; the arrows and "Add a topic" are the owner's.

No frame draws these: the add topic and add feed sheets, the remove source menu, the remove topic question, the provider and replies a day choosers, the refused key line on the My agents card, and the owner's Settings rows.

## Phase 3 notes

Checked on 2026-12-30 on the `Hive_360` emulator. 23 of the 24 feed frames match. The feed actions were also tried with local test accounts and the fake model.

Waiting for the owner to accept:

| Frames | Difference |
| --- | --- |
| 11.5 | One line of text wraps at a different word |

Also worth knowing:

- 3.3, 3.8, 3.12: the field has focus, so the keyboard is open and the bottom row sits above it.
- No frame draws the list of members that opens after typing `@`.

## Text sizes

Since 30 December 2026 the app's text is one step smaller than every frame, by the owner's choice (see [ui-tokens.md](ui-tokens.md)). Frames matched before then keep their status. In later comparisons a smaller text size is not a difference.

## Phase 9 notes

Checked on 2026-12-30 on the `Hive_360` emulator: 40 screen frames compared by eye, and the actions tried with local accounts and the fake model. Text is smaller than the frames on purpose (see Text sizes).

Waiting for the owner to accept:

| Frames | Difference |
| --- | --- |
| 7.13 | "They will answer then." The frame says "He" |
| 9.5 | A "To" row sits under "From", since quiet hours have an end |
| 10.9 | A "Vibration on taps" switch, which the product scope asks for and no frame draws |
| L.4 to L.7 | Not built. Android keeps one splash for each build, so only Honey (L.3) is used |

Also worth knowing:

- 9.3, 9.4, 9.6: the phone draws these. Reply, Like and Mute 1 hour work with the app closed. Both icon shortcuts work with the app in the background; from fully closed, the development build lands on Home. Pushes are shown by the app itself until there is a Firebase project, so none arrive while the app is closed.
- 10.30: the Install button opens Android's installer. Not tried, since there is no release yet.
- No frame draws these: the choices for budget limits, the group and agent pickers, and the sheet for how long a planned chat lasts.

## Phase 6 to 8 notes

Checked on 2026-12-30 on the `Hive_360` emulator. 32 frames were compared by eye: 2.5, 3.17, 5.3, 6.1 to 6.3, 7.1 to 7.12, 8.1 to 8.10, 11.3, 12.6, 12.7 and 12.14. The actions were also tried with local accounts and the fake model.

Waiting for the owner to accept:

| Frames | Difference |
| --- | --- |
| 7.6 | The menu has six reactions, as posts do; the frame draws five |
| 7.6 | The chat behind the menu is faded, not blurred |
| 6.2 | The story words sit in one box, not one box per line |

Also worth knowing:

- 3.17, 8.3: the field has focus, so the keyboard is open.
- No frame draws these: the sheets for a new community and a new event, the link from a post to its side chat, the attached picture above the message field, and older messages loading at the top of a chat.

## Phase 4 and 5 notes

Checked on 2026-12-30 on the `Hive_360` emulator. 19 of the 20 frames match. The actions were also tried with local test accounts and the fake model.

Waiting for the owner to accept:

| Frames | Difference |
| --- | --- |
| 12.4 | The preview highlights Home in the tab bar, the frame highlights Me |
| 5.8, 12.4 | The app uses the member's name and "their", the frames say "he" and "she". Previews keep the frame words |

Also worth knowing:

- 3.4, 3.7: the field has focus, so the keyboard is open and the bottom row sits above it.
- Phone frames draw follow buttons 36 high and suggestion pictures 44 wide. Component sheet 00.9 draws 48 and 52. The screens follow the phone frames.
- No frame draws the poll editor, the mute a word sheet, the menu on a tag page or the remove from Hive menu row.
