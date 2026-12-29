# Hive: development

Nothing is built yet. Commands below are planned and must be corrected once the project exists.

## Required tools

| Tool | Minimum | Check |
| --- | --- | --- |
| Node | 22.13 | `node -v` |
| bun | 1.3 | `bun --version` |
| Supabase CLI | set at install | `supabase --version` |
| Docker (for local Supabase) | any current | `docker version` |
| Deno | set at install | `deno --version` |
| EAS CLI | 28.5 | `eas --version` |
| Android SDK and JDK | JDK 21 | `adb version` |

## First-time setup

1. Clone the repository.
2. `cd app && bun install`
3. `supabase start` (prints the local URL and keys).
4. `supabase db reset` (applies migrations and seed).
5. Copy both `.env.example` files and fill them in.
6. `npx expo run:android` (builds and installs a development app).

## Workspace layout

See [project-structure.md](project-structure.md).

## Dev mode

`bunx expo start --dev-client` in `app/` serves on port 8081. `supabase functions serve` runs the functions locally. On a real phone, point the app at the computer's network address or at a hosted development project.

## Environment variables

| Name | Where | Purpose | Required |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | app | Project address | Yes |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | app | Public key | Yes |
| `AI_BASE_URL` | functions | Provider address | Yes |
| `AI_API_KEY` | functions | Provider key | Yes |
| `FUNCTION_SECRET` | functions, Vault | Allows cron and trigger calls | Yes |
| `EXPO_ACCESS_TOKEN` | functions | Sending push | For push |

Real values never go in the repository.

## Real services in dev

Database and functions run locally. News sources are real. The AI provider is faked in tests; for manual runs use a separate key with a low limit.

## Everyday commands (planned)

| Task | Command |
| --- | --- |
| Lint, type check | `bun run lint`, `bun run typecheck` |
| App tests | `bun run test` |
| Function tests | `deno test supabase/functions` |
| Policy tests | `supabase test db` |
| Slop check | `bun scripts/check-slop.ts` (repository root) |
| Types from schema | `supabase gen types typescript --local` |
| Audit | `bun audit` |

Builds and `supabase start` can take more than a minute; run them in the background.

## Testing notes

`supabase db reset` restores clean data. A fake model returns fixture replies. To test timing, set a job's run time in the past.

## Production builds

| Profile | Output | Command |
| --- | --- | --- |
| development | Debug APK | `eas build -p android --profile development` |
| preview | Release APK for the phone | `eas build -p android --profile preview` |

Cloud builds start only when the owner asks. Backend: `supabase db push` and `supabase functions deploy`, on the owner's say.

## CI and release workflows

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`. A job is skipped until its code exists. `release.yml` runs on a `vX.Y.Z` tag: it repeats the checks, builds the APK and publishes it with `SHA256SUMS`. It does not deploy the backend or publish small updates; that comes with T9.11.

| Name | Kind | Purpose |
| --- | --- | --- |
| `EXPO_TOKEN` | Repository secret | Token of a robot user on the `khanblair` Expo account |
| `GOOGLE_SERVICES_JSON` | Repository secret | Contents of the Firebase file for push |
| `EXPO_PUBLIC_SUPABASE_URL` | Repository variable | Project address |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Repository variable | Public key |

The app config must read the Firebase file path from `GOOGLE_SERVICES_JSON`, with `./google-services.json` as the fallback. The `preview` profile in `eas.json` must build one APK.

## Signing

EAS creates and keeps the keystore on the `khanblair` account. Keep a copy in a password manager. Push needs a Firebase project and its credentials added to EAS.

## Versions

`major.minor.patch`, starting at 1.0.0, in `app/app.json`.

## Release steps

1. Run the checklist in [security.md](security.md).
2. Push the database and functions; check cron runs.
3. Raise the version in `app/app.json`, merge, then push the tag `vX.Y.Z`. Install the APK from the release over the old app.
4. Smoke test: join a second account with a code, check it sees no private rows, sign in, see new posts, reply and get an answer, send a message, receive a push.
5. Rollback: redeploy the previous functions; fix the database with a new migration; release a higher app version.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Agents silent | Budget reached, key wrong, or cron off | Check the banner, `usage` and cron history |
| Empty topic | Source failing | Check the topic's source status |
| No push | Permission, token or Firebase setup | Allow notifications; check `push_tokens` |
| Nothing loads | Project paused | Restore it in the Supabase dashboard |
| App cannot reach Metro | Different network | Same Wi-Fi, or `--tunnel` |
