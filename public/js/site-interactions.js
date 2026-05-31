(function (root, factory) {
  const api = factory(root);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  root.JJTSite = api;

  if (root.document) {
    const start = () => api.init(root.document);
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const WHATSAPP_NUMBER = '6598624677';
  const DEFAULT_MESSAGE = 'Hi JJ Tutorial, I would like to enrol. Could you help me get started?';

  const SUBJECTS = {
    english: {
      label: 'English',
      levels: ['PSLE', 'O-Level', 'A-Level GP', 'IGCSE'],
      subjectUrl: 'Subjects.html#subject-english',
    },
    'english-literature': {
      label: 'English Literature',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-english-literature',
    },
    chinese: {
      label: 'Chinese · 华文',
      levels: ['PSLE', 'O-Level', 'A-Level H1'],
      subjectUrl: 'Subjects.html#subject-chinese',
    },
    chemistry: {
      label: 'Chemistry',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-chemistry',
    },
    biology: {
      label: 'Biology',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-biology',
    },
    physics: {
      label: 'Physics',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-physics',
    },
    mathematics: {
      label: 'Mathematics',
      levels: ['PSLE', 'O-Level E/A', 'A-Level H2'],
      subjectUrl: 'Subjects.html#subject-mathematics',
    },
    'computer-science': {
      label: 'Computer Science',
      levels: ['O-Level', 'A-Level H2', 'IB CS'],
      subjectUrl: 'Subjects.html#subject-computer-science',
    },
    geography: {
      label: 'Geography',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-geography',
    },
    history: {
      label: 'History',
      levels: ['O-Level', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-history',
    },
    economics: {
      label: 'Economics',
      levels: ['A-Level H1', 'A-Level H2', 'IB HL'],
      subjectUrl: 'Subjects.html#subject-economics',
    },
    'art-design': {
      label: 'Art & Design',
      levels: ['O-Level', 'A-Level H2', 'IB VA'],
      subjectUrl: 'Subjects.html#subject-art-design',
    },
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
    const requested = String(requestedLevel || '').trim().toLowerCase();
    const supported = String(supportedLevel || '').trim().toLowerCase();

    if (!requested || !supported) {
      return false;
    }

    return supported === requested || supported.startsWith(`${requested} `) || requested.startsWith(`${supported} `);
  }

  function findSubjectTarget(level, subject) {
    const subjectKey = normalizeSubjectKey(subject);
    const config = SUBJECTS[subjectKey];
    const subjectLabel = config ? config.label : String(subject || '').trim();
    const selectedLevel = String(level || '').trim();
    const supported = Boolean(
      config && config.levels.some((supportedLevel) => levelMatches(selectedLevel, supportedLevel)),
    );

    return {
      subjectKey,
      subjectLabel,
      level: selectedLevel,
      subjectUrl: config && supported ? config.subjectUrl : 'Subjects.html',
      tutorUrl: 'Tutors.html',
    };
  }

  function initMobileNav(document) {
    const nav = document.querySelector('[data-site-nav]');
    const toggle = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('[data-menu-panel]');

    if (!nav || !toggle || !menu) {
      return;
    }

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
      if (event.key === 'Escape') {
        setOpen(false);
      }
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
        const level = levelInput ? levelInput.value : '';
        const subject = subjectInput ? subjectInput.value : '';
        const complete = Boolean(level && subject);
        const target = findSubjectTarget(level, subject);

        if (subjectLink) {
          subjectLink.href = complete ? target.subjectUrl : 'Subjects.html';
          subjectLink.textContent = complete ? `View ${target.subjectLabel}` : 'View subjects';
        }

        if (tutorLink) {
          tutorLink.href = target.tutorUrl;
        }

        if (whatsAppLink) {
          whatsAppLink.href = complete
            ? buildWhatsAppUrl({ level, subject: target.subjectLabel })
            : buildWhatsAppUrl();
        }

        if (status) {
          status.textContent = complete
            ? `Selected: ${level} ${target.subjectLabel}`
            : 'Choose level and subject to prefill your WhatsApp message.';
        }
      }

      if (levelInput) {
        levelInput.addEventListener('change', update);
      }

      if (subjectInput) {
        subjectInput.addEventListener('change', update);
      }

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
    normalizeSubjectKey,
  };
});
