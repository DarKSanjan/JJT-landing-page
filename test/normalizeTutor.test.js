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
    role: 'English & Literature',
    tag: 'Senior Tutor',
    initials: 'SR',
    bio: 'Essay specialist.',
    degree: 'B.A. Eng Lit, Cambridge',
    teaching: '7 years',
    levels: 'Sec · JC',
    subjects: ['English', 'Literature', 'GP'],
    portraitClass: 'pt-1',
    sortOrder: 2,
    loggedLessonCount: 0,
    estimatedLessonCount: 0,
    lessonLabel: 'Lesson data pending',
    activeSinceYear: 2024
  });
});

test('derives public tutor details from live users plus lesson stats', () => {
  const tutor = normalizeTutor({
    _id: '696f8ccd86a2ca233fb4f047',
    name: 'Bryan Khoo',
    role: 'tutor',
    title: 'Mr',
    isCoFounder: true,
    email: 'private@example.com',
    contactNumber: '99999999',
    profileImage: 'https://example.com/bryan.jpg',
    educationHistory: [
      { level: "GCE 'A' Level", institution: 'Hwa Chong Institution', yearGraduated: 2021 },
      { level: "Bachelor's Degree", institution: 'Singapore University of Technology and Design', major: 'Engineering Systems and Design', yearGraduated: 2028 }
    ],
    lessonCount: 36,
    firstLessonDate: new Date('2026-01-11T00:00:00.000Z'),
    lastLessonDate: new Date('2026-05-11T00:00:00.000Z'),
    lessonSubjects: [
      'Sec 2 G3 Lower-Secondary Science',
      'Pri 4 STD Mathematics',
      'Sec 2 G3 Elementary Mathematics'
    ]
  }, 1);

  assert.equal(tutor.name, 'Bryan Khoo');
  assert.equal(tutor.role, 'Mathematics & Science');
  assert.equal(tutor.tag, 'Co-Founder');
  assert.equal(tutor.degree, "Bachelor's Degree, SUTD · Engineering Systems and Design");
  assert.equal(tutor.teaching, 'Since 2021');
  assert.equal(tutor.levels, 'Sec · Pri');
  assert.deepEqual(tutor.subjects, ['Mathematics', 'Science']);
  assert.equal(tutor.activeSinceYear, 2021);
  assert.equal(tutor.estimatedLessonCount, 270);
  assert.equal(tutor.lessonLabel, '500+ lessons taught');
  assert.equal(tutor.imageUrl, 'https://example.com/bryan.jpg');
  assert.equal(Object.hasOwn(tutor, 'email'), false);
  assert.equal(Object.hasOwn(tutor, 'contactNumber'), false);
});

test('projects lesson volume over 2.5 years and marks known long-running tutors', () => {
  const tutor = normalizeTutor({
    _id: 'pei-xuan',
    name: 'Ong Pei Xuan',
    role: 'tutor',
    lessonCount: 10,
    firstLessonDate: new Date('2026-01-01T00:00:00.000Z'),
    lastLessonDate: new Date('2026-04-01T00:00:00.000Z'),
    lessonSubjects: ['Sec 2 G3 Mathematics']
  }, 0);

  assert.equal(tutor.activeSinceYear, 2021);
  assert.equal(tutor.estimatedLessonCount, 100);
  assert.equal(tutor.lessonLabel, '100+ lessons taught');
  assert.equal(tutor.teaching, 'Since 2021');
});

test('shows lessons taught instead of default since dates for other tutors', () => {
  const tutor = normalizeTutor({
    _id: 'active-tutor',
    name: 'Active Tutor',
    role: 'tutor',
    lessonCount: 12,
    firstLessonDate: new Date('2026-01-01T00:00:00.000Z'),
    lastLessonDate: new Date('2026-05-01T00:00:00.000Z'),
    lessonSubjects: ['Pri 5 STD Science']
  }, 0);

  assert.equal(tutor.activeSinceYear, 2024);
  assert.equal(tutor.lessonLabel, '90+ lessons taught');
  assert.equal(tutor.teaching, '90+ lessons taught');
});

test('escapes HTML before rendering strings into tutor cards', () => {
  assert.equal(escapeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
});
