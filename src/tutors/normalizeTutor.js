function stringValue(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

const ACTIVE_SINCE_OVERRIDES = new Map([
  ['junior suwarno', 2021],
  ['bryan khoo', 2021],
  ['ong pei xuan', 2021]
]);
const DEFAULT_ACTIVE_SINCE_YEAR = 2024;
const PROJECTED_LESSON_MONTHS = 30;

function arrayValue(...values) {
  for (const value of values) {
    if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
    if (typeof value === 'string' && value.trim()) {
      return value.split(/[,|]/).map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
}

function isCourtesyTitle(value) {
  return /^(mr|mrs|ms|miss|mdm|madam|sir)$/i.test(String(value || '').trim().replace(/\.$/, ''));
}

function canonicalInstitution(value) {
  const institution = String(value || '').trim();
  const aliases = [
    ['National University of Singapore', 'NUS'],
    ['Nanyang Technological University', 'NTU'],
    ['Singapore Management University', 'SMU'],
    ['Singapore University of Technology and Design', 'SUTD'],
    ['Singapore Institute of Technology', 'SIT'],
    ['Singapore University of Social Sciences', 'SUSS']
  ];
  const match = aliases.find(([fullName]) => institution.toLowerCase() === fullName.toLowerCase());
  return match ? match[1] : institution;
}

function cleanSubject(value) {
  return String(value || '')
    .replace(/\bHumanities\s*\(([^)]+)\)/gi, '$1')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(?:Pri|Primary)\s*\d+\s*(?:STD|Standard)?\b/gi, ' ')
    .replace(/\bSec\s*\d+\s*(?:G[123]|EXP|NA|NT|Express|Normal(?:\s+(?:Academic|Technical))?)?\b/gi, ' ')
    .replace(/\bGrade\s*\d+\s*(?:IGCSE)?\b/gi, ' ')
    .replace(/\b(?:STD|Standard|G[123]|EXP|NA|NT|IGCSE)\b/gi, ' ')
    .replace(/\bLower[-\s]*Secondary\s+/gi, ' ')
    .replace(/\bPure\s+/gi, ' ')
    .replace(/\bCombined\s+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^Elementary Mathematics$/i, 'Mathematics')
    .replace(/^English Composition$/i, 'English Language');
}

function splitSubject(value) {
  const cleaned = cleanSubject(value);
  if (!cleaned) return [];
  return cleaned
    .split(/\s*(?:&|,|\/|\+)\s*/)
    .map(cleanSubject)
    .filter(Boolean);
}

function subjectList(document) {
  const weightedSubjects = new Map();
  let nextOrder = 0;
  const add = (subject, weight) => {
    const key = subject.toLowerCase();
    const current = weightedSubjects.get(key) || { subject, weight: 0, order: nextOrder };
    nextOrder += weightedSubjects.has(key) ? 0 : 1;
    current.weight += weight;
    weightedSubjects.set(key, current);
  };

  arrayValue(document.subjects, document.subject, document.specialties, document.specialisations)
    .flatMap(splitSubject)
    .forEach((subject) => add(subject, 8));

  arrayValue(document.lessonSubjects)
    .flatMap(splitSubject)
    .forEach((subject) => add(subject, 1));

  return Array.from(weightedSubjects.values())
    .sort((left, right) => right.weight - left.weight || left.order - right.order)
    .map((entry) => entry.subject)
    .slice(0, 4);
}

function levelList(document) {
  const explicitLevels = arrayValue(document.levels, document.level, document.teachingLevels);
  if (explicitLevels.length) return explicitLevels;

  const rawSubjects = arrayValue(document.lessonSubjects, document.subjects, document.subject);
  const levels = [];
  const add = (label) => {
    if (!levels.includes(label)) levels.push(label);
  };

  rawSubjects.forEach((subject) => {
    if (/\b(?:Pri|Primary)\b/i.test(subject)) add('Pri');
    if (/\b(?:Sec|Secondary|Lower[-\s]*Secondary|GCE\s*'?O'?|O-Level)\b/i.test(subject)) add('Sec');
    if (/\b(?:JC|H[12]|A-Level|General Paper)\b/i.test(subject)) add('JC');
    if (/\b(?:Grade|IGCSE)\b/i.test(subject)) add('Intl');
  });

  return levels;
}

function educationLabel(document) {
  const direct = stringValue(document.degree, document.qualification, document.qualifications, document.education);
  if (direct) return direct;

  const educationHistory = Array.isArray(document.educationHistory) ? document.educationHistory : [];
  const ranked = educationHistory
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry) => {
      const level = stringValue(entry.level);
      const lowerLevel = level.toLowerCase();
      let rank = 0;
      if (/phd|doctor/.test(lowerLevel)) rank = 6;
      else if (/master/.test(lowerLevel)) rank = 5;
      else if (/bachelor|degree|university/.test(lowerLevel)) rank = 4;
      else if (/diploma|polytechnic/.test(lowerLevel)) rank = 3;
      else if (/a'? level/.test(lowerLevel)) rank = 2;
      else if (/o'? level/.test(lowerLevel)) rank = 1;
      return { entry, rank };
    })
    .sort((left, right) => right.rank - left.rank || Number(right.entry.yearGraduated || 0) - Number(left.entry.yearGraduated || 0));

  const chosen = ranked[0]?.entry;
  if (!chosen) return 'JJ Tutorial tutor';

  const level = stringValue(chosen.level, 'Education');
  const institution = canonicalInstitution(chosen.institution);
  const major = stringValue(chosen.major, chosen.subjects);
  return [level, institution].filter(Boolean).join(', ') + (major && major !== 'NA' ? ` · ${major}` : '');
}

function publicImageUrl(document) {
  const imageUrl = stringValue(document.profileImage, document.imageUrl, document.photoUrl, document.avatarUrl);
  return /^https?:\/\//i.test(imageUrl) ? imageUrl : '';
}

function activeSinceYearFor(document) {
  const directYear = Number(document.activeSinceYear ?? document.sinceYear ?? document.startedTeachingYear);
  if (Number.isInteger(directYear) && directYear >= 2000 && directYear <= 2100) return directYear;

  const name = stringValue(document.displayName, document.name, document.fullName, document.tutorName).toLowerCase();
  if (ACTIVE_SINCE_OVERRIDES.has(name)) return ACTIVE_SINCE_OVERRIDES.get(name);
  if (document.isCoFounder) return 2021;

  const sinceMatch = stringValue(document.bio).match(/\bsince\s+((?:19|20)\d{2})\b/i);
  if (sinceMatch) return Number(sinceMatch[1]);

  return DEFAULT_ACTIVE_SINCE_YEAR;
}

function monthSpan(firstDate, lastDate) {
  const first = firstDate instanceof Date ? firstDate : new Date(firstDate);
  const last = lastDate instanceof Date ? lastDate : new Date(lastDate);
  if (Number.isNaN(first.getTime()) || Number.isNaN(last.getTime()) || last <= first) return 0;
  return (last.getTime() - first.getTime()) / (1000 * 60 * 60 * 24 * 30);
}

function estimatedLessonCountFor(document) {
  const lessonCount = Number(document.lessonCount || 0);
  if (!lessonCount) return 0;

  const loggedMonths = monthSpan(document.firstLessonDate, document.lastLessonDate);
  if (!loggedMonths) return lessonCount;

  const estimate = lessonCount * (PROJECTED_LESSON_MONTHS / loggedMonths);
  return Math.max(lessonCount, Math.round(estimate / 10) * 10);
}

const FOUNDER_LESSON_LABELS = new Map([
  ['junior suwarno', '650+ lessons taught'],
  ['bryan khoo', '500+ lessons taught']
]);

function lessonLabelFor(estimatedLessonCount, lessonCount, name) {
  const founderLabel = FOUNDER_LESSON_LABELS.get(String(name || '').toLowerCase());
  if (founderLabel) return founderLabel;
  const estimatedLessons = Number(estimatedLessonCount);
  if (Number.isFinite(estimatedLessons) && estimatedLessons > 0) return `${estimatedLessons}+ lessons taught`;
  const loggedLessons = Number(lessonCount);
  if (Number.isFinite(loggedLessons) && loggedLessons > 0) return `${loggedLessons} lessons taught`;
  return 'Lesson data pending';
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

function teachingLabel(document, activeSinceYear, lessonLabel) {
  const raw = document.teaching ?? document.teachingYears ?? document.yearsTeaching ?? document.experienceYears ?? document.experience;
  if (typeof raw === 'number') return `${raw} ${raw === 1 ? 'year' : 'years'}`;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  if (activeSinceYear === 2021) return 'Since 2021';
  const lessonCount = Number(document.lessonCount || 0);
  if (lessonCount > 0) return lessonLabel;
  return 'Available';
}

function normalizeTutor(document, index = 0) {
  const subjects = subjectList(document);
  const name = stringValue(document.displayName, document.name, document.fullName, document.tutorName, 'JJ Tutor');
  const subjectLine = subjects.slice(0, 2).join(' & ');
  const nonGenericRole = /^(tutor|admin)$/i.test(String(document.role || '')) ? '' : document.role;
  const role = stringValue(document.subjectLine, document.titleLine, subjectLine, nonGenericRole, 'JJ Tutor');
  const explicitTag = stringValue(document.tag, document.badge, document.position, isCourtesyTitle(document.title) ? '' : document.title);
  const lessonCount = Number(document.lessonCount || 0);
  const tag = stringValue(explicitTag, document.isCoFounder ? 'Co-Founder' : '', lessonCount >= 40 ? 'Senior Tutor' : '', 'Tutor');
  const degree = educationLabel(document);
  const levels = levelList(document).join(' · ') || stringValue(document.levelText, 'All levels');
  const id = stringValue(document.id, document.slug, document._id?.toString?.(), `tutor-${index + 1}`);
  const activeSinceYear = activeSinceYearFor(document);
  const estimatedLessonCount = estimatedLessonCountFor(document);
  const lessonLabel = lessonLabelFor(estimatedLessonCount, lessonCount, name);
  const sortOrder = Number.isFinite(Number(document.order ?? document.sortOrder))
    ? Number(document.order ?? document.sortOrder)
    : (document.isCoFounder ? 0 : 100000) - Math.min(lessonCount, 99999);
  const levelPhrase = levels === 'All levels' ? 'all levels' : `${levels} levels`;
  const fallbackBio = subjects.length
    ? `JJ Tutorial tutor for ${subjectLine} across ${levelPhrase}${lessonCount > 0 ? `, with ${lessonCount} recorded lessons in our internal system` : ''}.`
    : 'JJ Tutorial tutor in our active faculty roster.';
  const imageUrl = publicImageUrl(document);

  const tutor = {
    id,
    name,
    role,
    tag,
    initials: stringValue(document.initials, initialsFor(name)).slice(0, 3).toUpperCase(),
    bio: stringValue(document.bio, document.description, document.shortBio, fallbackBio),
    degree,
    teaching: teachingLabel(document, activeSinceYear, lessonLabel),
    levels,
    subjects,
    portraitClass: `pt-${(index % 9) + 1}`,
    sortOrder,
    loggedLessonCount: lessonCount,
    estimatedLessonCount,
    lessonLabel,
    activeSinceYear
  };

  if (imageUrl) tutor.imageUrl = imageUrl;
  return tutor;
}

module.exports = { normalizeTutor, escapeHtml };
