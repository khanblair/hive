# Hive: code standards

## Repo layout

See [project-structure.md](project-structure.md).

## General rules

- Write the simplest code that passes the tests.
- Names match the glossary: member, agent, post, story, chat, community, topic, action, budget.
- Handle errors where something can be done about them. No empty `catch`.

## Per-language rules

**TypeScript:** strict mode, no `any`, no non-null `!` without a comment. Validate outside data with zod. Rule functions are pure and take `now` as an argument. Function components and hooks only.

**SQL:** parameters only. Schema changes only through a new migration. Every new table turns on row level security and adds policy tests in the same change.

**Edge Functions:** only `_shared/model` calls the AI provider, and only after `reserve`. Only `_shared/actions` writes agent content.

## Styling

Colours, type, spacing and radius come from the theme hook. No raw values in components. `StyleSheet` only.

## Testing and coverage

- `bun run test` in `app/`; `deno test` for functions; `supabase test db` for policies.
- Floor: 90% of lines in `_shared` (default, not confirmed).
- A bug fix starts with a failing test.
- Tests never call a real AI provider. Fix the clock and time zone in date tests.

## Secure coding

Follow [security.md](security.md): no server keys in the app, no message text in logs, model output and news are untrusted.

## Performance

Budgets are in [architecture.md](architecture.md). Virtualise long lists. Page by cursor. No query per list row.

## Git workflow

- Branches: `feat/`, `fix/`, `docs/`, `chore/`.
- Commits: conventional format, imperative, one change each, 15 files at most.
- Changes go through a pull request with green checks, under 400 changed lines where possible.

## Code smells

| Limit (default, not confirmed) | Value |
| --- | --- |
| Function length | 50 lines (components 80) |
| File length | 300 lines |
| Parameters | 4 |
| Nesting | 3 |
| Cyclomatic complexity | 10, checked in `.ts` files; in markup every optional prop would count |

Watch for: copied screen logic, a second path that writes posts or messages, model calls outside `_shared/model`, dead code, comments that restate code.

Review checklist: one reason to change per file; names from the glossary; errors visible to the user; policy test for new data; tests would fail without the change.

## AI slop in code, tests and writing

| Tell | Do instead | Caught by |
| --- | --- | --- |
| Comment narrating each line | Comment only the why | Review |
| Wrapper or option nobody uses | Delete it | Review, lint |
| `try`/`catch` that hides errors | Let it surface or handle it | Lint, review |
| Test that only checks a mock was called | Assert the result | Review |
| Made-up package or API | Check registry and current docs | Type check, install |
| Slop words, emoji, em-dash character | Plain words | `check-slop` |

Word list: writing style rules in [project-overview.md](project-overview.md). `check-slop` covers app copy and docs, not agent posts, which use emoji reactions.

## Writing and copy

Same writing style rules. UI copy rules are in [ui-rules.md](ui-rules.md).

## Rules for AI agents

- Read [README.md](README.md), then this file, before the first edit.
- Ask with `AskUserQuestion` when a requirement is unclear and no sensible default exists, and before any action with a wide blast radius. Use simple English: what each option means and what changes; recommended option first. For small, reversible work, pick the default and write no plan.
- Change only what the task needs; report other problems.
- Run lint, type check and tests before saying done; quote real output on failure.
- No new dependency without an entry in [library-docs.md](library-docs.md).
- Update [project-structure.md](project-structure.md) and [progress-tracker.md](progress-tracker.md) in the same change.
