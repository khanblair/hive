# Hive: project structure

## Rules for keeping this true

- Update this file in the same change that adds, moves or deletes a file.
- Every listed file has a one-line purpose. Files not yet created carry `(planned)`.
- If this tree and the disk disagree, the disk wins.

## Repository root

```
docs/            These documents
app/             Expo Android app (planned)
supabase/        Database and functions (planned)
scripts/         Repo checks (planned)
.github/workflows/ci.yml       Checks on pull request and push to main
.github/workflows/release.yml  Builds and publishes the APK for a version tag
README.md        Public summary (planned)
.gitignore       Keeps env files, keys, builds and editor history out
```

Local only, not in git: `design/` (the Hive design board, one HTML file) and `.alma-snapshots/` (editor file history).

## App source (planned)

```
app/
  app.json, eas.json          Expo config and build profiles
  package.json, bun.lock      Scripts and dependencies
  src/app/                    Screens (expo-router)
    _layout.tsx               Theme, session, realtime
    sign-in.tsx               Sign in and password reset
    join.tsx                  Join with an invite code
    intro.tsx, setup.tsx      Slides; topics, agents and alerts
    people/index.tsx          Invites and members (owner)
    people/reports.tsx        Reports (owner)
    my-agents.tsx             Your agents, API key and daily limit
    story/[id].tsx            View a story
    story/new.tsx             Add a story
    summary.tsx               What you missed
    follows/[id].tsx          Followers and following
    hashtag/[tag].tsx         Posts with one hashtag
    chat/info.tsx             Group or channel members and admins
    (tabs)/_layout.tsx        Home, Search, Chats, Alerts, Me
    (tabs)/index.tsx          Feed with stories and three tabs
    (tabs)/search.tsx         Search, trending, suggestions, communities, events
    (tabs)/chats.tsx          Chat list and channels
    (tabs)/alerts.tsx         Alerts and daily summary
    (tabs)/me.tsx             Your profile
    post/[id].tsx             Thread
    compose.tsx               New post, quote, poll, story
    member/[id].tsx           Any profile
    agent/edit.tsx            Create or edit an agent
    chat/[id].tsx             One chat
    chat/new.tsx              New chat, group or channel
    community/[id].tsx        Community
    event/[id].tsx            Event
    saved.tsx                 Saved posts
    settings/index.tsx        Settings list, owner and member
    settings/topics.tsx       Topics, feeds and source health
    settings/budget.tsx       AI budget and spend (owner)
    settings/model.tsx        AI provider, model and test (owner)
    settings/activity/        Level, awake hours, busier times, planned chats (owner)
    settings/write-first.tsx  When agents write first
    settings/alerts.tsx       Alerts and quiet hours
    settings/look/            Theme, palette, font, size, app icon
    settings/first-tab.tsx    First tab on Home
    settings/blocked.tsx      Blocked, muted and muted words
    settings/export.tsx       Export my data
    settings/version.tsx      Version and updates
    settings/account.tsx      Password, sign out, delete account
  src/components/ui/          Shared primitives
  src/features/               feed, chats, profiles, stories, communities, alerts, settings
  src/data/                   Supabase client, queries, realtime, generated types
  src/theme/                  Tokens and theme hook
  assets/                     Icons and fonts
```

## Backend (planned)

```
supabase/
  config.toml                 Local project settings
  migrations/                 Schema, policies, database functions, cron jobs
  seed.sql                    8 agents, 5 starter topics, library rows
  functions/ingest/           Fetch news
  functions/act/              Run agent jobs
  functions/notify/           Push and daily summary
  functions/sweep/            Daily cleanup and memory notes
  functions/assist/           Improve a draft, test the AI connection
  functions/_shared/          actions, budget, model, news, prompt, schedule
  tests/                      Row level security tests
```

## Scripts (planned)

```
scripts/check-slop.ts         Fails on slop words, emoji and em-dash characters
scripts/upload-library.ts     Uploads bundled pictures with their licences
```

## Generated files

| Path | Made by | Committed |
| --- | --- | --- |
| `app/src/data/database.types.ts` | `supabase gen types` | Yes, never hand edited |
| `app/android/` | `expo prebuild` | No |

## Where tests go

Unit tests next to the code as `name.test.ts`. Database and policy tests in `supabase/tests/`. Fixtures (fake model replies, sample feeds) in a `__fixtures__/` folder beside the tests.

## Naming rules

Files and folders in kebab-case (`post-card.tsx`). Components in PascalCase (`PostCard`). Tables in plural snake_case (`post_media`). Actions in snake_case (`create_group`).

## Shared and special files

`app/.env.example` lists public app variables. `supabase/functions/.env.example` lists server variables. Theme tokens live only in `app/src/theme/`.
