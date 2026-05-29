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
