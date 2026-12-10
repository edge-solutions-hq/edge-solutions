# Ban code comments

## Context

Comments drift from the code, restate what the code already says, or excuse a shortcut that then spreads. Decisions worth keeping were scattered across comments where nobody would find them.

## Decision

Code comments are banned in every tracked file the check can read: JS and TS (including JSX and TSX), CSS, YAML, TOML, shell, SQL and Docker files. Express intent through names (variables, functions, small components) instead. Record a non-obvious decision as an ADR in `docs/adr/`, or in the owning doc listed in `WEBSITE.md`.

The `comments` check from [checks-not-prompts](https://github.com/edge-solutions-hq/checks-not-prompts), pinned in `web/package.json`, enforces it as part of `pnpm run lint`; its settings are in `checks-not-prompts.json`. Machine-read comments stay allowed: lint, TypeScript, coverage and bundler directives, shebangs, and the `# vX.Y.Z` tags after SHA-pinned actions, which Dependabot reads. Text after a directive is a comment too; `directiveProse` in `checks-not-prompts.json` caps it per file, and the cap must match, so it only goes down.

On pull requests, CI also runs the `ignore-markers` check from the same repo, which refuses a change that adds a lint, type or test ignore marker, and its `copies` check, which refuses a change that copies code already elsewhere (scans in `checks-not-prompts.json`).

## Consequences

JSON, Markdown and MDX are not checked. Keep them free of text that restates their content.
