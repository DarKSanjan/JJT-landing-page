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
