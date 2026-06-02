# Editorial Home Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home page lower sections into one cohesive editorial flow.

**Architecture:** Modify home-page HTML for richer section semantics, then update shared/home CSS for visual treatment. Keep existing finder JavaScript selectors unchanged.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node test runner, Vercel deployment.

---

### Task 1: Update Home Markup

**Files:**
- Modify: `JJ Tutorial Landing Page.html`

- [ ] Replace `.hero-proof` contents with dark editorial proof rail.
- [ ] Replace `.quick-match` inner copy/classes while preserving `data-subject-finder`, `name="level"`, `name="subject"`, `data-finder-*` hooks.
- [ ] Replace `.mobile-story` cards with care-path steps.
- [ ] Replace `.trust-proof` cards with founder-standard rows.
- [ ] Adjust `.ready-right` step markup only if needed for styling hooks.

### Task 2: Update Section CSS

**Files:**
- Modify: `JJ Tutorial Landing Page.html`
- Modify: `public/css/site-shared.css`

- [ ] Add dark proof rail styles.
- [ ] Add concierge finder styles.
- [ ] Add care path styles.
- [ ] Add founder standards styles.
- [ ] Add responsive rules for 880px and 480px breakpoints.

### Task 3: Verify

**Commands:**

```bash
npm test
node --check public/js/site-interactions.js
node --check public/js/live-tutors.js
git diff --check
```

Expected: all commands exit `0`; tests show `14 pass`.

### Task 4: Browser Check

**Checks:**
- Home at mobile width has no horizontal overflow.
- Proof rail visually matches dark hero.
- Finder still updates selected subject and WhatsApp link.
- Desktop hero flow remains balanced.

### Task 5: Commit and Deploy

**Commands:**

```bash
git add "JJ Tutorial Landing Page.html" public/css/site-shared.css docs/superpowers/specs/2026-06-02-editorial-home-flow-design.md docs/superpowers/plans/2026-06-02-editorial-home-flow.md
git commit -m "Redesign home page editorial flow"
npx --yes vercel --prod --yes
```

Expected: Vercel production deployment completes and `https://jjtlandingpage.vercel.app/` returns `200`.
