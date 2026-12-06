# AGENTS.md

## Project

- Public website for Edge Solutions: `edge-solutions.be`.
- Main app: `web/`, a Next.js App Router site (TypeScript, Tailwind CSS, MDX content, FR/EN/NL routes, analytics, a Resend-backed contact form).
- `resources/` holds Gil's personal source material, usable for truthful bios or experience wording.

## Docs To Read

- `WEBSITE.md` first: the website work entrypoint, its rules, and the source-of-truth order for every owner doc (positioning, design, architecture, analytics, stack, ADRs).
- `docs/tech-stack.md` for commands, the Node.js version and environment keys. Run commands from `web/` with pnpm (or `corepack pnpm`).
- `docs/architecture.md` before moving code between modules: it names the owner of each concern.
- `CODING_STANDARDS.md` before reviewing a change.

## Where Copy Lives

- Routes: `web/src/app/[locale]/...`, always locale-prefixed (`fr` default, `en`, `nl`).
- Service pages: `web/src/content/{locale}/services/{slug}.mdx`.
- UI strings: `web/messages/{locale}.json`.

## Working Rules

- Finish code changes with the full gate, `cd web && pnpm run check`. For docs-only edits, run targeted checks instead.
- Keep secret values out of output and commits. Gitleaks and the Claude Code secret guard in `.claude/` enforce this (see "Secret Scanning" in `docs/tech-stack.md`).
- Public claims use only approved sources and assets, as listed in `WEBSITE.md` and the asset authority registry.
- Name the code instead of commenting it; lint rejects comments. Record non-obvious decisions in an ADR or the owning doc (`docs/adr/0005-ban-code-comments.md`).
- Change durable direction in its owning doc, then point other files to it.

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `edge-solutions-hq/edge-solutions`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage label vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.
