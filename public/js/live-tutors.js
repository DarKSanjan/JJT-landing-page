(function () {
  const PER_PAGE = 9;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImageUrl(value) {
    const url = String(value || '').trim();
    return /^https?:\/\//i.test(url) ? url : '';
  }

  function tutorCard(tutor) {
    const subjects = Array.isArray(tutor.subjects) ? tutor.subjects : [];
    const imageUrl = safeImageUrl(tutor.imageUrl);
    const initials = !imageUrl ? `<span class="tutor-mono">${escapeHtml(tutor.initials || 'JT')}</span>` : '';
    return `
      <article class="tutor" data-live-tutor-id="${escapeHtml(tutor.id)}">
        <div class="tutor-portrait ${escapeHtml(tutor.portraitClass || 'pt-1')}${imageUrl ? ' has-photo' : ''}">
          ${imageUrl ? `<img class="tutor-photo" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async">` : ''}
          <span class="tutor-tag">${escapeHtml(tutor.tag || 'Tutor')}</span>
          ${initials}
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

  function highlightCard(tutor, index) {
    const backgrounds = ['#893C3B,#CBA763', '#4a1818,#893C3B', '#1a3a1a,#3a6a3a'];
    const subjectsText = Array.isArray(tutor.subjects) && tutor.subjects.length
      ? tutor.subjects.slice(0, 2).join(' · ')
      : tutor.role || 'JJ Tutor';
    const lessonText = tutor.estimatedLessonCount > 0 ? tutor.lessonLabel : '';
    const subline = [lessonText, subjectsText].filter(Boolean).join(' · ');
    const imageUrl = safeImageUrl(tutor.imageUrl);
    const avatar = imageUrl
      ? `<div class="tc-av tc-av-photo"><img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async"></div>`
      : `<div class="tc-av" style="background:linear-gradient(135deg,${backgrounds[index % backgrounds.length]});">${escapeHtml(tutor.initials || 'JT')}</div>`;

    return `
      <div class="tc">
        ${avatar}
        <div><div class="tc-nm">${escapeHtml(tutor.name || tutor.tag || 'JJ Tutor')}</div><div class="tc-sb">${escapeHtml(subline)}</div></div>
      </div>
    `;
  }

  function lineBreakList(items) {
    return items.filter(Boolean).map(escapeHtml).join('<br>');
  }

  function degreeLines(tutor) {
    const degree = String(tutor.degree || 'JJ Tutorial tutor');
    const [level, rest] = degree.split(/,\s+(.+)/);
    return rest ? [level, rest] : [degree];
  }

  function institutionLabel(tutor) {
    const lines = degreeLines(tutor);
    const institution = (lines[1] || lines[0] || '').split('·')[0].trim();
    return institution || 'JJT';
  }

  function selectFeaturedTutor(tutors) {
    return tutors.find((tutor) => String(tutor.name || '').toLowerCase() === 'junior suwarno')
      || tutors.find((tutor) => tutor.tag === 'Co-Founder')
      || tutors[0];
  }

  function isJuniorSuwarno(tutor) {
    return String(tutor.name || '').toLowerCase() === 'junior suwarno';
  }

  function isBryanKhoo(tutor) {
    return String(tutor.name || '').toLowerCase() === 'bryan khoo';
  }

  function selectSecondFounder(tutors) {
    return tutors.find((tutor) => isBryanKhoo(tutor))
      || tutors.find((tutor) => tutor.tag === 'Co-Founder' && !isJuniorSuwarno(tutor));
  }

  function featuredQuote(tutor) {
    if (isJuniorSuwarno(tutor)) {
      return 'From MOE classrooms to the JJT floor, Junior turns messy gaps into clear, repeatable breakthroughs — part teacher, part diagnostician, part calm in the exam storm.';
    }
    if (isBryanKhoo(tutor)) {
      return 'Bryan builds the scaffolding behind every grade jump — turning intimidating Physics and Math into clean mental models students can actually carry into the exam hall.';
    }
    return 'Students move faster when the tutor slows down enough to diagnose the real gap first.';
  }

  function featuredBio(tutor) {
    if (isJuniorSuwarno(tutor)) {
      return "Active since 2021, Junior anchors JJT's teaching culture: precise Math diagnosis, sharp Chinese coaching, and the kind of patient follow-through that keeps students moving after confidence has cracked.";
    }
    if (isBryanKhoo(tutor)) {
      return 'Active since 2021, Bryan pairs rigorous problem-solving with a calm, structured teaching style. He obsesses over the "why" behind each method, so students stop memorising and start understanding.';
    }
    return tutor.bio || 'JJ Tutorial educator.';
  }

  function featPortrait(tutor) {
    const imageUrl = safeImageUrl(tutor.imageUrl);
    const portraitBody = imageUrl
      ? `<img class="feat-photo" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(tutor.name || 'JJ Tutorial tutor')}" loading="lazy" decoding="async">`
      : `<span class="feat-mono">${escapeHtml(tutor.initials || 'JT')}</span>`;
    const activeSince = tutor.activeSinceYear ? `Since ${escapeHtml(tutor.activeSinceYear)}` : escapeHtml(tutor.teaching || 'Available');

    return `
      <div class="feat-portrait ${escapeHtml(tutor.portraitClass || 'pt-1')}${imageUrl ? ' has-photo' : ''}">
        ${portraitBody}
        <span class="feat-tag">${escapeHtml(tutor.tag || 'Tutor')}</span>
        <div class="feat-cap">
          <span>Lead Tutor · ${activeSince}</span>
          <span>${escapeHtml(institutionLabel(tutor))}</span>
        </div>
      </div>
    `;
  }

  function featInfo(tutor) {
    const subjects = Array.isArray(tutor.subjects) ? tutor.subjects : [];
    const activeSince = tutor.activeSinceYear ? `Since ${escapeHtml(tutor.activeSinceYear)}` : escapeHtml(tutor.teaching || 'Available');

    return `
      <div>
        <p class="feat-eyebrow">Founder Spotlight</p>
        <h2 class="feat-name">${escapeHtml(tutor.name || 'JJ Tutor')}</h2>
        <p class="feat-role">${escapeHtml(tutor.tag || 'Tutor')} · ${escapeHtml(tutor.role || 'JJ Tutor')}</p>
        <blockquote class="feat-quote">
          ${escapeHtml(featuredQuote(tutor))}
        </blockquote>
        <p class="feat-bio">${escapeHtml(featuredBio(tutor))}</p>
        <div class="feat-creds">
          <div>
            <div class="feat-cred-l">Education</div>
            <div class="feat-cred-v">${lineBreakList(degreeLines(tutor))}</div>
          </div>
          <div>
            <div class="feat-cred-l">Teaching</div>
            <div class="feat-cred-v">${escapeHtml(tutor.lessonLabel || 'Lesson data pending')}<br>${activeSince}</div>
          </div>
          <div>
            <div class="feat-cred-l">Subjects</div>
            <div class="feat-cred-v">${lineBreakList(subjects.slice(0, 3)) || 'All levels'}</div>
          </div>
        </div>
      </div>
    `;
  }

  function featuredTutorMarkup(tutor) {
    return featPortrait(tutor) + featInfo(tutor);
  }

  function featuredTutorMarkupMirror(tutor) {
    return featInfo(tutor) + featPortrait(tutor);
  }

  const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine',
                'ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen',
                'seventeen','eighteen','nineteen'];
  const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

  function numberToWords(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numberToWords(n % 100) : '');
    return String(n);
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function updateTutorCounts(count) {
    document.querySelectorAll('[data-tutor-count]').forEach((element) => {
      element.textContent = `${count}+`;
    });
    document.querySelectorAll('[data-tutor-count-plain]').forEach((element) => {
      element.textContent = capitalize(numberToWords(count));
    });
  }

  function updateTutorHighlights(tutors) {
    document.querySelectorAll('[data-live-tutor-highlights]').forEach((element) => {
      element.innerHTML = tutors.slice(0, 3).map(highlightCard).join('');
    });
  }

  function updateFeaturedTutor(tutors) {
    const featuredTutor = selectFeaturedTutor(tutors);
    if (!featuredTutor) return;

    document.querySelectorAll('[data-live-featured-tutor]').forEach((element) => {
      element.innerHTML = featuredTutorMarkup(featuredTutor);
    });
  }

  function updateSecondFounder(tutors) {
    const featuredTutor = selectFeaturedTutor(tutors);
    const secondFounder = selectSecondFounder(tutors);
    if (!secondFounder || (featuredTutor && secondFounder.id === featuredTutor.id)) return;

    document.querySelectorAll('[data-live-featured-tutor-2]').forEach((element) => {
      element.innerHTML = featuredTutorMarkupMirror(secondFounder);
    });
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

  async function loadLiveTutors() {
    const gridEl = document.querySelector('.tutors-grid[data-live-tutors]');
    const hasHighlights = document.querySelector('[data-live-tutor-highlights]');
    const hasFeaturedTutor = document.querySelector('[data-live-featured-tutor]');
    const hasCounts = document.querySelector('[data-tutor-count]');
    if (!gridEl && !hasHighlights && !hasFeaturedTutor && !hasCounts) return;

    try {
      const response = await fetch('/api/tutors', { cache: 'no-cache', headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const tutors = Array.isArray(payload.tutors) ? payload.tutors : [];
      if (!tutors.length) throw new Error('No tutors returned');

      if (gridEl) gridEl.innerHTML = tutors.map(tutorCard).join('');
      updateTutorCounts(tutors.length);
      updateTutorHighlights(tutors);
      updateFeaturedTutor(tutors);
      updateSecondFounder(tutors);
      if (gridEl) initPagination(Array.from(gridEl.querySelectorAll('.tutor')));
    } catch (error) {
      console.warn('Live tutor data unavailable; using static fallback.', error);
      if (gridEl) initPagination(Array.from(document.querySelectorAll('.tutors-grid .tutor')));
    }
  }

  document.addEventListener('DOMContentLoaded', loadLiveTutors);
})();
