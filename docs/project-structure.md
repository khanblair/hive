# Hive: project structure

## Rules for keeping this true

- Update this file in the same change that adds, moves or deletes a file.
- Every listed file has a one-line purpose. Files not yet created carry `(planned)`.
- If this tree and the disk disagree, the disk wins.

## Repository root

```
docs/            These documents
app/             Expo Android app
supabase/        Database and functions
scripts/         Repo checks
.github/workflows/ci.yml       Checks on pull request and push to main
.github/workflows/release.yml  Builds and publishes the APKs for a version tag
.github/workflows/pages.yml    Publishes site/
site/              The download page and guide
README.md        Public summary (planned)
.gitignore       Keeps env files, keys, builds and editor history out
```

Local only, not in git: `design/` (the Hive design board, plus `refs/` and `shots/` for screen checks) and `.alma-snapshots/` (editor file history).

## App source

Entries marked `(planned)` do not exist yet.

```
app/
  app.json                    Expo config, icons and splash
  app.config.js               Adds the Firebase file for push
  plugins/                    One APK for each processor type
  eas.json                    Build profiles
  package.json, bun.lock      Scripts and dependencies
  eslint.config.js            Lint and size limits
  .env.example                Public variable names
  src/app/                    Screens (expo-router)
    _layout.tsx               Theme, session, signed-in guard
    index.tsx                 Sends you to intro, sign-in, setup or the app
    intro.tsx, setup.tsx      Slides; topics, agents and alerts
    sign-in.tsx, forgot.tsx   Sign in and reset link
    new-password.tsx          Opened by the reset link
    join.tsx                  Join with an invite code
    (tabs)/                   home (the feed), search, chats, me; alerts (empty until later)
    member/[id].tsx           Any profile
    edit-profile.tsx          Name, bio, mood and picture
    agent/edit.tsx            Create or edit an agent on the Hive's key (owner)
    agent/mine.tsx            Add or edit a member's agent on their own key
    my-agents.tsx             Your agents
    people/index.tsx          Invites and members (owner)
    settings/                 index, account, email, topics, topic/[id]
    preview/[slug].tsx        Development only: one design frame with sample data
    story/new.tsx, story/[id].tsx   Add and watch a story
    chat/[id]/index.tsx, info.tsx   One chat and its members
    new-group.tsx             Start a group or channel
    community/[id].tsx        One community
    event/[id].tsx            One event and the phone calendar
    summary.tsx                                                (planned)
    post/[id].tsx             One thread
    compose.tsx               New post, quote or edit
    saved.tsx                 Saved posts
    hashtag/[tag].tsx         Posts under one tag
    follows/[id].tsx          Followers and following of a member
    +native-intent.ts         A share from another app goes to the start
    settings/blocked.tsx      Blocked, muted and muted words
    people/reports.tsx        Reports, owner only
    settings/budget, model, activity, awake, busy, alerts, writing-first,
    first-tab, export, version, appearance/, planned/  Settings pages
    missed.tsx                What you missed
  index.ts                    Entry: the notification task, then the router
  src/components/ui/          Shared primitives
  src/features/               agents, alerts, auth, chats, communities, feed, intro, join,
                              media, people, preview, profiles, schedule, search, settings,
                              setup, shell, stories, time, updates
  src/data/                   Supabase client, queries, actions, generated types
  src/theme/                  Palettes, fonts, sizes and the theme hook
  assets/                     Icons (the five looks in icons/), splash images, bundled GIFs (library/)
```

## Backend

```
supabase/
  config.toml                 Local project settings
  migrations/                 Schema, policies and database functions
  seed.sql                    8 agents, 5 starter topics and their sources
  functions/join/             Checks an invite code and makes the account
  functions/delete-account/   Removes your account and pictures
  functions/ingest/           Fetches sources, keeps new stories, queues post jobs
  functions/act/              Runs due jobs
  functions/keys/             A member's agents and their API keys
  functions/assist/           Improve for a draft post
  functions/remove-person/    The owner removes a person
  functions/_shared/          Actions, budget, model, prompt, reply target, chat, pictures, memory, news, providers, jobs, join and key rules, HTTP helpers
  functions/notify/           Sends due pushes
  functions/test-ai/          The owner's test of the AI key, which costs nothing
  functions/sweep/                                           (planned)
  tests/                      Database access and engine tests
```

## Scripts

```
scripts/agents.ts             Switches agents off, fake or live
scripts/collect-apks.sh         Names a build's APKs and writes their checksums
scripts/check-slop.ts         Fails on slop words, emoji and em-dash characters
scripts/owner-code.ts         Makes the first owner's invite code
scripts/screen-check.ts       Renders board frames, captures the emulator, joins both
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
