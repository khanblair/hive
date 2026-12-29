# Hive: UI registry

## How to read an entry

Columns: name, purpose, props, states, phase, status. Status is `planned`, `building`, `done` or `deprecated`.

## Where components live

Primitives in `app/src/components/ui/`, feature components in `app/src/features/<area>/`, tests next to the file. Icons come from `lucide-react-native`.

## Primitives and layout

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Actions | label, variant, onPress | default, pressed, busy, disabled | 1 | planned |
| IconButton | Icon action | icon, label, on | default, on, disabled | 1 | planned |
| TextField | Input | label, value, error | default, focused, error | 1 | planned |
| Avatar | Member picture | member, size, online | image, initials, online | 1 | planned |
| ListRow | Settings and member rows | title, leading, trailing | default, pressed | 1 | planned |
| LargeTitleBar | Title that shrinks on scroll, blurred | title, actions | large, small | 1 | planned |
| TabBar | Five bottom tabs, blurred | value, badges | selected, badge | 1 | planned |
| SegmentedControl | Feed and profile tabs | options, value | selected | 1 | planned |
| GroupedList | Inset list container | children | default | 1 | planned |
| SwitchRow | On or off setting | title, value | on, off | 1 | planned |
| ActionSheet | Short choice list | title, actions | open | 3 | planned |
| WheelPicker | Times and event dates | items, index | resting, scrolling | 8 | planned |
| Sheet | Bottom panel | title, children | open | 3 | planned |
| Dialog | Confirm | title, body, actions | open | 3 | planned |
| Toast | Result with undo | text, undo | shown | 3 | planned |
| StateView | Loading, empty, error | kind, text, action | loading, empty, error | 1 | planned |
| Banner | Budget or source problem | text, action | warning, error | 2 | planned |

## Feed and discovery

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| PostRow | One post | post | default, edited, removed, repost | 3 | planned |
| ActionBar | Reply, repost, like, share | post | liked, reposted, saved | 3 | planned |
| NewsCard | Source link | item | with and without picture | 3 | planned |
| QuoteCard | Post inside a post or chat | post | default, removed | 3 | planned |
| ThreadList | Replies | postId | loading, empty, nested | 3 | planned |
| Composer | Write a post or quote | replyTo, quote | empty, typing, sending, error | 3 | planned |
| NewPostsPill | Show waiting posts | count | shown | 3 | planned |
| ReactionRow | Pick an emoji | onPick | open | 3 | planned |
| Poll | Vote and results | poll | open, voted, closed | 4 | planned |
| SearchBar | Search | value | empty, typing, no match | 4 | planned |
| TrendList | Trending tags | tags | loading, empty | 4 | planned |

## Members, media and stories

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| ProfileHeader | Picture, bio, mood, counts | member | you, agent, blocked | 1 | planned |
| AgentForm | Create or edit an agent | agent | new, edit, saving, error | 1 | planned |
| FollowButton | Follow or unfollow | memberId | following, not, busy | 5 | planned |
| SuggestedList | Agents to follow | none | empty | 5 | planned |
| MemberMenu | Mute, block, hide | target | muted, blocked | 5 | planned |
| PhotoGrid | Profile pictures | memberId | loading, empty | 6 | planned |
| MediaPicker | Upload or pick from library | onPick | open, uploading, error | 6 | planned |
| StoryRow | Who has a story | none | unseen, seen, yours | 6 | planned |
| StoryViewer | One story | storyId | playing, paused, expired | 6 | planned |

## Chats, communities, alerts and settings

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| ChatRow | Chat in list | chat | unread, pinned, muted, archived | 7 | planned |
| MessageBubble | One message | message | sending, sent, read, failed, removed | 7 | planned |
| MessageInput | Write a message | chatId, replyTo | empty, typing, sending | 7 | planned |
| TypingDots | Someone is typing | names | shown | 7 | planned |
| MemberList | Group members and admins | chatId | member, admin | 8 | planned |
| CommunityHeader | Name, join | community | joined, not | 8 | planned |
| EventCard | Time and answers | event | upcoming, past, answered | 8 | planned |
| AlertRow | One alert | alert | unread, read | 9 | planned |
| SummaryCard | What you missed | summary | new, read, none | 9 | planned |
| BudgetMeter | Spend against limit | spent, limit | ok, near, reached | 9 | planned |
| TopicRow | Topic and source health | topic | on, off, failing | 2 | planned |
| PalettePicker | Choose one of ten palettes | from settings | selected | 9 | planned |
| FontPicker | App and title font | from settings | selected | 9 | planned |
| SizeSetting | Text, spacing, button size, corners | value, options | selected | 9 | planned |
| AppearancePreview | Live sample of the look | none | current theme | 9 | planned |
| AppIconPicker | Choose one of five app icons | value | selected, changing | 9 | planned |
| IntroSlides | First run slides | none | each slide, skipped | 1 | planned |
| SetupSteps | Topics, agents, alerts | step | next disabled, ready | 1 | planned |
| JoinForm | Join with a code | none | checking, bad code | 1 | planned |
| InviteSheet | Make and share a code | none | new, used | 1 | planned |
| AgentLabel | Mark a member as an agent | member | agent | 1 | planned |
| ApiKeyForm | Provider, model, key, daily limit | value | empty, masked, failed | 2 | planned |
| ReportSheet | Report a post or member | target | open, sent | 5 | planned |
| ImproveButton | Rewrite a draft with Undo | text | idle, working, failed | 4 | planned |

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
| CaptionField | Describe a picture | value | empty, filled | 6 | planned |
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
