# Paper

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage role names, plus the Factory area, priority and type labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Project constraints

- The site is local-only: run and verify it locally, and keep CI check-only with no publish step.
- GPX files are processed only in the browser; never upload or persist them.
- The waitlist is demo-only: validate in the browser, show a local success state, and send or store nothing.
- The runtime is self-contained: first-party code and self-hosted assets only, with no cookies, analytics, or third-party scripts.
- The live demo and invented Sample Races are the only proof on the page: no testimonials, press logos, or waitlist counts.
- Gallery and Sample Races use invented races, never real event names, logos, or trademarks.
- Accessibility baseline: WCAG 2.2 AA, including keyboard operation, visible focus, labelled controls, sufficient contrast, and reduced-motion support.

## Subagents

Set every subagent's `reasoning_effort` to `medium`.
