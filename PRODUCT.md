# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript with pnpm, hand-written CSS using design tokens, and inline SVG for the Poster. Static local build with no backend.

## Users

Race finishers at any distance who want a keepsake of a specific race they completed. The site speaks to those runners directly; gift buyers and running clubs are not target audiences.

## Product Purpose

Paceprint is a fictional concept product that turns one completed Race's Route and Race Stats into a personalized Poster worth framing. Paper is Paceprint's launch website: it makes the concept tangible through a live, browser-local demo and asks visitors to join the waitlist. Success is a completed waitlist signup; there is no real ordering, payment, or fulfillment.

## Positioning

One completed Race becomes one Poster in a single signature composition. The product proves itself with a live demo that renders the visitor's own GPX Route in the browser, with no account and no server upload; the value is shown with real route geometry rather than a static mockup.

## Operating Context

The site is a local-only, single-page web experience that is not hosted or published. A visitor evaluates Paceprint in a browser, starting from a preselected Sample Race and optionally loading a GPX file, then edits Race Stats and sees the Poster update live. The waitlist is part of the concept and does not send or store email addresses. No launch date, notification system, real ordering, payment, print fulfillment, or other backend service exists.

## Capabilities and Constraints

- One Race produces one Poster in one signature composition; there is no template or style picker.
- A Poster shows the runner's name, race name, date, location, Route, and Race Stats: distance, finish time, pace, elevation gain, overall placement, and age-group placement. Date, location, and all Race Stats are optional and omitted when absent; runner name, race name, and Route are required.
- The demo starts with a fully populated half-marathon Sample Race. A GPX file can replace the Sample Race's Route and supplies route-derived values when present; official Race Stats stay editable. GPX is the only external input, with no service connections or accounts.
- Race Stats are shown in kilometres or miles, defaulting to miles.
- GPX parsing and Poster rendering happen entirely in the browser; files are never uploaded or persisted. The demo is preview-only: no download, save, share link, or persistence.
- The waitlist asks for an email, validates in the browser, shows a local success state, and never sends or stores the address.
- The runtime is self-contained: first-party code and self-hosted assets only, with no cookies, analytics, or third-party scripts.
- English-only with USD pricing and worldwide shipping assumed. The concept offers unframed Posters in 18×24 in, 24×36 in, and A2, with an illustrative “From $55” price anchor and “Frame not included.”
- The site identifies itself as a concept project with no posters currently for sale. No fabricated proof or real race identities are used: no testimonials, press logos, waitlist counts, real event names, logos, or trademarks. Sample Races and gallery Races are invented.
- The site stays local-only: no hosting, publishing, or deployment workflow.
- Undecided: brand voice; exact print materials and fulfillment details; launch timing.
- Terminology follows `GLOSSARY.md`: Race, Route, Race Stats, Poster, Sample Race.

## Brand Commitments

- Name: Paceprint.
- No existing logo, typeface, palette, or brand voice rules.
- Required concept disclosure: “Paceprint is a concept project; no posters are currently for sale.”
- No fabricated social proof.
- Sample Races and gallery Races use invented races, never real event names, logos, or trademarks.
- Posters are unframed.
- Visual direction: the category-standard, convention-forward presentation is a deliberate standing preference for Paceprint; execute the chosen look at full fidelity rather than replacing it with a novel metaphor or gimmick.

## Evidence on Hand

No real testimonials, press, customer counts, waitlist data, real race data, or brand assets exist. Only invented Sample Races and generated sample Posters may be used, clearly as illustrative content; nothing should be presented as real customer evidence.

## Product Principles

1. **One Race, one Poster.** Every Poster comes from a single completed Race's Route and Race Stats in one signature composition; no collections, training runs, or template variants.
2. **Show the product; invent no proof.** The live demo and invented Sample Races are the only proof; no testimonials, press logos, counts, or real race identities.
3. **Keep runner data on the device.** GPX files and waitlist emails stay in the browser; privacy is structural, not just promised.
4. **Be honest about the concept.** The concept notice, illustrative offer, and no-ordering reality must match every claim on the site.
5. **Serve race finishers.** The site is for runners preserving a specific race they completed, not generic fitness tracking or gift shopping.

## Accessibility & Inclusion

WCAG 2.2 AA baseline. The demo must be keyboard-operable, with visible focus, labelled controls, sufficient contrast, and reduced-motion support; verify with automated and manual checks.
