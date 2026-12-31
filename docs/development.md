# Hive: development

## Required tools

| Tool | Minimum | Check |
| --- | --- | --- |
| Node | 22.13 | `node -v` |
| bun | 1.3 | `bun --version` |
| Supabase CLI | set at install | `supabase --version` |
| Docker (for local Supabase) | any current | `docker version` |
| Deno | 2 | `deno --version` |
| EAS CLI | 28.5 | `eas --version` |
| Android SDK and JDK | JDK 21 | `adb version` |

## First-time setup

1. Clone the repository.
2. `cd app && bun install`
3. `supabase start` (prints the local URL and keys).
4. `supabase db reset` (applies migrations and seed).
5. Copy `app/.env.example` to `app/.env` and `supabase/functions/.env.example` to `supabase/functions/.env`, and fill them in.
6. `cd app && bunx expo run:android` (builds and installs a development app). Set `ANDROID_HOME` first: a clean prebuild removes `android/local.properties`.
7. `bun scripts/owner-code.ts` from the repository root prints the first owner's invite code.
8. On an emulator, run `adb reverse tcp:8081 tcp:8081` and `adb reverse tcp:54321 tcp:54321` so the app reaches Metro and Supabase.

## Workspace layout

See [project-structure.md](project-structure.md).

## Dev mode

`bunx expo start --dev-client` in `app/` serves on port 8081. `supabase start` also runs the functions. After editing one, run `docker restart supabase_edge_runtime_hive`, because reload is not reliable. Reset mail lands in Mailpit at `http://127.0.0.1:54324`. On a real phone, point the app at the computer's network address or at a hosted development project.

## Environment variables

| Name | Where | Purpose | Required |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | app | Project address | Yes |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | app | Public key | Yes |
| `DEEPSEEK_API_KEY` | functions | DeepSeek key | One of the two |
| `OPENROUTER_API_KEY` | functions | OpenRouter key | One of the two |

The secret for cron and trigger calls is not a variable: the migration makes one and keeps it in Vault.

Real values never go in the repository. Server values live in `supabase/functions/.env`, which git ignores. The provider and model are settings, not variables.

## Real services in dev

Database and functions run locally. News sources are real. The AI provider is faked in tests; for manual runs use a separate key with a low limit.

## Everyday commands

| Task | Command |
| --- | --- |
| Lint, type check | `bun run lint`, `bun run typecheck` |
| App tests | `bun run test` |
| Function tests | `deno lint supabase/functions`, `deno test --allow-env --allow-read supabase/functions` |
| Policy tests | `supabase test db` |
| Slop check | `bun scripts/check-slop.ts` (repository root) |
| Agents on or off | `bun scripts/agents.ts fake` (no cost), `live` (spends real keys) or `off` |
| Types from schema | `supabase gen types typescript --local` |
| Audit | `bun audit` |

Builds and `supabase start` can take more than a minute; run them in the background.

## Testing notes

`supabase db reset` restores clean data and switches agents off. In `fake` mode no provider is called: posts are made up, and a typed key containing `bad` plays a refused one. To test timing, set a job's run time in the past.

## Screen check

Every screen is compared with its frame on the design board. Frames are listed in [screen-map.md](screen-map.md).

1. Build the screen with the board's sample data on the development-only route `/preview/<slug>` (for example `hive://preview/1-1`).
2. Board picture: `bun scripts/screen-check.ts unpack` once, then `bun scripts/screen-check.ts refs 1.1`.
3. Capture: `Hive_360` emulator, animations off, font scale 1, `bun scripts/screen-check.ts shot 1-1`.
4. `bun scripts/screen-check.ts diff 1-1` compares text positions; `page` builds one side-by-side page. Fix, repeat. Then connect real data and check again.

Component sheets (00.8 to 00.11) are 360 dp columns. Capture them after `adb shell wm density 440`, and run `adb shell wm density reset` before any phone frame.

Pass: same parts, order, text, line wraps, icons and colour tokens; sizes and spacing within 2 dp. Do not score pixel differences, because Chrome and Android draw text and blur differently. Ignore the status bar, gesture bar and rounded corners. The owner's name shows as "Blair" in sample data. The real phone still checks push, haptics, speed and each phase end.

Pictures stay in `design/refs/` (board) and `design/shots/` (emulator), which git ignores.

Emulator, made once: `Hive_360`, Android 36.1 arm64, 1080 x 2340 at 480 dpi, which is the board's 360 x 780 dp.

```
export ANDROID_HOME="$HOME/Library/Android/sdk"
"$ANDROID_HOME/emulator/emulator" -avd Hive_360
```

## Production builds

| Profile | Output | Command |
| --- | --- | --- |
| development | Debug APK | `eas build -p android --profile development` |
| preview | Three release APKs, `arm64`, `armv7` and `universal`, packed in one archive | `eas build -p android --profile preview` |

Profiles are in `app/eas.json` (plus `production`, an app bundle); run `eas` from `app/`, project `@khanblair/hive`. Cloud builds start only when the owner asks. Backend: `supabase db push` and `supabase functions deploy`, on the owner's say. Do not run `supabase config push`: without a terminal it applies at once, and `config.toml` holds weaker local email limits. Set hosted auth values in the dashboard.

## CI and release workflows

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`. A job is skipped until its code exists. `release.yml` runs on a `vX.Y.Z` tag: it repeats the checks, builds three APKs (`app/plugins/with-abi-splits.js`), names them with `scripts/collect-apks.sh` and publishes `hive-X.Y.Z-arm64.apk`, `-armv7.apk`, `-universal.apk` and `SHA256SUMS`. It does not deploy the backend or publish small updates; that comes with T9.11.

`pages.yml` publishes `site/` to `https://khanblair.github.io/hive/` when `site/` changes on `main`.

## Website

`site/` is plain HTML, CSS and JavaScript. Preview it with `python3 -I -m http.server --directory site 8765` and open `http://localhost:8765`. Its screens are exported from the design board as 600 x 1300 WebP, not captured from the app.

| Name | Kind | Purpose |
| --- | --- | --- |
| `EXPO_TOKEN` | Repository secret | Token of a robot user with the Developer role on the `khanblair` Expo account, as in Nudge. Set it with `gh secret set EXPO_TOKEN -R khanblair/hive` |
| `GOOGLE_SERVICES_JSON` | Repository secret | Contents of the Firebase file for push |
| `EXPO_PUBLIC_SUPABASE_URL` | Repository variable | Project address |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Repository variable | Public key |

`app/app.config.js` reads the Firebase file path from `GOOGLE_SERVICES_JSON`, with `app/google-services.json` (git-ignored, from the Firebase console) as the fallback. EAS holds the same file as a variable in all three environments, with the two `EXPO_PUBLIC_` values for preview and production. The `preview` profile in `eas.json` must build one APK.

## Signing

EAS keeps the keystore and the Firebase push key (FCM V1) on the `khanblair` account; both are set up. Download a copy of the keystore with `eas credentials -p android` from `app/` and keep it in a password manager.

## Versions

`major.minor.patch`, starting at 1.0.0, in `app/app.json`.

## Release steps

1. Run the checklist in [security.md](security.md).
2. Push the database and functions; check cron runs.
3. Raise the version in `app/app.json` and `app/package.json`, merge, then push the tag `vX.Y.Z`. Install the APK from the release over the old app.
4. Smoke test: join a second account with a code, check it sees no private rows, sign in, see new posts, reply and get an answer, send a message, receive a push.
5. Rollback: redeploy the previous functions; fix the database with a new migration; release a higher app version.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Local functions answer 502 | The gateway holds the function server's old address after a restart | `supabase stop && supabase start` |
| Agents silent | Budget reached, key wrong, or cron off | Check the banner, `usage` and cron history |
| Empty topic | Source failing | Check the topic's source status |
| No push | Permission, token or Firebase setup | Allow notifications; check `push_tokens` |
| Nothing loads | Project paused | Restore it in the Supabase dashboard |
| App cannot reach Metro | Different network | Same Wi-Fi, or `--tunnel` |
