---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Paceprint launch

## Mode and build

Persuade. Single landing page for the fictional Paceprint concept, built at `src/App.tsx`. Code-led build; Vite + React + TypeScript with pnpm, self-hosted assets, no backend.

## Audience and job

Race finishers at any distance who want a keepsake of a specific race they completed. They arrive curious whether their race can become something worth framing. They need to see the live Poster, understand the offer, trust the browser-local promise, and join the waitlist.

## Primary action and success

The waitlist signup is the primary action: visible in the first viewport and repeated at the close. Success is a completed demo-only signup; no email leaves the browser. The live demo is the proof that earns the signup, not the destination.

## Proof and content

The launch opens with a fully populated half-marathon Sample Race, and a GPX upload can replace its Route. Route-derived values auto-fill when present; official Race Stats stay editable, live. No real testimonials, press logos, customer counts, or real race names are used. Sample Races are invented and labeled. The footer states that Paceprint is a concept project and no posters are currently for sale. Follow `PRODUCT.md` for product truth and `GLOSSARY.md` for Race, Route, Race Stats, Poster, and Sample Race.

## Scope and boundaries

One landing page. Below the first viewport: the live demo, how it works, examples, offer, FAQ, and closing waitlist. The demo is the next major section after the hero and stays inside the same editorial world: a working Poster preview and editable Race Stats/GPX controls, not a dashboard. Local-only; no hosting, publishing, or deployment. No analytics, cookies, or third-party runtime scripts. GPX files are processed only in the browser. Waitlist is demo-only. Illustrative offer: unframed Posters in 18×24 in, 24×36 in, and A2; from $55; frame not included; ships worldwide. WCAG 2.2 AA baseline. Never use real event names, logos, or trademarks.

## Craft bar

The user chose the category standard deliberately and named no comparator products, so the category standard itself is the bar. Execute it at full fidelity, without irony or smuggled quirk. The category's predictable opposite (loud sports energy, gimmick, or a different metaphor) is out.

## Chosen sketch

`docs/design/launch.html` — selected from the look board as **The usual**; the user gave no verbal description of the look. This file is the first-viewport contract. The build owes the responsive page, the live demo and content below the fold, and every state the static sketch skips.

## Direction contract

**THESIS:** The premium product page played straight: one framed race Poster as the single object of desire, warm editorial space around it, and an obvious waitlist. It refuses the category's usual opposite — loud athletic energy or a gimmick — and lets typography, the live Poster, and craft do the persuading.

**OWN-WORLD:** Warm cream ground, deep ink, clay accent, a muted sage, and a warm plaster wall. A transitional serif display with clay italics sets headlines and names; a quiet humanist sans sets body, labels, and controls. Thin hairline rules, square corners, outlined inputs, a dark filled primary button, a natural wood frame and its shadow, and small paper sample cards with ink route loops. No rounded-card gloss, neon, glass, or decorative gradients.

**STORY:** In one viewport the visitor understands: a race's Route and Race Stats become a framed Poster; this is what it looks like; the waitlist is open. They scroll to try the live demo with the Sample Race or their own GPX, edit stats, watch the Poster update, check the offer and concept status, and join the waitlist. They should feel the result will look considered on a wall, not that they are operating a data tool.

**FIRST VIEWPORT:** At 1440×900: a slim header with serif wordmark left, four small tracked nav links, and an outlined “Join waitlist” control right. Hero left: clay kicker, two-line serif “Your race, worth framing.” with italic clay second line, one-sentence lede, email field plus dark “Join the waitlist” button, demo-only note, and the from-$55 / unframed / sizes line. Hero right: full-height warm plaster wall with one slightly tilted framed Poster — sample race, ink route loop, runner name, stats. A thin-ruled “Recent races” strip with three small sample Poster cards closes the viewport. The waitlist form is the highest-contrast action; the framed Poster is the largest visual.

**FORM:** The category standard (the standing exit), not an ordered-list candidate; chosen on purpose from the look board as “The usual”; seed:7c33051d13955991.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
