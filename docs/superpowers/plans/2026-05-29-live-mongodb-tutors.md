# Live MongoDB Tutors Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace static tutor cards with live tutor data from MongoDB, served through a secure cached backend API.

**Architecture:** Keep MongoDB credentials server-side only. Add a small Node/Express server that serves the existing static HTML files and exposes `/api/tutors`; the API reads MongoDB through the official driver, normalizes public tutor fields, and caches results with stale-on-error fallback. Add a shared browser script that fetches `/api/tutors`, renders the existing tutor card design, paginates cards, and leaves static HTML as fallback when the API fails.

**Tech Stack:** Node.js, Express, MongoDB Node Driver, dotenv, node:test, plain HTML/CSS/JS.

---

## File Structure

- Create `package.json`: defines `start`, `dev`, and `test` scripts plus runtime dependencies.
- Create `.gitignore`: excludes `.env`, `node_modules`, logs, OS files.
- Create `.env.example`: documents required MongoDB settings without secrets.
- Create `server.js`: Express static server plus `/api/tutors` endpoint.
- Create `src/tutors/normalizeTutor.js`: converts MongoDB documents into safe public tutor objects.
- Create `src/tutors/tutorCache.js`: TTL in-memory cache with stale fallback.
- Create `src/tutors/tutorRepository.js`: MongoDB connection and tutor query.
- Create `public/js/live-tutors.js`: browser rendering, API fetch, pagination, fallback behavior.
- Modify `Tutors.html`: load `public/js/live-tutors.js`, mark grid/pager/stat elements, remove duplicate pager text.
- Modify `JJ Tutorial Landing Page.html`: add optional live tutor-count hook in copy where tutor count appears.
- Create `test/normalizeTutor.test.js`: tests field normalization and HTML escaping.
- Create `test/tutorCache.test.js`: tests cache hit, cache refresh, and stale-on-error behavior.

---

### Task 1: Project Runtime Skeleton

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `.env.example`

- [ ] **Step 1: Create `package.json`**

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js",
    "test": "node --test"
  },
  "dependencies": {
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "mongodb": "^6.12.0"
  },
  "devDependencies": {}
}
```

- [ ] **Step 2: Create `.gitignore`**

```gitignore
.env
node_modules/
npm-debug.log*
.DS_Store
```

- [ ] **Step 3: Create `.env.example`**

```bash
PORT=8432
MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database>?retryWrites=true&w=majority
MONGODB_DB=jjtutorial
MONGODB_TUTORS_COLLECTION=tutors
TUTORS_CACHE_TTL_MS=300000
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` exists and install exits with code `0`.

---

### Task 2: Tutor Normalizer

**Files:**
- Create: `src/tutors/normalizeTutor.js`
- Test: `test/normalizeTutor.test.js`

- [ ] **Step 1: Write failing normalizer tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeTutor, escapeHtml } = require('../src/tutors/normalizeTutor');

test('normalizes common MongoDB tutor fields into public tutor shape', () => {
  const tutor = normalizeTutor({
    _id: 'abc123',
    displayName: 'Sarah R.',
    title: 'Senior Tutor',
    subjects: ['English', 'Literature', 'GP'],
    qualification: 'B.A. Eng Lit, Cambridge',
    teachingYears: 7,
    levels: ['Sec', 'JC'],
    bio: 'Essay specialist.',
    order: 2,
    visible: true
  }, 0);

  assert.deepEqual(tutor, {
    id: 'abc123',
    name: 'Sarah R.',
    role: 'English & Literature & GP',
    tag: 'Senior Tutor',
    initials: 'SR',
    bio: 'Essay specialist.',
    degree: 'B.A. Eng Lit, Cambridge',
    teaching: '7 years',
    levels: 'Sec · JC',
    subjects: ['English', 'Literature', 'GP'],
    portraitClass: 'pt-2',
    sortOrder: 2
  });
});

test('escapes HTML before rendering strings into tutor cards', () => {
  assert.equal(escapeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/normalizeTutor.test.js`

Expected: FAIL with `Cannot find module '../src/tutors/normalizeTutor'`.

- [ ] **Step 3: Implement `src/tutors/normalizeTutor.js`**

```js
function stringValue(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function arrayValue(...values) {
  for (const value of values) {
    if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
    if (typeof value === 'string' && value.trim()) {
      return value.split(/[,|]/).map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initialsFor(name) {
  const parts = String(name || '')
    .replace(/[^\p{L}\p{N}\s.-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'JT';
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function teachingLabel(document) {
  const raw = document.teaching ?? document.teachingYears ?? document.yearsTeaching ?? document.experienceYears ?? document.experience;
  if (typeof raw === 'number') return `${raw} ${raw === 1 ? 'year' : 'years'}`;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  return 'Available';
}

function normalizeTutor(document, index = 0) {
  const subjects = arrayValue(document.subjects, document.subject, document.specialties, document.specialisations);
  const name = stringValue(document.displayName, document.name, document.fullName, document.tutorName, 'JJ Tutor');
  const role = stringValue(document.role, document.subjectLine, document.titleLine, subjects.join(' & '), 'Tutor');
  const tag = stringValue(document.tag, document.badge, document.title, document.position, 'Tutor');
  const degree = stringValue(document.degree, document.qualification, document.qualifications, document.education, 'Qualified tutor');
  const levels = arrayValue(document.levels, document.level, document.teachingLevels).join(' · ') || stringValue(document.levelText, 'All levels');
  const id = stringValue(document.id, document.slug, document._id?.toString?.(), `tutor-${index + 1}`);
  const sortOrder = Number.isFinite(Number(document.order ?? document.sortOrder)) ? Number(document.order ?? document.sortOrder) : index;

  return {
    id,
    name,
    role,
    tag,
    initials: stringValue(document.initials, initialsFor(name)).slice(0, 3).toUpperCase(),
    bio: stringValue(document.bio, document.description, document.shortBio, 'Experienced JJ Tutorial educator.'),
    degree,
    teaching: teachingLabel(document),
    levels,
    subjects,
    portraitClass: `pt-${(index % 9) + 1}`,
    sortOrder
  };
}

module.exports = { normalizeTutor, escapeHtml };
```

- [ ] **Step 4: Run normalizer test**

Run: `node --test test/normalizeTutor.test.js`

Expected: PASS.

---

### Task 3: Cache Layer

**Files:**
- Create: `src/tutors/tutorCache.js`
- Test: `test/tutorCache.test.js`

- [ ] **Step 1: Write failing cache tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createTutorCache } = require('../src/tutors/tutorCache');

test('returns cached tutors inside ttl', async () => {
  let calls = 0;
  const cache = createTutorCache({
    ttlMs: 1000,
    now: () => 100,
    fetchTutors: async () => {
      calls += 1;
      return [{ name: 'A' }];
    }
  });

  assert.deepEqual(await cache.getTutors(), [{ name: 'A' }]);
  assert.deepEqual(await cache.getTutors(), [{ name: 'A' }]);
  assert.equal(calls, 1);
});

test('returns stale tutors when refresh fails', async () => {
  let now = 0;
  let calls = 0;
  const cache = createTutorCache({
    ttlMs: 10,
    now: () => now,
    fetchTutors: async () => {
      calls += 1;
      if (calls === 1) return [{ name: 'Fresh' }];
      throw new Error('db down');
    }
  });

  assert.deepEqual(await cache.getTutors(), [{ name: 'Fresh' }]);
  now = 20;
  assert.deepEqual(await cache.getTutors(), [{ name: 'Fresh' }]);
  assert.equal(calls, 2);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/tutorCache.test.js`

Expected: FAIL with `Cannot find module '../src/tutors/tutorCache'`.

- [ ] **Step 3: Implement `src/tutors/tutorCache.js`**

```js
function createTutorCache({ ttlMs, fetchTutors, now = Date.now }) {
  let cachedTutors = null;
  let cachedAt = 0;
  let inFlight = null;
  let lastError = null;

  async function refresh() {
    const tutors = await fetchTutors();
    cachedTutors = tutors;
    cachedAt = now();
    lastError = null;
    return cachedTutors;
  }

  async function getTutors() {
    const age = now() - cachedAt;
    if (cachedTutors && age < ttlMs) return cachedTutors;

    if (!inFlight) {
      inFlight = refresh().finally(() => {
        inFlight = null;
      });
    }

    try {
      return await inFlight;
    } catch (error) {
      lastError = error;
      if (cachedTutors) return cachedTutors;
      throw error;
    }
  }

  function status() {
    return {
      hasCache: Array.isArray(cachedTutors),
      cachedAt,
      count: Array.isArray(cachedTutors) ? cachedTutors.length : 0,
      lastError: lastError ? lastError.message : null
    };
  }

  return { getTutors, status };
}

module.exports = { createTutorCache };
```

- [ ] **Step 4: Run cache test**

Run: `node --test test/tutorCache.test.js`

Expected: PASS.

---

### Task 4: MongoDB Repository And API

**Files:**
- Create: `src/tutors/tutorRepository.js`
- Create: `server.js`

- [ ] **Step 1: Implement `src/tutors/tutorRepository.js`**

```js
const { MongoClient } = require('mongodb');
const { normalizeTutor } = require('./normalizeTutor');

function createTutorRepository({ uri, dbName, collectionName }) {
  if (!uri) throw new Error('MONGODB_URI is required');
  if (!dbName) throw new Error('MONGODB_DB is required');
  if (!collectionName) throw new Error('MONGODB_TUTORS_COLLECTION is required');

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000
  });

  let connectPromise = null;

  async function collection() {
    if (!connectPromise) connectPromise = client.connect();
    await connectPromise;
    return client.db(dbName).collection(collectionName);
  }

  async function fetchTutors() {
    const tutorsCollection = await collection();
    const documents = await tutorsCollection
      .find({
        $or: [
          { visible: { $exists: false } },
          { visible: true },
          { isActive: true },
          { active: true }
        ]
      })
      .sort({ order: 1, sortOrder: 1, name: 1 })
      .toArray();

    return documents
      .map((document, index) => normalizeTutor(document, index))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }

  async function close() {
    await client.close();
    connectPromise = null;
  }

  return { fetchTutors, close };
}

module.exports = { createTutorRepository };
```

- [ ] **Step 2: Implement `server.js`**

```js
require('dotenv').config();

const path = require('node:path');
const express = require('express');
const { createTutorCache } = require('./src/tutors/tutorCache');
const { createTutorRepository } = require('./src/tutors/tutorRepository');

const app = express();
const port = Number(process.env.PORT || 8432);
const rootDir = __dirname;

app.use('/public', express.static(path.join(rootDir, 'public'), {
  etag: true,
  maxAge: '1h'
}));

app.use(express.static(rootDir, {
  extensions: ['html'],
  etag: true,
  maxAge: '5m',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

let tutorCache = null;

function getTutorCache() {
  if (tutorCache) return tutorCache;

  const repository = createTutorRepository({
    uri: process.env.MONGODB_URI,
    dbName: process.env.MONGODB_DB,
    collectionName: process.env.MONGODB_TUTORS_COLLECTION || 'tutors'
  });

  tutorCache = createTutorCache({
    ttlMs: Number(process.env.TUTORS_CACHE_TTL_MS || 300000),
    fetchTutors: repository.fetchTutors
  });

  return tutorCache;
}

app.get('/api/tutors', async (req, res) => {
  try {
    const cache = getTutorCache();
    const tutors = await cache.getTutors();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({
      tutors,
      meta: {
        count: tutors.length,
        cache: cache.status()
      }
    });
  } catch (error) {
    res.status(503).json({
      error: 'Tutor data unavailable',
      message: error.message
    });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(rootDir, 'JJ Tutorial Landing Page.html'));
});

app.listen(port, () => {
  console.log(`JJ Tutorial site running at http://localhost:${port}`);
});
```

- [ ] **Step 3: Run unit tests**

Run: `npm test`

Expected: PASS.

---

### Task 5: Live Tutor Browser Script

**Files:**
- Create: `public/js/live-tutors.js`
- Modify: `Tutors.html`
- Modify: `JJ Tutorial Landing Page.html`

- [ ] **Step 1: Create `public/js/live-tutors.js`**

```js
(function () {
  const PER_PAGE = 6;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function tutorCard(tutor) {
    const subjects = Array.isArray(tutor.subjects) ? tutor.subjects : [];
    return `
      <article class="tutor" data-live-tutor-id="${escapeHtml(tutor.id)}">
        <div class="tutor-portrait ${escapeHtml(tutor.portraitClass || 'pt-1')}">
          <span class="tutor-tag">${escapeHtml(tutor.tag || 'Tutor')}</span>
          <span class="tutor-mono">${escapeHtml(tutor.initials || 'JT')}</span>
        </div>
        <div class="tutor-body">
          <h3 class="tutor-name">${escapeHtml(tutor.name || 'JJ Tutor')}</h3>
          <p class="tutor-role">${escapeHtml(tutor.role || 'Tutor')}</p>
          <p class="tutor-bio">${escapeHtml(tutor.bio || 'Experienced JJ Tutorial educator.')}</p>
          <div class="tutor-meta">
            <div class="tutor-meta-row"><span class="tutor-meta-l">Degree</span><span class="tutor-meta-v">${escapeHtml(tutor.degree || 'Qualified tutor')}</span></div>
            <div class="tutor-meta-row"><span class="tutor-meta-l">Teaching</span><span class="tutor-meta-v">${escapeHtml(tutor.teaching || 'Available')}</span></div>
            <div class="tutor-meta-row"><span class="tutor-meta-l">Levels</span><span class="tutor-meta-v">${escapeHtml(tutor.levels || 'All levels')}</span></div>
            <div class="tutor-subjs">
              ${subjects.map((subject) => `<span class="tutor-subj">${escapeHtml(subject)}</span>`).join('')}
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function initPagination(tutors) {
    const pages = Math.max(1, Math.ceil(tutors.length / PER_PAGE));
    const dotsEl = document.getElementById('pageDots');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const rangeEl = document.getElementById('pageRange');
    const totalEl = document.getElementById('pageTotal');
    const gridEl = document.querySelector('.tutors-grid');

    if (!dotsEl || !prevBtn || !nextBtn || !rangeEl || !totalEl || !gridEl) return;

    dotsEl.innerHTML = '';
    totalEl.textContent = String(tutors.length);

    for (let i = 0; i < pages; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pager-dot';
      btn.textContent = String(i + 1).padStart(2, '0');
      btn.setAttribute('aria-label', `Page ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    }

    const dotBtns = Array.from(dotsEl.querySelectorAll('.pager-dot'));
    let current = 0;

    function render() {
      const start = current * PER_PAGE;
      const end = Math.min(start + PER_PAGE, tutors.length);

      tutors.forEach((tutor, index) => {
        tutor.hidden = !(index >= start && index < end);
      });

      dotBtns.forEach((dot, index) => dot.classList.toggle('on', index === current));
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === pages - 1;
      rangeEl.textContent = tutors.length ? `${start + 1} – ${end}` : '0 – 0';
    }

    function goTo(index) {
      if (index < 0 || index >= pages || index === current) return;
      current = index;
      render();
      const top = gridEl.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: 'smooth' });
    }

    prevBtn.onclick = () => goTo(current - 1);
    nextBtn.onclick = () => goTo(current + 1);
    render();
  }

  function updateTutorCounts(count) {
    document.querySelectorAll('[data-tutor-count]').forEach((element) => {
      element.textContent = String(count);
    });
  }

  async function loadLiveTutors() {
    const gridEl = document.querySelector('.tutors-grid[data-live-tutors]');
    if (!gridEl) return;

    try {
      const response = await fetch('/api/tutors', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const tutors = Array.isArray(payload.tutors) ? payload.tutors : [];
      if (!tutors.length) throw new Error('No tutors returned');

      gridEl.innerHTML = tutors.map(tutorCard).join('');
      updateTutorCounts(tutors.length);
      initPagination(Array.from(gridEl.querySelectorAll('.tutor')));
    } catch (error) {
      console.warn('Live tutor data unavailable; using static fallback.', error);
      initPagination(Array.from(document.querySelectorAll('.tutors-grid .tutor')));
    }
  }

  document.addEventListener('DOMContentLoaded', loadLiveTutors);
})();
```

- [ ] **Step 2: Update `Tutors.html` grid and stats**

Change:

```html
<div class="tutors-grid">
```

To:

```html
<div class="tutors-grid" data-live-tutors>
```

Change first active tutor stat value:

```html
<div class="philo-stat-n">24</div>
```

To:

```html
<div class="philo-stat-n" data-tutor-count>24</div>
```

Change duplicate pager text:

```html
Showing <b id="pageRange">1 – 6</b> of <b id="pageTotal">18</b> tutors
Showing <b id="pageRange">1 – 6</b> of <b id="pageTotal">18</b> tutors
```

To:

```html
Showing <b id="pageRange">1 – 6</b> of <b id="pageTotal">18</b> tutors
```

Remove inline pagination `<script>` at bottom and add:

```html
<script src="public/js/live-tutors.js"></script>
```

- [ ] **Step 3: Update `JJ Tutorial Landing Page.html` count hook**

If landing page has any visible tutor count stat, wrap numeric value with `data-tutor-count`:

```html
<span data-tutor-count>24</span>
```

If no visible tutor count exists, leave landing copy unchanged because only `Tutors.html` displays tutor cards.

- [ ] **Step 4: Browser smoke test**

Run: `npm start`

Open: `http://localhost:8432/Tutors.html`

Expected: tutor grid renders, pager works, no browser console errors. If `.env` is absent or MongoDB is unavailable, static tutor fallback still renders.

---

### Task 6: MongoDB Configuration And Data Fetch

**Files:**
- Create local-only: `.env`

- [ ] **Step 1: Get proper MongoDB connection string**

Use MongoDB Atlas UI or user-provided connection string to obtain:

```bash
MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database>?retryWrites=true&w=majority
MONGODB_DB=<database-name>
MONGODB_TUTORS_COLLECTION=<collection-name>
```

Important: Atlas account email/password is not enough for the Node driver unless that same value is also a database username/password and cluster host/database are known.

- [ ] **Step 2: Create `.env` without committing secrets**

```bash
cat > .env <<'EOF'
PORT=8432
MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database>?retryWrites=true&w=majority
MONGODB_DB=<database-name>
MONGODB_TUTORS_COLLECTION=tutors
TUTORS_CACHE_TTL_MS=300000
EOF
```

- [ ] **Step 3: Verify API returns live data**

Run: `npm start`

Then run:

```bash
curl -s http://localhost:8432/api/tutors | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.meta.count);console.log(j.tutors[0]);})"
```

Expected: prints count greater than `0` and first public tutor object.

---

## Self-Review

- Spec coverage: plan fetches MongoDB tutor details, renders tutors page from live data, updates visible tutor count hooks, and adds server-side TTL caching with stale fallback.
- Credential safety: plan keeps MongoDB credentials in `.env`, never exposes credentials to browser, and adds `.gitignore`.
- Placeholder scan: no implementation task contains `TBD`, `TODO`, or undefined functions.
- Type consistency: tutor object fields are `id`, `name`, `role`, `tag`, `initials`, `bio`, `degree`, `teaching`, `levels`, `subjects`, `portraitClass`, `sortOrder` across backend tests and frontend renderer.
