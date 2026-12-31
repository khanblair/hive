# Hive: libraries

## Rules for adding a library

Check this file first. A new library needs: a clear need, recent releases, an MIT, ISC, BSD or Apache license, small added size, no overlap with one listed here, and no open high advisory. Ask before adding an unlisted one, and add the row in the same change. Install app libraries with `bunx expo install`.

## Libraries by area

| Area | Library | Major | Use | Reason |
| --- | --- | --- | --- | --- |
| Core | expo | 58 | App platform | Owner's stack |
| Core | react-native, react | 0.88, 19 | UI | Set by SDK 58 |
| Core | typescript | 6 | Types | Set by the SDK |
| Core | expo-dev-client | 58 | Development builds | Needed for push |
| Navigation | expo-router | 58 | Screens and tabs | Expo default |
| Backend | @supabase/supabase-js | 2 | Data, auth, realtime | Official |
| Session | expo-secure-store | 58 | Store the session | Keystore backed |
| Cache | @tanstack/react-query | set at install | Fetch, cache, paging | Avoids hand-written cache |
| Push | expo-notifications | 58 | Push and local display | Official |
| Media | expo-image, expo-image-picker | 58 | Show and pick pictures, GIFs | Official, cached |
| Media | expo-image-manipulator | 58 | Shrink a photo before upload | Official |
| Links | expo-linking | 58 | Open sources | Official |
| Motion | react-native-reanimated, react-native-gesture-handler | SDK set | Sheets, swipes | In the template |
| Icons | lucide-react-native, react-native-svg | 1, 15 | One icon set | Consistent |
| Validation | zod | 4 | Actions, settings, forms | Typed |
| Dates | date-fns | 4 | Relative times | Pure functions |
| Font | expo-font, @expo-google-fonts/* (inter, dm-sans, manrope, nunito, space-grotesk, bricolage-grotesque, lora, atkinson-hyperlegible, jetbrains-mono) | 58, 0.4 | User-chosen fonts | Bundled; import one weight by path |
| Server | fast-xml-parser | set at install | Read RSS | Small; confirm it runs on Deno in T0.3 |
| Updates | expo-updates | 58 | Small updates | Official |
| APK choice | expo-device | 58 | Which processor the phone has | Official |
| APK splits | expo-build-properties | 58 | Builds only the two ARM types | Official |
| Updates | expo-network | 58 | "Wi-Fi only" downloads | Official |
| Look | expo-blur | 58 | Translucent bars | Official |
| Feel | expo-haptics | 58 | Light vibration | Official |
| Sharing | expo-sharing | 58 | Receive shared text and links | Official; receiving is marked experimental. Needs a native build |
| Clipboard | expo-clipboard | 58 | Copy text and invite codes | Official |
| Shortcuts | expo-quick-actions | set at install | Icon shortcuts | Used in Nudge |
| Calendar | expo-calendar | 58 | Add events | Official |
| Files | expo-file-system | 58 | Offline copies, and later the export file | Official |
| Test | jest, jest-expo, @testing-library/react-native | set by SDK | App tests | Expo preset |
| Lint | eslint, eslint-config-expo | 9, 58 | Lint | Expo preset |

Share sheet uses React Native's built-in `Share`. Exact versions will live in `bun.lock` once the app exists (T0.1).

## Usage notes and gotchas

| Library | Do | Avoid |
| --- | --- | --- |
| supabase-js | Generated types; unsubscribe realtime on leaving a screen | Service role key in the app |
| expo-secure-store | Small values only | Storing a large session without splitting it |
| expo-notifications | Create the channel before asking permission. A press that wakes the app carries the data as text in `dataString` | Testing push in Expo Go |
| expo-task-manager | Define the task in a file the entry `app/index.ts` imports | Defining it in a screen: screens load late and the press is lost |
| expo-updates | Skip in development, and never let its failure stop the APK check | |
| expo-alternate-app-icons | Honey is the built icon, the other four are aliases | |
| expo-image | Give sizes to avoid layout jumps | Loading full uploads in lists |
| react-query | One key shape per entity | Copying server data into local state |
| zod | `safeParse` model output and feeds | Casting with `as` |
| expo-calendar | Ask for the permission only when adding an event | Reading the calendar |
| react-native-svg | Draw stroked text twice, outline under fill | `paint-order`, which it lacks |

Fetch current official docs before using an API from memory.

## Open library decisions

| Need | Candidates | Blocks | Owner |
| --- | --- | --- | --- |
| Long list performance | FlatList, FlashList | T3.1 | Agent |
| APK install from inside the app (unproven) | expo-intent-launcher (asks each time), a small native module | T0.6 | Agent |
| Update host for small updates | Expo's service, own server | T0.6 | Blair |
| Emoji picker | Own small row, a picker library | T3.3 | Agent |
| App icon switching | expo-alternate-app-icons, expo-dynamic-app-icon (both MIT; SDK 58 untested) | T9.6 | Agent |

## Banned libraries

| Library | Why | Use instead |
| --- | --- | --- |
| Agent frameworks (LangGraph and similar) | Agents only return actions | `_shared` code |
| Vendor AI SDKs | One compatible endpoint | `fetch` |
| moment | Large, mutable | date-fns |
| NativeWind, react-native-paper or any UI kit | Second styling system | Theme and `StyleSheet` |
| Analytics or ad SDKs | Private app | Nothing |
