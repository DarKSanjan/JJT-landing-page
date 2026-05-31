# Mobile Trust SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the live JJ Tutorial site work cleanly on mobile, add parent-facing trust proof, add a lightweight subject finder, and add SEO discovery basics.

**Architecture:** Keep the existing static HTML plus Express server. Add one shared CSS file for responsive/mobile overrides and one shared browser script for mobile navigation plus finder behavior; wire those into the three pages without migrating frameworks. Add static SEO files and inline metadata/JSON-LD so Vercel can serve everything through the current `server.js` route.

**Tech Stack:** Plain HTML/CSS/JavaScript, Node.js, Express, Vercel Node build, Node test runner.

---

## File Structure

- Create `public/css/site-shared.css`: shared responsive overrides, mobile nav, proof/finder/trust sections, reduced-motion handling.
- Create `public/js/site-interactions.js`: mobile menu behavior, finder mapping, WhatsApp prefill helpers, CommonJS exports for tests.
- Create `test/siteInteractions.test.js`: unit tests for finder and WhatsApp helper behavior.
- Create `robots.txt`: public crawler policy.
- Create `sitemap.xml`: public sitemap for the three page URLs.
- Modify `JJ Tutorial Landing Page.html`: metadata, shared assets, mobile nav markup, hero proof strip, finder, trust block, mobile story fallback, reduced-motion-safe book init.
- Modify `Subjects.html`: metadata, shared assets, mobile nav markup, subject anchors/data attributes, finder-aware CTA targets.
- Modify `Tutors.html`: metadata, shared assets, mobile nav markup, image accessibility/loading alignment.
- Modify `public/js/live-tutors.js`: add image alt/loading attributes and keep existing API fallback behavior.
- Modify `vercel.json`: include root SEO files in the Vercel function bundle.

## Task 0: Protect Current Working Tree

**Files:**
- Inspect only: repository working tree

- [ ] **Step 1: Check current status**

Run:

```bash
git status --short
```

Expected: output may include existing modifications in `Tutors.html`, `public/js/live-tutors.js`, and `src/tutors/normalizeTutor.js`. Preserve them; do not reset or overwrite unrelated user work.

- [ ] **Step 2: Inspect relevant diffs before editing**

Run:

```bash
git diff -- Tutors.html public/js/live-tutors.js src/tutors/normalizeTutor.js | sed -n '1,220p'
```

Expected: review shows current local changes. Continue only after noting what changed so implementation merges with those edits.

## Task 1: Shared Interaction Helpers

**Files:**
- Create: `test/siteInteractions.test.js`
- Create: `public/js/site-interactions.js`

- [ ] **Step 1: Write failing tests**

Create `test/siteInteractions.test.js` with:

```js
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildWhatsAppUrl,
  findSubjectTarget,
  normalizeSubjectKey
} = require('../public/js/site-interactions');

test('normalizes subject keys for finder lookups', () => {
  assert.equal(normalizeSubjectKey('Computer Science'), 'computer-science');
  assert.equal(normalizeSubjectKey('Chinese · 华文'), 'chinese');
  assert.equal(normalizeSubjectKey('Art & Design'), 'art-design');
});

test('finds subject targets for supported level and subject pairs', () => {
  assert.deepEqual(findSubjectTarget('O-Level', 'Chemistry'), {
    subjectKey: 'chemistry',
    subjectLabel: 'Chemistry',
    level: 'O-Level',
    subjectUrl: 'Subjects.html#subject-chemistry',
    tutorUrl: 'Tutors.html'
  });

  assert.deepEqual(findSubjectTarget('PSLE', 'Mathematics'), {
    subjectKey: 'mathematics',
    subjectLabel: 'Mathematics',
    level: 'PSLE',
    subjectUrl: 'Subjects.html#subject-mathematics',
    tutorUrl: 'Tutors.html'
  });
});

test('falls back to subjects page when level subject pair is unsupported', () => {
  assert.deepEqual(findSubjectTarget('PSLE', 'Economics'), {
    subjectKey: 'economics',
    subjectLabel: 'Economics',
    level: 'PSLE',
    subjectUrl: 'Subjects.html',
    tutorUrl: 'Tutors.html'
  });
});

test('builds encoded WhatsApp URL with selected level and subject', () => {
  const url = buildWhatsAppUrl({ level: 'O-Level', subject: 'Chemistry' });

  assert.equal(
    url,
    'https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20O-Level%20Chemistry.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F'
  );
});

test('builds default WhatsApp URL without finder selections', () => {
  const url = buildWhatsAppUrl({});

  assert.equal(
    url,
    'https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F'
  );
});
```

- [ ] **Step 2: Run tests to verify failure**

Run:

```bash
node --test test/siteInteractions.test.js
```

Expected: FAIL with `Cannot find module '../public/js/site-interactions'`.

- [ ] **Step 3: Implement shared browser/helper script**

Create `public/js/site-interactions.js` with:

```js
(function (root, factory) {
  const api = factory(root);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  root.JJTSite = api;

  if (root.document) {
    root.document.addEventListener('DOMContentLoaded', () => api.init(root.document));
  }
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const WHATSAPP_NUMBER = '6598624677';
  const DEFAULT_MESSAGE = 'Hi JJ Tutorial, I would like to enrol. Could you help me get started?';

  const SUBJECTS = {
    english: {
      label: 'English',
      levels: ['PSLE', 'O-Level', 'A-Level GP', 'IGCSE'],
      subjectUrl: 'Subjects.html#subject-english'
    },
    'english-literature': {
      label: 'English Literature',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-english-literature'
    },
    chinese: {
      label: 'Chinese · 华文',
      levels: ['PSLE', 'O-Level', 'A-Level H1'],
      subjectUrl: 'Subjects.html#subject-chinese'
    },
    chemistry: {
      label: 'Chemistry',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-chemistry'
    },
    biology: {
      label: 'Biology',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-biology'
    },
    physics: {
      label: 'Physics',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-physics'
    },
    mathematics: {
      label: 'Mathematics',
      levels: ['PSLE', 'O-Level E/A', 'A-Level H2'],
      subjectUrl: 'Subjects.html#subject-mathematics'
    },
    'computer-science': {
      label: 'Computer Science',
      levels: ['O-Level', 'A-Level H2', 'IB CS'],
      subjectUrl: 'Subjects.html#subject-computer-science'
    },
    geography: {
      label: 'Geography',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-geography'
    },
    history: {
      label: 'History',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-history'
    },
    economics: {
      label: 'Economics',
      levels: ['A-Level H1', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-economics'
    },
    'art-design': {
      label: 'Art & Design',
      levels: ['O-Level', 'A-Level H2', 'IB VA'],
      subjectUrl: 'Subjects.html#subject-art-design'
    }
  };

  function normalizeSubjectKey(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/·.*$/u, '')
      .replace(/&/g, ' ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function buildWhatsAppUrl(selection = {}) {
    const level = String(selection.level || '').trim();
    const subject = String(selection.subject || '').trim();
    const message = level && subject
      ? `Hi JJ Tutorial, I am looking for help with ${level} ${subject}. Could you help match a suitable tutor?`
      : DEFAULT_MESSAGE;

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function levelMatches(requestedLevel, supportedLevel) {
    const requested = String(requestedLevel || '').toLowerCase();
    const supported = String(supportedLevel || '').toLowerCase();
    if (!requested || !supported) return false;
    return supported.includes(requested) || requested.includes(supported);
  }

  function findSubjectTarget(level, subject) {
    const subjectKey = normalizeSubjectKey(subject);
    const config = SUBJECTS[subjectKey];
    const subjectLabel = config?.label || String(subject || '').trim();
    const selectedLevel = String(level || '').trim();
    const supported = config?.levels?.some((item) => levelMatches(selectedLevel, item));

    return {
      subjectKey,
      subjectLabel,
      level: selectedLevel,
      subjectUrl: config && supported ? config.subjectUrl : 'Subjects.html',
      tutorUrl: 'Tutors.html'
    };
  }

  function initMobileNav(document) {
    const nav = document.querySelector('[data-site-nav]');
    const toggle = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('[data-menu-panel]');
    if (!nav || !toggle || !menu) return;

    function setOpen(open) {
      nav.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-lock', open);
    }

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  function initFinder(document) {
    document.querySelectorAll('[data-subject-finder]').forEach((form) => {
      const levelInput = form.querySelector('[name="level"]');
      const subjectInput = form.querySelector('[name="subject"]');
      const status = form.querySelector('[data-finder-status]');
      const subjectLink = form.querySelector('[data-finder-subject-link]');
      const tutorLink = form.querySelector('[data-finder-tutor-link]');
      const whatsAppLink = form.querySelector('[data-finder-whatsapp-link]');

      function update() {
        const level = levelInput?.value || '';
        const subject = subjectInput?.value || '';
        const complete = level && subject;
        const target = findSubjectTarget(level, subject);
        const whatsAppUrl = buildWhatsAppUrl({ level, subject: target.subjectLabel });

        if (subjectLink) {
          subjectLink.href = complete ? target.subjectUrl : 'Subjects.html';
          subjectLink.textContent = complete ? `View ${target.subjectLabel}` : 'View subjects';
        }

        if (tutorLink) {
          tutorLink.href = target.tutorUrl;
        }

        if (whatsAppLink) {
          whatsAppLink.href = complete ? whatsAppUrl : buildWhatsAppUrl();
        }

        if (status) {
          status.textContent = complete
            ? `Selected: ${level} ${target.subjectLabel}`
            : 'Choose level and subject to prefill your WhatsApp message.';
        }
      }

      levelInput?.addEventListener('change', update);
      subjectInput?.addEventListener('change', update);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        update();
      });
      update();
    });
  }

  function init(document) {
    initMobileNav(document);
    initFinder(document);
  }

  return {
    SUBJECTS,
    buildWhatsAppUrl,
    findSubjectTarget,
    init,
    normalizeSubjectKey
  };
});
```

- [ ] **Step 4: Run helper tests**

Run:

```bash
node --test test/siteInteractions.test.js
```

Expected: PASS.

- [ ] **Step 5: Commit helper script and tests**

Run:

```bash
git add public/js/site-interactions.js test/siteInteractions.test.js
git commit -m "feat: add mobile finder interaction helpers"
```

Expected: commit succeeds.

## Task 2: Shared Mobile CSS

**Files:**
- Create: `public/css/site-shared.css`

- [ ] **Step 1: Create shared CSS file**

Create `public/css/site-shared.css` with:

```css
body.menu-lock {
  overflow: hidden;
}

a:focus-visible,
button:focus-visible,
select:focus-visible {
  outline: 2px solid var(--gold, #CBA763);
  outline-offset: 4px;
}

.mobile-menu-toggle {
  display: none;
  position: relative;
  z-index: 2;
  min-height: 44px;
  min-width: 44px;
  border: 1px solid rgba(203, 167, 99, 0.28);
  background: rgba(245, 239, 227, 0.06);
  color: var(--cream, #F5EFE3);
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.hero-proof,
.trust-proof,
.quick-match,
.mobile-story {
  padding: clamp(54px, 8vh, 96px) clamp(28px, 7vw, 110px);
}

.hero-proof,
.quick-match {
  background: var(--cream, #F5EFE3);
  color: var(--ink, #1a1a1a);
}

.trust-proof {
  background: var(--cream2, #EDE5D5);
  color: var(--ink, #1a1a1a);
}

.hero-proof-grid,
.trust-proof-grid,
.finder-grid,
.mobile-story-grid {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
}

.hero-proof-grid,
.trust-proof-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid rgba(26, 26, 26, 0.09);
  border-left: 1px solid rgba(26, 26, 26, 0.09);
}

.proof-card {
  padding: clamp(20px, 3vw, 34px);
  border-right: 1px solid rgba(26, 26, 26, 0.09);
  border-bottom: 1px solid rgba(26, 26, 26, 0.09);
}

.proof-card strong {
  display: block;
  font-family: 'Playfair Display', serif;
  font-size: clamp(28px, 4vw, 48px);
  line-height: 1;
  color: var(--maroon, #893C3B);
  letter-spacing: -0.03em;
}

.proof-card span {
  display: block;
  margin-top: 10px;
  color: #666;
  font-size: 11px;
  letter-spacing: 0.2em;
  line-height: 1.5;
  text-transform: uppercase;
}

.trust-proof-grid {
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.35fr);
  gap: clamp(32px, 6vw, 84px);
  border: 0;
  align-items: start;
}

.trust-copy h2,
.quick-match h2,
.mobile-story h2 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(34px, 5vw, 64px);
  line-height: 1.02;
  letter-spacing: -0.035em;
}

.trust-copy h2 span,
.quick-match h2 span,
.mobile-story h2 span {
  color: var(--maroon, #893C3B);
}

.trust-copy p,
.quick-match p,
.mobile-story p {
  margin-top: 18px;
  max-width: 640px;
  color: #606060;
  font-size: 14px;
  line-height: 1.85;
}

.trust-list {
  display: grid;
  gap: 14px;
}

.trust-item {
  padding: 20px 22px;
  background: rgba(245, 239, 227, 0.58);
  border-left: 2px solid var(--maroon, #893C3B);
}

.trust-item strong {
  display: block;
  margin-bottom: 8px;
  color: var(--ink, #1a1a1a);
  font-weight: 700;
}

.trust-item span {
  color: #666;
  font-size: 13px;
  line-height: 1.7;
}

.finder-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(30px, 6vw, 80px);
  align-items: center;
}

.finder-card {
  padding: clamp(24px, 4vw, 42px);
  background: #fffaf0;
  border: 1px solid rgba(26, 26, 26, 0.09);
  box-shadow: 0 24px 70px rgba(58, 10, 10, 0.08);
}

.finder-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.finder-field {
  display: grid;
  gap: 8px;
}

.finder-field label {
  color: var(--maroon, #893C3B);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.finder-field select {
  width: 100%;
  min-height: 48px;
  border: 1px solid rgba(137, 60, 59, 0.2);
  border-radius: 0;
  background: var(--cream, #F5EFE3);
  color: var(--ink, #1a1a1a);
  font: inherit;
  font-size: 14px;
  padding: 0 14px;
}

.finder-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.finder-actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  text-decoration: none;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.finder-primary {
  background: var(--maroon, #893C3B);
  color: var(--cream, #F5EFE3);
}

.finder-secondary {
  color: var(--maroon, #893C3B);
  border: 1px solid rgba(137, 60, 59, 0.24);
}

.finder-status {
  min-height: 20px;
  margin-top: 14px;
  color: #777;
  font-size: 12px;
  line-height: 1.5;
}

.mobile-story {
  display: none;
  background: #0b0908;
  color: var(--cream, #F5EFE3);
}

.mobile-story p {
  color: rgba(245, 239, 227, 0.58);
}

.mobile-story-grid {
  display: grid;
  gap: 16px;
  margin-top: 28px;
}

.mobile-story-card {
  padding: 22px;
  background: rgba(245, 239, 227, 0.045);
  border: 1px solid rgba(203, 167, 99, 0.13);
}

.mobile-story-card strong {
  display: block;
  margin-bottom: 8px;
  color: var(--gold, #CBA763);
  font-family: 'Playfair Display', serif;
  font-size: 22px;
}

.mobile-story-card span {
  color: rgba(245, 239, 227, 0.56);
  font-size: 13px;
  line-height: 1.7;
}

@media (max-width: 880px) {
  .nav {
    height: 62px;
    padding: 0 18px;
  }

  .nav-logo {
    height: 34px;
    width: 34px;
  }

  .mobile-menu-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .nav-links {
    position: fixed;
    top: 62px;
    left: 0;
    right: 0;
    display: grid;
    gap: 0;
    padding: 12px 18px 22px;
    background: rgba(42, 8, 8, 0.96);
    border-bottom: 1px solid rgba(203, 167, 99, 0.16);
    transform: translateY(-120%);
    transition: transform 0.28s ease;
    z-index: 1;
  }

  .nav.menu-open .nav-links {
    transform: translateY(0);
  }

  .nav-links a {
    min-height: 46px;
    display: flex;
    align-items: center;
    color: rgba(245, 239, 227, 0.72);
  }

  .nav-enrol {
    justify-content: center;
    margin-top: 10px;
  }

  .hero {
    min-height: auto;
  }

  .hero-content {
    min-height: 100svh;
    grid-template-columns: 1fr;
    padding: 112px 28px 72px;
  }

  .hero-left {
    padding: 0;
  }

  .hero-h1 {
    font-size: clamp(48px, 15vw, 66px);
  }

  .hero-sub {
    max-width: 28rem;
    color: rgba(245, 239, 227, 0.56);
  }

  .hero-right {
    display: none;
  }

  .hero-btns,
  .ready-btns {
    width: 100%;
  }

  .btn-p,
  .rbtn-p {
    width: 100%;
    text-align: center;
  }

  #book-section {
    display: none;
  }

  .mobile-story {
    display: block;
  }

  .hero-proof-grid,
  .trust-proof-grid,
  .finder-grid {
    grid-template-columns: 1fr;
  }

  .hero-proof-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .finder-fields {
    grid-template-columns: 1fr;
  }

  .finder-actions a {
    width: 100%;
  }

  .ft-grid,
  .ft-bot {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .hero-proof,
  .trust-proof,
  .quick-match,
  .mobile-story {
    padding-left: 24px;
    padding-right: 24px;
  }

  .hero-proof-grid {
    grid-template-columns: 1fr;
  }

  .ph {
    min-height: auto;
    padding: 118px 28px 60px;
  }

  .ph-h1 {
    font-size: clamp(44px, 14vw, 60px);
  }

  .ph-wm {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }

  #book-section {
    display: none;
  }

  .mobile-story {
    display: block;
  }
}
```

- [ ] **Step 2: Verify CSS file exists**

Run:

```bash
test -s public/css/site-shared.css && wc -l public/css/site-shared.css
```

Expected: command exits `0` and prints a non-zero line count.

- [ ] **Step 3: Commit shared CSS**

Run:

```bash
git add public/css/site-shared.css
git commit -m "feat: add shared mobile responsive styles"
```

Expected: commit succeeds.

## Task 3: Wire Shared Assets and Mobile Navigation

**Files:**
- Modify: `JJ Tutorial Landing Page.html`
- Modify: `Subjects.html`
- Modify: `Tutors.html`

- [ ] **Step 1: Add shared CSS link to all pages**

In each page, add this line after the page’s inline `</style>` block and before `</head>`. This load order is required because the shared file contains overrides for existing inline CSS.

```html
  <link rel="stylesheet" href="public/css/site-shared.css?v=20260530-1">
```

For `JJ Tutorial Landing Page.html`, insert immediately after:

```html
  </style>
```

Repeat the same insertion after the inline `</style>` block in `Subjects.html` and `Tutors.html`.

- [ ] **Step 2: Update home navigation markup**

In `JJ Tutorial Landing Page.html`, replace the current `<nav class="nav" id="siteNav">` block with:

```html
  <nav class="nav" id="siteNav" data-site-nav>
    <div class="nav-bg"></div>
    <a href="/" aria-label="JJ Tutorial Singapore home">
      <img src="jjtutorial_logo.jpg" alt="JJ Tutorial Singapore" class="nav-logo">
    </a>
    <button class="mobile-menu-toggle" type="button" aria-expanded="false" aria-controls="siteNavLinks" data-menu-toggle>Menu</button>
    <div class="nav-links" id="siteNavLinks" data-menu-panel>
      <a href="Subjects.html">Subjects</a>
      <a href="Tutors.html">Our Tutors</a>
      <a href="#mobile-story">About</a>
      <a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F" target="_blank" rel="noopener" class="nav-enrol">Enrol →</a>
    </div>
  </nav>
```

- [ ] **Step 3: Update subjects navigation markup**

In `Subjects.html`, replace the current `<nav class="nav">` block with:

```html
  <nav class="nav" data-site-nav>
    <div class="nav-bg"></div>
    <a href="/" aria-label="JJ Tutorial Singapore home">
      <img src="jjtutorial_logo.jpg" alt="JJ Tutorial Singapore" class="nav-logo">
    </a>
    <button class="mobile-menu-toggle" type="button" aria-expanded="false" aria-controls="siteNavLinks" data-menu-toggle>Menu</button>
    <div class="nav-links" id="siteNavLinks" data-menu-panel>
      <a href="Subjects.html" class="active">Subjects</a>
      <a href="Tutors.html">Our Tutors</a>
      <a href="JJ Tutorial Landing Page.html#mobile-story">About</a>
      <a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F" target="_blank" rel="noopener" class="nav-enrol">Enrol →</a>
    </div>
  </nav>
```

- [ ] **Step 4: Update tutors navigation markup**

In `Tutors.html`, replace the current `<nav class="nav">` block with:

```html
  <nav class="nav" data-site-nav>
    <div class="nav-bg"></div>
    <a href="/" aria-label="JJ Tutorial Singapore home">
      <img src="jjtutorial_logo.jpg" alt="JJ Tutorial Singapore" class="nav-logo">
    </a>
    <button class="mobile-menu-toggle" type="button" aria-expanded="false" aria-controls="siteNavLinks" data-menu-toggle>Menu</button>
    <div class="nav-links" id="siteNavLinks" data-menu-panel>
      <a href="Subjects.html">Subjects</a>
      <a href="Tutors.html" class="active">Our Tutors</a>
      <a href="JJ Tutorial Landing Page.html#mobile-story">About</a>
      <a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F" target="_blank" rel="noopener" class="nav-enrol">Enrol →</a>
    </div>
  </nav>
```

- [ ] **Step 5: Add shared JS script to all pages**

In each page, add this script before `</body>` and before page-specific inline scripts where possible:

```html
  <script src="public/js/site-interactions.js?v=20260530-1"></script>
```

For `JJ Tutorial Landing Page.html`, place it immediately before the existing line:

```html
  <script src="public/js/live-tutors.js?v=20260529-4"></script>
```

For `Tutors.html`, place it immediately before the existing line:

```html
  <script src="public/js/live-tutors.js?v=20260530-1"></script>
```

For `Subjects.html`, place it immediately before `</body>`.

- [ ] **Step 6: Verify assets and nav hooks**

Run:

```bash
rg -n "site-shared.css|site-interactions.js|data-site-nav|data-menu-toggle|data-menu-panel|rel=\"noopener\"" "JJ Tutorial Landing Page.html" Subjects.html Tutors.html
```

Expected: each HTML file appears with shared CSS, shared JS, mobile nav hooks, and `rel="noopener"` on external WhatsApp nav links.

- [ ] **Step 7: Run tests**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 8: Commit shared asset wiring**

Run:

```bash
git add "JJ Tutorial Landing Page.html" Subjects.html Tutors.html
git commit -m "feat: wire mobile navigation assets"
```

Expected: commit succeeds.

## Task 4: Homepage Mobile Proof, Finder, Trust, and Story Fallback

**Files:**
- Modify: `JJ Tutorial Landing Page.html`

- [ ] **Step 1: Add hero proof strip after the hero section**

In `JJ Tutorial Landing Page.html`, insert this block after `</section>` for the hero and before `<!-- ═══════ BOOK SECTION`:

```html
  <!-- ═══════ MOBILE-FIRST PROOF ═══════════════════ -->
  <section class="hero-proof" aria-label="JJ Tutorial proof points">
    <div class="hero-proof-grid">
      <div class="proof-card">
        <strong data-tutor-count>22+</strong>
        <span>Active Tutors</span>
      </div>
      <div class="proof-card">
        <strong>650+</strong>
        <span>Founder Lessons</span>
      </div>
      <div class="proof-card">
        <strong>6wk</strong>
        <span>Probation Period</span>
      </div>
      <div class="proof-card">
        <strong>100%</strong>
        <span>Graduate Educators</span>
      </div>
    </div>
  </section>
```

- [ ] **Step 2: Add lightweight finder after proof strip**

Insert this block immediately after the proof strip:

```html
  <!-- ═══════ QUICK MATCH ══════════════════════════ -->
  <section class="quick-match" id="quick-match">
    <div class="finder-grid">
      <div>
        <p class="ready-eyebrow">Quick Match</p>
        <h2>Find support<br><span>in 20 seconds.</span></h2>
        <p>Choose your level and subject. We will point you to the right subject page and prefill a WhatsApp message so our team can match a suitable tutor faster.</p>
      </div>

      <form class="finder-card" data-subject-finder>
        <div class="finder-fields">
          <div class="finder-field">
            <label for="finderLevelHome">Level</label>
            <select id="finderLevelHome" name="level">
              <option value="">Select level</option>
              <option>PSLE</option>
              <option>O-Level</option>
              <option>A-Level H2</option>
              <option>IGCSE</option>
              <option>IB HL</option>
            </select>
          </div>
          <div class="finder-field">
            <label for="finderSubjectHome">Subject</label>
            <select id="finderSubjectHome" name="subject">
              <option value="">Select subject</option>
              <option>English</option>
              <option>English Literature</option>
              <option>Chinese · 华文</option>
              <option>Chemistry</option>
              <option>Biology</option>
              <option>Physics</option>
              <option>Mathematics</option>
              <option>Computer Science</option>
              <option>Geography</option>
              <option>History</option>
              <option>Economics</option>
              <option>Art & Design</option>
            </select>
          </div>
        </div>
        <p class="finder-status" data-finder-status>Choose level and subject to prefill your WhatsApp message.</p>
        <div class="finder-actions">
          <a href="Subjects.html" class="finder-secondary" data-finder-subject-link>View subjects</a>
          <a href="Tutors.html" class="finder-secondary" data-finder-tutor-link>Browse tutors</a>
          <a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F" target="_blank" rel="noopener" class="finder-primary" data-finder-whatsapp-link>WhatsApp match</a>
        </div>
      </form>
    </div>
  </section>
```

- [ ] **Step 3: Add mobile story fallback after book section**

Insert this block immediately after `</div><!-- /#book-section -->`:

```html
  <!-- ═══════ MOBILE STORY FALLBACK ═══════════════ -->
  <section class="mobile-story" id="mobile-story">
    <p class="ready-eyebrow">Our Story</p>
    <h2>Real tutors.<br><span>Real care.</span></h2>
    <p>JJ Tutorial Singapore is built around educators who diagnose gaps, match students carefully, and teach with patient follow-through.</p>
    <div class="mobile-story-grid">
      <div class="mobile-story-card">
        <strong>01 · Diagnose</strong>
        <span>We start with the student’s level, subject, confidence, and learning gaps before recommending support.</span>
      </div>
      <div class="mobile-story-card">
        <strong>02 · Match</strong>
        <span>We pair each student with a tutor who fits the subject need, personality, and exam target.</span>
      </div>
      <div class="mobile-story-card">
        <strong>03 · Teach</strong>
        <span>Lessons focus on clear explanations, repeated practice, and confidence that carries into the exam hall.</span>
      </div>
    </div>
  </section>
```

- [ ] **Step 4: Add parent trust block before ready section**

Insert this block immediately before `<!-- ═══════ READY`:

```html
  <!-- ═══════ TRUST PROOF ═════════════════════════ -->
  <section class="trust-proof" id="trust-proof">
    <div class="trust-proof-grid">
      <div class="trust-copy">
        <p class="ready-eyebrow">Why Parents Trust JJT</p>
        <h2>Vetted tutors.<br><span>Human matching.</span></h2>
        <p>We hire for empathy first, credentials second — both are non-negotiable. Every tutor goes through structured review before stepping into a classroom.</p>
      </div>
      <div class="trust-list">
        <div class="trust-item">
          <strong>Interview, teaching demo, probation.</strong>
          <span>Our six-week probation period filters for clarity, patience, reliability, and student care.</span>
        </div>
        <div class="trust-item">
          <strong>Matched by level, subject, and personality.</strong>
          <span>Parents do not need to guess who fits. We recommend support based on academic need and learning style.</span>
        </div>
        <div class="trust-item">
          <strong>Founder-led teaching culture.</strong>
          <span>Our founders set the standard for lesson structure, feedback, and the calm follow-through students need.</span>
        </div>
      </div>
    </div>
  </section>
```

- [ ] **Step 5: Guard desktop book animation for mobile and reduced motion**

In `JJ Tutorial Landing Page.html`, replace:

```js
    gsap.registerPlugin(ScrollTrigger);

    // Init book after a short delay so layout is fully painted
    setTimeout(initBook, 150);
```

with:

```js
    const canAnimateBook = window.matchMedia('(min-width: 881px)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      && window.gsap
      && window.ScrollTrigger;

    if (canAnimateBook) {
      gsap.registerPlugin(ScrollTrigger);
      setTimeout(initBook, 150);
    }
```

Then replace:

```js
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'bottom 80%',
      onEnter:     () => document.getElementById('siteNav').classList.add('scrolled'),
      onLeaveBack: () => document.getElementById('siteNav').classList.remove('scrolled'),
    });
```

with:

```js
    if (canAnimateBook) {
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'bottom 80%',
        onEnter:     () => document.getElementById('siteNav').classList.add('scrolled'),
        onLeaveBack: () => document.getElementById('siteNav').classList.remove('scrolled'),
      });
    } else {
      window.addEventListener('scroll', () => {
        document.getElementById('siteNav').classList.toggle('scrolled', window.scrollY > 24);
      }, { passive: true });
    }
```

- [ ] **Step 6: Verify homepage hooks**

Run:

```bash
rg -n "hero-proof|quick-match|mobile-story|trust-proof|canAnimateBook|data-subject-finder" "JJ Tutorial Landing Page.html"
```

Expected: all six patterns appear.

- [ ] **Step 7: Run tests**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 8: Commit homepage improvements**

Run:

```bash
git add "JJ Tutorial Landing Page.html"
git commit -m "feat: add mobile homepage proof and finder"
```

Expected: commit succeeds.

## Task 5: Subjects Page Anchors and Finder-Aware CTAs

**Files:**
- Modify: `Subjects.html`

- [ ] **Step 1: Add subject anchors and data attributes**

Update each subject card opening tag in `Subjects.html`:

```html
<article class="subj" id="subject-english" data-subject-key="english">
<article class="subj" id="subject-english-literature" data-subject-key="english-literature">
<article class="subj" id="subject-chinese" data-subject-key="chinese">
<article class="subj" id="subject-chemistry" data-subject-key="chemistry">
<article class="subj" id="subject-biology" data-subject-key="biology">
<article class="subj" id="subject-physics" data-subject-key="physics">
<article class="subj" id="subject-mathematics" data-subject-key="mathematics">
<article class="subj" id="subject-computer-science" data-subject-key="computer-science">
<article class="subj" id="subject-geography" data-subject-key="geography">
<article class="subj" id="subject-history" data-subject-key="history">
<article class="subj" id="subject-economics" data-subject-key="economics">
<article class="subj" id="subject-art-design" data-subject-key="art-design">
```

Keep each card’s existing inner content unchanged.

- [ ] **Step 2: Update subject CTA WhatsApp links**

For each card, replace the existing generic `href` in the card CTA with a subject-specific prefill:

```html
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20English.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20English%20Literature.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Chinese.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Chemistry.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Biology.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Physics.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Mathematics.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Computer%20Science.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Geography.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20History.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Economics.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
<a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20Art%20%26%20Design.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F" target="_blank" rel="noopener" class="subj-cta">Enquire →</a>
```

Apply each link to its matching card in order from English through Art & Design.

- [ ] **Step 3: Add finder section to subjects page**

Insert this block immediately before `<!-- ═══════ READY`:

```html
  <!-- ═══════ QUICK MATCH ══════════════════════════ -->
  <section class="quick-match" id="quick-match">
    <div class="finder-grid">
      <div>
        <p class="ready-eyebrow">Quick Match</p>
        <h2>Not sure which tutor<br><span>fits best?</span></h2>
        <p>Select a level and subject. We will take you to the closest subject guide and prefill WhatsApp with the details our team needs.</p>
      </div>

      <form class="finder-card" data-subject-finder>
        <div class="finder-fields">
          <div class="finder-field">
            <label for="finderLevelSubjects">Level</label>
            <select id="finderLevelSubjects" name="level">
              <option value="">Select level</option>
              <option>PSLE</option>
              <option>O-Level</option>
              <option>A-Level H2</option>
              <option>IGCSE</option>
              <option>IB HL</option>
            </select>
          </div>
          <div class="finder-field">
            <label for="finderSubjectSubjects">Subject</label>
            <select id="finderSubjectSubjects" name="subject">
              <option value="">Select subject</option>
              <option>English</option>
              <option>English Literature</option>
              <option>Chinese · 华文</option>
              <option>Chemistry</option>
              <option>Biology</option>
              <option>Physics</option>
              <option>Mathematics</option>
              <option>Computer Science</option>
              <option>Geography</option>
              <option>History</option>
              <option>Economics</option>
              <option>Art & Design</option>
            </select>
          </div>
        </div>
        <p class="finder-status" data-finder-status>Choose level and subject to prefill your WhatsApp message.</p>
        <div class="finder-actions">
          <a href="Subjects.html" class="finder-secondary" data-finder-subject-link>View subjects</a>
          <a href="Tutors.html" class="finder-secondary" data-finder-tutor-link>Browse tutors</a>
          <a href="https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F" target="_blank" rel="noopener" class="finder-primary" data-finder-whatsapp-link>WhatsApp match</a>
        </div>
      </form>
    </div>
  </section>
```

- [ ] **Step 4: Verify subject anchors and finder**

Run:

```bash
rg -n "id=\"subject-|data-subject-key|data-subject-finder|finderLevelSubjects|finderSubjectSubjects|rel=\"noopener\"" Subjects.html
```

Expected: 12 `id="subject-` matches, 12 `data-subject-key` matches, one finder form, and `rel="noopener"` on external WhatsApp links.

- [ ] **Step 5: Run tests**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 6: Commit subjects improvements**

Run:

```bash
git add Subjects.html
git commit -m "feat: add subject anchors and finder"
```

Expected: commit succeeds.

## Task 6: Tutor Image Accessibility and Loading

**Files:**
- Modify: `public/js/live-tutors.js`
- Modify: `Tutors.html`

- [ ] **Step 1: Update live tutor image markup**

In `public/js/live-tutors.js`, replace:

```js
          ${imageUrl ? `<img class="tutor-photo" src="${escapeHtml(imageUrl)}" alt="">` : ''}
```

with:

```js
          ${imageUrl ? `<img class="tutor-photo" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async">` : ''}
```

Replace:

```js
      ? `<div class="tc-av tc-av-photo"><img src="${escapeHtml(imageUrl)}" alt=""></div>`
```

with:

```js
      ? `<div class="tc-av tc-av-photo"><img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async"></div>`
```

Replace:

```js
      ? `<img class="feat-photo" src="${escapeHtml(imageUrl)}" alt="">`
```

with:

```js
      ? `<img class="feat-photo" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async">`
```

- [ ] **Step 2: Add static tutor page finder link in intro note**

In `Tutors.html`, replace:

```html
      <p class="sec-note"><span data-tutor-count-plain>18</span> specialists. One standard of care. Browse by subject or message us for a match.</p>
```

with:

```html
      <p class="sec-note"><span data-tutor-count-plain>18</span> specialists. One standard of care. Browse by subject or use the <a href="JJ Tutorial Landing Page.html#quick-match">quick match finder</a>.</p>
```

- [ ] **Step 3: Verify image attributes**

Run:

```bash
rg -n "loading=\"lazy\"|decoding=\"async\"|quick match finder" public/js/live-tutors.js Tutors.html
```

Expected: three lazy image patterns in `public/js/live-tutors.js` and one finder link in `Tutors.html`.

- [ ] **Step 4: Run tests**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 5: Commit tutor accessibility updates**

Run:

```bash
git add public/js/live-tutors.js Tutors.html
git commit -m "feat: improve tutor image accessibility"
```

Expected: commit succeeds.

## Task 7: SEO Metadata and Static Discovery Files

**Files:**
- Create: `robots.txt`
- Create: `sitemap.xml`
- Modify: `JJ Tutorial Landing Page.html`
- Modify: `Subjects.html`
- Modify: `Tutors.html`
- Modify: `vercel.json`

- [ ] **Step 1: Add homepage metadata**

In `JJ Tutorial Landing Page.html`, replace:

```html
  <title>JJ Tutorial Singapore</title>
```

with:

```html
  <title>JJ Tutorial Singapore · PSLE, O-Level, A-Level & IB Tuition</title>
  <meta name="description" content="JJ Tutorial Singapore offers human tutor matching and specialist tuition for PSLE, O-Level, A-Level, IGCSE and IB students.">
  <link rel="canonical" href="https://jjtlandingpage.vercel.app/">
  <meta property="og:title" content="JJ Tutorial Singapore">
  <meta property="og:description" content="Specialist Singapore tuition built around real tutors, careful matching and parent-facing care.">
  <meta property="og:url" content="https://jjtlandingpage.vercel.app/">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="JJ Tutorial Singapore">
  <meta name="twitter:description" content="PSLE, O-Level, A-Level, IGCSE and IB tuition with vetted Singapore tutors.">
  <meta name="twitter:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "JJ Tutorial Singapore",
    "url": "https://jjtlandingpage.vercel.app/",
    "logo": "https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg",
    "areaServed": "Singapore",
    "sameAs": [],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+65 9862 4677",
      "contactType": "customer service",
      "availableLanguage": ["English", "Chinese"]
    }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "JJ Tutorial Singapore",
    "url": "https://jjtlandingpage.vercel.app/"
  }
  </script>
```

- [ ] **Step 2: Add subjects metadata**

In `Subjects.html`, replace:

```html
  <title>Subjects & Boards · JJ Tutorial Singapore</title>
```

with:

```html
  <title>Subjects & Boards · JJ Tutorial Singapore Tuition</title>
  <meta name="description" content="Browse JJ Tutorial Singapore subjects for PSLE, O-Level, A-Level, IGCSE and IB tuition including English, Chinese, Chemistry, Physics, Mathematics and more.">
  <link rel="canonical" href="https://jjtlandingpage.vercel.app/Subjects.html">
  <meta property="og:title" content="Subjects & Boards · JJ Tutorial Singapore">
  <meta property="og:description" content="Specialist tutors across English, Chinese, Sciences, Mathematics, Humanities, Economics, Computing and Art.">
  <meta property="og:url" content="https://jjtlandingpage.vercel.app/Subjects.html">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Subjects & Boards · JJ Tutorial Singapore">
  <meta name="twitter:description" content="PSLE, O-Level, A-Level, IGCSE and IB tuition subjects at JJ Tutorial Singapore.">
  <meta name="twitter:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "JJ Tutorial Singapore Subjects",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "English", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-english" },
      { "@type": "ListItem", "position": 2, "name": "English Literature", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-english-literature" },
      { "@type": "ListItem", "position": 3, "name": "Chinese", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-chinese" },
      { "@type": "ListItem", "position": 4, "name": "Chemistry", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-chemistry" },
      { "@type": "ListItem", "position": 5, "name": "Biology", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-biology" },
      { "@type": "ListItem", "position": 6, "name": "Physics", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-physics" },
      { "@type": "ListItem", "position": 7, "name": "Mathematics", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-mathematics" },
      { "@type": "ListItem", "position": 8, "name": "Computer Science", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-computer-science" },
      { "@type": "ListItem", "position": 9, "name": "Geography", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-geography" },
      { "@type": "ListItem", "position": 10, "name": "History", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-history" },
      { "@type": "ListItem", "position": 11, "name": "Economics", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-economics" },
      { "@type": "ListItem", "position": 12, "name": "Art & Design", "url": "https://jjtlandingpage.vercel.app/Subjects.html#subject-art-design" }
    ]
  }
  </script>
```

- [ ] **Step 3: Add tutors metadata**

In `Tutors.html`, replace:

```html
  <title>Our Tutors · JJ Tutorial Singapore</title>
```

with:

```html
  <title>Our Tutors · JJ Tutorial Singapore</title>
  <meta name="description" content="Meet JJ Tutorial Singapore tutors: graduate educators, founder-led pedagogy, subject specialists and a six-week probation standard.">
  <link rel="canonical" href="https://jjtlandingpage.vercel.app/Tutors.html">
  <meta property="og:title" content="Our Tutors · JJ Tutorial Singapore">
  <meta property="og:description" content="Browse vetted JJ Tutorial tutors across Mathematics, Science, English, Chinese, Humanities, Economics, Computing and Art.">
  <meta property="og:url" content="https://jjtlandingpage.vercel.app/Tutors.html">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Our Tutors · JJ Tutorial Singapore">
  <meta name="twitter:description" content="Graduate educators and subject specialists at JJ Tutorial Singapore.">
  <meta name="twitter:image" content="https://jjtlandingpage.vercel.app/jjtutorial_logo.jpg">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "JJ Tutorial Singapore Tutors",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Junior Suwarno", "url": "https://jjtlandingpage.vercel.app/Tutors.html" },
      { "@type": "ListItem", "position": 2, "name": "Bryan Khoo", "url": "https://jjtlandingpage.vercel.app/Tutors.html" }
    ]
  }
  </script>
```

- [ ] **Step 4: Create robots file**

Create `robots.txt` with:

```txt
User-agent: *
Allow: /

Sitemap: https://jjtlandingpage.vercel.app/sitemap.xml
```

- [ ] **Step 5: Create sitemap file**

Create `sitemap.xml` with:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://jjtlandingpage.vercel.app/</loc>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://jjtlandingpage.vercel.app/Subjects.html</loc>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://jjtlandingpage.vercel.app/Tutors.html</loc>
    <priority>0.8</priority>
  </url>
</urlset>
```

- [ ] **Step 6: Include SEO files in Vercel bundle**

In `vercel.json`, update `includeFiles` from:

```json
          "public/**"
```

to:

```json
          "public/**",
          "robots.txt",
          "sitemap.xml"
```

- [ ] **Step 7: Verify SEO assets**

Run:

```bash
rg -n "meta name=\"description\"|rel=\"canonical\"|og:title|twitter:card|application/ld\\+json" "JJ Tutorial Landing Page.html" Subjects.html Tutors.html
test -s robots.txt
test -s sitemap.xml
node -e "JSON.parse(require('fs').readFileSync('vercel.json','utf8')); console.log('vercel json ok')"
```

Expected: metadata patterns appear in all three HTML files, root SEO files exist, and `vercel json ok` prints.

- [ ] **Step 8: Run tests**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 9: Commit SEO foundation**

Run:

```bash
git add "JJ Tutorial Landing Page.html" Subjects.html Tutors.html robots.txt sitemap.xml vercel.json
git commit -m "feat: add SEO metadata and discovery files"
```

Expected: commit succeeds.

## Task 8: Local Verification

**Files:**
- Inspect only: local running site

- [ ] **Step 1: Run full test suite**

Run:

```bash
node --test
```

Expected: PASS.

- [ ] **Step 2: Start local server**

Run:

```bash
npm start
```

Expected: server prints `JJ Tutorial site running at http://localhost:8432`.

- [ ] **Step 3: Verify HTTP endpoints in a second terminal**

Run:

```bash
for path in / /Subjects.html /Tutors.html /robots.txt /sitemap.xml /public/css/site-shared.css /public/js/site-interactions.js; do
  curl -sS -o /dev/null -w "%{http_code} %{url_effective}\n" "http://localhost:8432$path"
done
```

Expected:

```text
200 http://localhost:8432/
200 http://localhost:8432/Subjects.html
200 http://localhost:8432/Tutors.html
200 http://localhost:8432/robots.txt
200 http://localhost:8432/sitemap.xml
200 http://localhost:8432/public/css/site-shared.css
200 http://localhost:8432/public/js/site-interactions.js
```

- [ ] **Step 4: Capture desktop and mobile screenshots**

Run:

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --window-size=390,1200 --screenshot=/tmp/jjt-home-mobile-final.png http://localhost:8432/
"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --window-size=390,1200 --screenshot=/tmp/jjt-subjects-mobile-final.png http://localhost:8432/Subjects.html
"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --window-size=390,1200 --screenshot=/tmp/jjt-tutors-mobile-final.png http://localhost:8432/Tutors.html
"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --window-size=1440,1400 --screenshot=/tmp/jjt-home-desktop-final.png http://localhost:8432/
ls -lh /tmp/jjt-*-final.png
```

Expected: four PNG files exist and have non-zero sizes.

- [ ] **Step 5: Verify no mobile horizontal overflow**

Run:

```bash
osascript -e 'display dialog "Open /tmp/jjt-home-mobile-final.png, /tmp/jjt-subjects-mobile-final.png, and /tmp/jjt-tutors-mobile-final.png. Confirm nav, CTA, hero text, and body content are not horizontally cropped." buttons {"OK"} default button "OK"'
```

Expected: manual review confirms no obvious horizontal crop at 390px.

- [ ] **Step 6: Verify finder helper from Node**

Run:

```bash
node - <<'NODE'
const { findSubjectTarget, buildWhatsAppUrl } = require('./public/js/site-interactions');
console.log(findSubjectTarget('O-Level', 'Chemistry'));
console.log(buildWhatsAppUrl({ level: 'O-Level', subject: 'Chemistry' }));
NODE
```

Expected: output includes `Subjects.html#subject-chemistry` and an encoded WhatsApp URL containing `O-Level%20Chemistry`.

- [ ] **Step 7: Commit verification notes if any docs changed**

If no documentation changed during verification, skip commit. If notes were added to an existing project doc, run:

```bash
git add docs
git commit -m "docs: record mobile verification notes"
```

Expected: commit succeeds only if docs changed.

## Task 9: Deployment Verification

**Files:**
- Inspect only: deployed site

- [ ] **Step 1: Deploy through existing Vercel workflow**

Run the project’s normal Vercel deployment flow. If using Vercel CLI, run:

```bash
vercel --prod
```

Expected: deployment completes and prints production URL.

- [ ] **Step 2: Verify production endpoints**

Run:

```bash
for path in / /Subjects.html /Tutors.html /robots.txt /sitemap.xml /api/tutors; do
  curl -sS -o /dev/null -w "%{http_code} %{url_effective}\n" "https://jjtlandingpage.vercel.app$path"
done
```

Expected:

```text
200 https://jjtlandingpage.vercel.app/
200 https://jjtlandingpage.vercel.app/Subjects.html
200 https://jjtlandingpage.vercel.app/Tutors.html
200 https://jjtlandingpage.vercel.app/robots.txt
200 https://jjtlandingpage.vercel.app/sitemap.xml
200 https://jjtlandingpage.vercel.app/api/tutors
```

- [ ] **Step 3: Verify production metadata**

Run:

```bash
python3 - <<'PY'
from urllib.request import urlopen

for path in ['/', '/Subjects.html', '/Tutors.html']:
    html = urlopen('https://jjtlandingpage.vercel.app' + path).read().decode('utf-8')
    assert 'meta name="description"' in html, path
    assert 'rel="canonical"' in html, path
    assert 'property="og:title"' in html, path
    assert 'name="twitter:card"' in html, path
    assert 'application/ld+json' in html, path
    print(path, 'metadata ok')
PY
```

Expected: prints metadata ok for all three pages.

- [ ] **Step 4: Final commit after deployment**

If deployment verification required small fixes, commit them:

```bash
git status --short
git add .
git commit -m "fix: address deployment verification issues"
```

Expected: commit only if fixes were made. If working tree is clean, skip this step.
