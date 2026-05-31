const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildWhatsAppUrl,
  findSubjectTarget,
  normalizeSubjectKey,
} = require('../public/js/site-interactions');

test('normalizeSubjectKey converts labels to URL-safe keys', () => {
  assert.equal(normalizeSubjectKey('Computer Science'), 'computer-science');
  assert.equal(normalizeSubjectKey('Chinese · 华文'), 'chinese');
  assert.equal(normalizeSubjectKey('Art & Design'), 'art-design');
});

test('findSubjectTarget returns anchored subject target for O-Level Chemistry', () => {
  assert.deepEqual(findSubjectTarget('O-Level', 'Chemistry'), {
    subjectKey: 'chemistry',
    subjectLabel: 'Chemistry',
    level: 'O-Level',
    subjectUrl: 'Subjects.html#subject-chemistry',
    tutorUrl: 'Tutors.html',
  });
});

test('findSubjectTarget returns anchored subject target for PSLE Mathematics', () => {
  assert.deepEqual(findSubjectTarget('PSLE', 'Mathematics'), {
    subjectKey: 'mathematics',
    subjectLabel: 'Mathematics',
    level: 'PSLE',
    subjectUrl: 'Subjects.html#subject-mathematics',
    tutorUrl: 'Tutors.html',
  });
});

test('findSubjectTarget falls back to subjects page when anchor is unavailable', () => {
  assert.deepEqual(findSubjectTarget('PSLE', 'Economics'), {
    subjectKey: 'economics',
    subjectLabel: 'Economics',
    level: 'PSLE',
    subjectUrl: 'Subjects.html',
    tutorUrl: 'Tutors.html',
  });
});

test('findSubjectTarget does not match partial level words', () => {
  assert.equal(findSubjectTarget('Level', 'Chemistry').subjectUrl, 'Subjects.html');
  assert.equal(findSubjectTarget('H', 'Chemistry').subjectUrl, 'Subjects.html');
});

test('buildWhatsAppUrl includes level and subject when provided', () => {
  assert.equal(
    buildWhatsAppUrl({ level: 'O-Level', subject: 'Chemistry' }),
    'https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20am%20looking%20for%20help%20with%20O-Level%20Chemistry.%20Could%20you%20help%20match%20a%20suitable%20tutor%3F',
  );
});

test('buildWhatsAppUrl uses generic enrolment copy without finder input', () => {
  assert.equal(
    buildWhatsAppUrl({}),
    'https://wa.me/6598624677?text=Hi%20JJ%20Tutorial%2C%20I%20would%20like%20to%20enrol.%20Could%20you%20help%20me%20get%20started%3F',
  );
});
