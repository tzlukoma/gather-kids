# gatherKids agent contract

Canonical, tool-neutral operating contract for coding agents in `tzlukoma/gather-kids`.
Tool adapters (`CLAUDE.md`, `.cursor/rules/*`, `.github/copilot-instructions.md`) must point here and never override safety, environment, or escalation rules.

Human workflow: [`docs/AGENT_WORKFLOW.md`](docs/AGENT_WORKFLOW.md) · Procedures: [`.agents/skills/`](.agents/skills/)

## Stack & repo map

**Stack:** Next.js 16, React 19, TypeScript, Supabase Auth + Postgres, TanStack Query, React Hook Form + Zod, Vercel. UAT and production are separate Supabase projects. Node **22.22.2+**; dev port **9002** (not 3000).
Runtime data access is **Supabase through the DAL (`src/lib/database/`) only**. Demo/IndexedDB mode is not supported — do not revive Dexie. Canonical spec: [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md).

| Area | Location |
|------|----------|
| App router, API routes | `src/app/` |
| UI components & hooks | `src/components/`, `src/hooks/` |
| Auth, DAL, generated DB types | `src/lib/`, `src/lib/database/supabase-types.ts` |
| Remote flags (PostHog) / Env toggles | `src/lib/flags/` ([`docs/FEATURE_FLAGS.md`](docs/FEATURE_FLAGS.md)) / `src/lib/featureFlags.ts` |
| Browser analytics (PostHog) | `src/lib/analytics/browser.ts` |
| Design tokens (GatherSystem + Rule A) | [`docs/DESIGN_TOKENS.md`](docs/DESIGN_TOKENS.md) |
| Tests (Jest / Playwright) | `__tests__/`, `*.test.ts(x)` / `e2e/`, `tests/playwright/`, `e2e.config.ts` |
| Migrations, scripts, CI, docs, `/help` | `supabase/migrations/`, `scripts/`, `.github/workflows/`, `docs/`, `content/help/` |

## Decision hierarchy

Resolve routine conflicts in order without stopping:
1. Security, privacy, and environment rules in this file.
2. Explicit acceptance criteria in the assigned issue.
3. Executable repo truth (`src/`, `package.json`, tests, `.github/workflows/`).
4. Canonical docs (`docs/PRODUCT_SPEC.md`, `docs/CI_CD.md`).
5. [`.agents/skills/`](.agents/skills/) procedures.
6. Tool-specific adapters (Cursor, Claude, Codex, Copilot).
7. Historical plans, comments, and `docs/archive/`.

Follow executable truth over stale docs, note discrepancies in the PR, and escalate only when product behaviour, data interpretation, security, permissions, prod ops, architecture, or scope is materially affected.

## Workflow, worktrees, and scope

- **GitHub is the control plane** (`tzlukoma/gather-kids`, [Roadmap](https://github.com/users/tzlukoma/projects/7)). Never rely on tool-local dashboards for Thomas's input.
- **Dedicated worktree required:** Never implement, commit, or open a PR on the primary checkout (`main`). Use `.worktrees/<slug>` (or an already-isolated tool/cloud worktree — never nest). Fast start: `scripts/agent/start-ticket.sh <issue> <type/slug>`. Remove merged worktrees after PR merge.
- **Scope & limits:** One coherent issue per PR; no opportunistic refactors; stop and propose sub-issues if handwritten changes exceed ~500 lines or mix unrelated schema/auth/UI/ops. Max **two** focused CI-repair attempts, then escalate (`agent:needs-input`, Roadmap **Needs Thomas**, one structured comment mentioning `@tzlukoma`).
- **Handoff:** Conventional Commits + PR title ([`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md)). Open a **draft** PR with [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md), apply `agent:review-ready`, request `@tzlukoma`, move the **issue** to **PR Review** (`scripts/agent/move-roadmap-status.sh <issue> "PR Review"`), and **stop**.

## Verification

Prefer `npm run verify:agent` (`scripts/agent/verify-local.sh`) or targeted Jest (`npm run test:quiet -- <path>`) during iteration to keep stdout compact. Confirm every command against `package.json`.
- **PR gate (CI + local):** `npm run lint`, `npm run typecheck`, `npm test -- --passWithNoTests` (or `npm run test:quiet`), `npm run build`; plus `npm run docs:validate` for `/help`/changelog changes and DAL contract tests for DAL/schema PRs.
- **Migrations:** Timestamped `YYYYMMDDHHMMSS_name.sql` only; additive/backward-compatible; run `npm run gen:types` against **local** Supabase and commit `src/lib/database/supabase-types.ts`. Never apply migrations to UAT/production or run `gen:types:prod`.
- **Full verification matrix & CI-only `db-fk` rules:** [`.agents/skills/verify-change/SKILL.md`](.agents/skills/verify-change/SKILL.md).

## Environment boundaries

| Environment | Agent boundary |
|-------------|----------------|
| Local / disposable | Normal dev/test with synthetic data only. Local `supabase db reset` / `npm run seed:dev` allowed. |
| CI | Automated validation with dummy Supabase env vars and ephemeral Postgres. |
| Demo | Unsupported — do not revive IndexedDB/Dexie. |
| UAT | Preview/workflow validation only. No reset, reseed, migration, or mutation without explicit issue authorisation. |
| Production | No autonomous access, query, mutation, migration, seeding, reset, deploy, merge, or secret use. |

## Security, auth, PII, and feature flags

Treat guardian contacts, children, attendance, incidents, medical/allergy info, and registrations as **sensitive PII**. Roles (`ADMIN`, `MINISTRY_LEADER`, `GUARDIAN`, `VOLUNTEER`, `GUEST` in `src/lib/auth-types.ts`) currently live in client-writable `user_metadata` and RLS is incomplete — do not expand unsafe patterns or assume DB-level scoping.

- Use synthetic fixtures only; never commit, log, or screenshot real family data or secrets (`.env.local`, `.env.uat`, `SUPABASE_SERVICE_ROLE_KEY`).
- Keep UI data flowing through the DAL / React Query; do not import `@supabase/supabase-js` or `pg` outside allowed DAL/API/script paths.
- Add positive + negative auth tests for auth/role/household/ministry/RLS changes; verify guardians cannot cross households and leaders stay ministry-scoped; flag any privilege/visibility expansion.
- **PostHog remote flags (`src/lib/flags/`):** evaluate **server-only** (`import 'server-only'`), default GatherSystem keys to legacy `false`, pass opaque auth UUIDs only (never PII/email/child/household IDs), keep auth independent of flags, leave browser flag fetches disabled (`advanced_disable_feature_flags`). Never treat env toggles (`src/lib/featureFlags.ts`) as interchangeable with remote flags.

## Prohibited autonomous actions

Never: merge PRs · mark draft PRs ready-for-review or items **Done** (except explicitly authorised docs-only closure) · deploy to Vercel/UAT/prod · run UAT/prod migrations, seeds, resets, or backups · change GitHub secrets, Vercel env vars, or branch protections · access prod data/credentials · install/configure Devin · manually bump `package.json` `version` (release-please owns it).

## Skills & references

Load on demand only when relevant:

| Task | Skill / Doc |
|------|-------------|
| Start or implement an issue | [`.agents/skills/implement-ticket/SKILL.md`](.agents/skills/implement-ticket/SKILL.md) |
| Worktree lifecycle | [`.agents/skills/git-worktree/SKILL.md`](.agents/skills/git-worktree/SKILL.md) |
| Verification matrix & screenshots | [`.agents/skills/verify-change/SKILL.md`](.agents/skills/verify-change/SKILL.md) |
| Schema, SQL, or generated types | [`.agents/skills/database-migration-safety/SKILL.md`](.agents/skills/database-migration-safety/SKILL.md) |
| Remote flags / GatherSystem gating | [`.agents/skills/feature-flags/SKILL.md`](.agents/skills/feature-flags/SKILL.md) |
| Draft PR evidence & handoff | [`.agents/skills/pr-evidence/SKILL.md`](.agents/skills/pr-evidence/SKILL.md) |
| Escalate material decision | [`.agents/skills/escalate-to-human/SKILL.md`](.agents/skills/escalate-to-human/SKILL.md) |
| Claude local Playwright runner | [`.claude/skills/e2e/SKILL.md`](.claude/skills/e2e/SKILL.md) |
| Further docs | [`docs/CI_CD.md`](docs/CI_CD.md) · [`docs/REACT_QUERY_STANDARDS.md`](docs/REACT_QUERY_STANDARDS.md) · [`docs/HELP_DOCS.md`](docs/HELP_DOCS.md) · [`docs/testing.md`](docs/testing.md) · [`docs/SUPABASE_API_KEYS.md`](docs/SUPABASE_API_KEYS.md) |

> **Scope note for Next.js docs below:** Only consult `node_modules/next/dist/docs/` when modifying Next.js routing, caching, server/client boundaries, config, or middleware — skip it for routine UI, DAL, test, or doc changes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
