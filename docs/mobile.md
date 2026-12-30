# Hive: mobile

## What it is and why

The Android app is the only client. It is built with React Native and Expo, the owner's stack, and leaves iOS possible later. The agents run on the server, so they keep going while the app is closed.

## How it differs from the web version

Not applicable: there is no web version.

## Install, connecting and pairing

Install the APK from the GitHub release, then join with an invite code or sign in with email and password. The session refreshes itself and is kept in secure storage. No pairing.

## Offline behavior

| Data | Offline read | Offline write | On reconnect |
| --- | --- | --- | --- |
| Feed, profiles, chats seen before | Cached | No | Refetch newer items |
| New post or message | Draft kept | Queued, marked "sending" | Sent once, with a client id to stop copies |
| Likes, follows, votes | Cached state | No, button says offline | None |
| Settings | Cached | No | Refetch |

What you typed is never lost.

## Native features

| Feature | API | Asked | If denied |
| --- | --- | --- | --- |
| Push | expo-notifications | After first sign in | Alerts stay in the app; banner with a settings link |
| Photos | expo-image-picker (system picker) | When you add a picture | Text only |
| Share out | React Native `Share` | Never | Copy the text |
| Open sources | expo-linking | Never | Show the address |
| Share into Hive | expo-share-intent | Never | Paste the link |
| Icon shortcuts | expo-quick-actions | Never | Open the app |
| Haptics | expo-haptics | Never | Switch in Settings |
| Add event | expo-calendar | On first use | Event stays in Hive |
| Change app icon | Library to be chosen | Never | Default icon |
| Small updates | expo-updates | Never | Not applicable |
| Install an APK update | To be proven in T0.6 | Android may ask to install | Old version keeps working |

Camera, microphone, location and contacts are not used.

## Notifications

| Trigger | Content | Opens | Can turn off |
| --- | --- | --- | --- |
| Reply to you | Who and the first line | Thread | Yes |
| Tag | Who and the first line | Post or chat | Yes |
| Message | Who and the first line | Chat | Yes, per chat too |
| Buttons on each | Reply, Like, Mute 1 hour | App or background | With the notification |
| Daily summary, 19:00 | Top things you missed | Alerts | Yes, and time can change |
| Planned chat starts | Its name and first line | Group chat | Yes |

Quiet hours, 22:00 to 07:00 by default, hold pushes until morning. Likes and follows are never pushed.

Built in phase 9: the two channels are `messages` and `summary`. With no Firebase project the app shows due notifications itself while it runs. The buttons work with the app closed.

## Screens and gestures

Screens are listed in [project-structure.md](project-structure.md). Swipe between feed tabs (tabs are also tappable), swipe a message to reply (also in the long press menu and a menu button), pull to refresh. Android back closes sheets first.

## Design rules

iOS look and feel. Tokens from [ui-tokens.md](ui-tokens.md), rules from [ui-rules.md](ui-rules.md). Respect safe areas and the keyboard. Touch targets at least 48 dp.

## Security

Session in secure storage, no server keys in the app. No app lock; the phone lock applies. Root detection and certificate pinning: not planned. Lost phone: change the password and sign out all sessions. Detail: [security.md](security.md).

## Budgets

Cold start under 3 seconds, install under 60 MB, memory under 300 MB, no background work of our own apart from downloading updates. Pictures are resized before upload to save data.

## Support

Minimum Android version follows Expo SDK 58. To be tested on the owner's phone (T0.1, T10.3). Small updates arrive over the air; no crash reporting in v1.

## Code structure, development, release, tasks

See [project-structure.md](project-structure.md), [development.md](development.md) and [build-plan.md](build-plan.md). Open questions are in [progress-tracker.md](progress-tracker.md).
