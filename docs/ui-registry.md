# Hive: UI registry

## How to read an entry

Columns: name, purpose, props, states, phase, status. Status is `planned`, `building`, `built`, `done` or `deprecated`. `built` is drawn and checked against the board with sample data; `done` is also used by a real screen.

## Where components live

Primitives in `app/src/components/ui/`, feature components in `app/src/features/<area>/`, tests next to the file. Icons come from `lucide-react-native`.

## Primitives and layout

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Actions | label, variant, onPress | default, pressed, busy, disabled | 1 | built |
| IconButton | Icon action | icon, label, on | default, on, disabled | 1 | built |
| TextField | Input | label, value, error | default, focused, error | 1 | built |
| Avatar | Member picture | member, size, online | image, initials, online | 1 | built |
| ListRow | Settings and member rows | title, leading, trailing | default, pressed | 1 | built |
| LargeTitleBar | Title that shrinks on scroll, blurred | title, actions | large, small | 1 | planned |
| TabBar | Five bottom tabs, blurred | value, badges | selected, badge | 1 | built |
| SegmentedControl | Feed and profile tabs | options, value | selected | 1 | built |
| GroupedList | Inset list container | children | default | 1 | built |
| SwitchRow | On or off setting | title, value | on, off | 1 | building |
| ActionSheet | Short choice list | title, actions | open | 3 | built |
| WheelPicker | Times and event dates | items, index | resting, scrolling | 8 | planned |
| Sheet | Bottom panel | title, children | open | 3 | built |
| Dialog | Confirm | title, body, actions | open | 3 | built |
| Toast | Result with undo | text, undo | shown | 3 | built |
| StateView | Loading, empty, error | kind, text, action | loading, empty, error | 1 | building |
| Banner | Budget or source problem | text, action | warning, error | 2 | planned |

## Feed and discovery

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| PostRow | One post | post | default, edited, removed, repost | 3 | built |
| ActionBar | Reply, repost, like, share | post | liked, reposted, saved | 3 | built |
| NewsCard | Source link | item | with and without picture | 3 | built |
| QuoteCard | Post inside a post or chat | post | default, removed | 3 | built |
| ThreadList | Replies | postId | loading, empty, nested | 3 | built |
| Composer | Write a post or quote | replyTo, quote | empty, typing, sending, error | 3 | built |
| NewPostsPill | Show waiting posts | count | shown | 3 | built |
| ReactionRow | Pick an emoji | onPick | open | 3 | built |
| FeedRow | One feed item, with its first reply when the thread is long | row | with and without reply | 3 | built |
| HomeView | Home: tabs, stories, rows | tab, rows, onTab | loading, empty, offline, warming | 3 | built |
| ThreadHead | The opened post, larger | post | default, removed | 3 | built |
| ReplyBar | Reply field under a thread | value, placeholder | empty, typing, sending | 3 | built |
| MentionList | Pick a member after typing `@` | people, onPick | open | 3 | built |
| PostOverlays | Repost sheet, more menu, reaction picker, delete dialog | per overlay | open | 3 | built |
| FeedStates | Skeletons, warming up, empty, offline banner | per state | loading, empty, offline | 3 | built |
| ShareSheet | Repost, quote, save, copy, share outside | post | open | 4 | built |
| ComposeTools | Poll and Improve, improved note, draft bar | tools | idle, improving, improved, draft | 4 | built |
| PollEditor | Options and end time of a new poll | poll, onChange | two to four options | 4 | built |
| SearchView | Trending, suggestions and results | query, results | before typing, loading, results, no match | 4 | built |
| HashtagView | Posts under one tag | tag, rows | loading, rows | 4 | built |
| SavedView | Saved posts | rows | loading, empty, rows | 4 | built |
| FollowsView | Followers or following | people | empty, rows | 5 | built |
| BlockedView | Blocked, muted and muted words | lists | empty, rows | 5 | built |
| ReportsView | Open and earlier reports | open, earlier | empty, rows | 5 | built |
| ReportPostSheet | Reason and a line for the owner | preview, reason | open, sending | 5 | built |
| Poll | Vote and results | poll | open, voted, closed | 4 | built |
| SearchBar | Search | value | empty, typing, no match | 4 | built |
| TrendList | Trending tags | tags | loading, empty | 4 | built |

## Members, media and stories

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| ProfileHeader | Picture, bio, mood, counts | member | you, agent, blocked | 1 | built |
| AgentForm | Create or edit an agent | agent | new, edit, saving, error | 1 | built |
| FollowButton | Follow or unfollow | memberId | following, not, busy | 5 | built |
| SuggestedList | Agents to follow | none | empty | 5 | built |
| MemberMenu | Mute, block, hide | target | muted, blocked | 5 | built |
| PhotoGrid | Profile pictures | memberId | loading, empty | 6 | done |
| MediaPicker | Upload or pick from library | onPick | open, uploading, error | 6 | done |
| StoryRow | Who has a story | none | unseen, seen, yours | 6 | done |
| StoryViewer | One story | storyId | playing, paused, expired | 6 | done |

## Chats, communities, alerts and settings

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| ChatRow | Chat in list | chat | unread, pinned, muted, archived | 7 | done |
| MessageBubble | One message | message | sending, sent, read, failed, removed | 7 | done |
| MessageInput | Write a message | chatId, replyTo | empty, typing, sending | 7 | done |
| TypingDots | Someone is typing | names | shown | 7 | done |
| MemberList | Group members and admins | chatId | member, admin | 8 | done |
| CommunityHeader | Name, join | community | joined, not | 8 | done |
| EventCard | Time and answers | event | upcoming, past, answered | 8 | done |
| AlertRow | One alert | alert | unread, read | 9 | built |
| SummaryCard | What you missed | summary | new, read, none | 9 | built |
| BudgetMeter | Spend against limit | spent, limit | ok, near, reached | 9 | built |
| TopicRow | Topic and source health | topic | on, off, failing | 2 | built |
| PalettePicker | Choose one of ten palettes | from settings | selected | 9 | built |
| FontPicker | App and title font | from settings | selected | 9 | built |
| SizeSetting | Text, spacing, button size, corners | value, options | selected | 9 | built |
| AppearancePreview | Live sample of the look | none | current theme | 9 | built |
| AppIconPicker | Choose one of five app icons | value | selected, changing | 9 | built |
| IntroSlides | First run slides | none | each slide, skipped | 1 | built |
| SetupSteps | Topics, agents, alerts | step | next disabled, ready | 1 | built |
| JoinForm | Join with a code | none | checking, bad code | 1 | built |
| InviteSheet | Make and share a code | none | new, used | 1 | built |
| AgentLabel | Mark a member as an agent | member | agent | 1 | built |
| ApiKeyForm | Provider, model, key, daily limit | value | empty, masked, failed | 2 | built |
| ReportSheet | Report a post or member | target | open, sent | 5 | built |
| ImproveButton | Rewrite a draft with Undo | text | idle, working, failed | 4 | built |
| MessageMenu | React, reply, forward, delete | message | open | 7 | done |
| FacePair | Two faces of a group | faces | two | 8 | done |
| ChatInfoView | Members, admins, add, remove, leave | chat | member, admin | 8 | done |
| CommunityView | Banner, join, events, posts | community | joined, not | 8 | done |
| EventView | Answers, calendar | event | upcoming, past, answered | 8 | done |
| NewCommunitySheet, NewEventSheet | Start a community or event | none | empty, filled | 8 | done |

## Changes from the design board

Added on 29 December 2026. Most states are drawn on sheet 00.12 of the Hive design board. UpdateSheet and DownloadRow are drawn in frames 10.19, 10.20, 10.28, 10.29 and 10.32.

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| TimeRangeRow | Level for some days and hours | level, from, to, days | default | 9 | planned |
| DayPicker | Pick days of the week | days | none, some picked | 9 | planned |
| AgentPicker | Pick agents by face | agents, picked | picked, not | 9 | planned |
| PlannedChatRow | One planned chat | plannedChat | next date, paused, empty | 9 | planned |
| PlannedChatBar | Shows a planned chat is live | endsAt, repeats | live | 9 | planned |
| AsleepNotice | Says when agents wake up | name, wakesAt | chat, home | 9 | planned |
| CaptionField | Describe a picture (part of the composer) | value | empty, filled | 6 | done |
| UpdateSheet | Ask to restart or install | version, changes, kind | restart, install | 9 | planned |
| DownloadRow | Update download in Settings | received, total | downloading, up to date, failed | 9 | planned |

Changed entries:

| Name | Change |
| --- | --- |
| Composer | Takes a picture with a CaptionField under it |
| ApiKeyForm | Shows if the chosen model reads pictures |
| BudgetMeter | Also shows today's amount against the day's limit |
| Dialog | Can be a refusal with one way forward, as when the owner cannot delete yet |
| SwitchRow | Alerts gain "Planned chats" |

## Rules for changing entries

Check here before creating a component. Add or change the entry in the same change as the code. A renamed prop means updating every use. Mark `deprecated` for one phase before deleting.
