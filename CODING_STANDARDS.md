# Coding Standards

Read during review. Each rule is a judgement call; the checks below already enforce the mechanical ones, so a review skips them:

- Code comments: ESLint `edge-comments/no-comments` (`docs/adr/0005-ban-code-comments.md`).
- Secrets: gitleaks in CI and pre-commit, plus the Claude Code secret guard.
- Lint, types, unit, HTTP, browser and SEO checks: `pnpm run check` in `web/`, run by CI.

## Module Ownership

- Route files and UI surfaces stay thin. Logic sits with the owner `docs/architecture.md` names for it, and callers use that owner instead of rebuilding it: localized URLs, hreflang, metadata and JSON-LD come from `web/src/lib/site/seo.ts`; service order, slugs and paths come from `web/src/lib/offer/offer-tracks.ts`.
- A new concern that spans files gets an owner row in `docs/architecture.md` in the same change.
- Names follow the vocabulary of the owning doc (`docs/positioning.md` for offers and audience, `docs/architecture.md` for modules, `GLOSSARY.md` once it exists).

## Public Copy

- Shared public copy and layout keep FR/EN/NL parity, authored in French first, unless the task is scoped as French-only.
- Copy follows the Copywriting Guardrails in `docs/positioning.md` and the claim limits in `WEBSITE.md`.
- Analytics event names and placements match `docs/analytics/conversion-event-taxonomy.md`.

## Tests

- Tests exercise behaviour through a module's public interface, so a refactor that keeps behaviour keeps them green.
- A test reads source files as text only to guard a rule no behaviour can show, such as a module boundary.

## Docs

- Each fact has one owning doc; other files point to it.
- Docs name a folder or a rule instead of a count that drifts, such as "five pages".
- A decision that is hard to reverse, surprising without context and the result of a real trade-off gets an ADR in `docs/adr/`.
