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
let tutorRepository = null;

function getTutorCache() {
  if (tutorCache) return tutorCache;

  tutorRepository = createTutorRepository({
    uri: process.env.MONGODB_URI,
    dbName: process.env.MONGODB_DB,
    collectionName: process.env.MONGODB_TUTORS_COLLECTION || 'tutors',
    lessonsCollectionName: process.env.MONGODB_LESSONS_COLLECTION || 'lessons'
  });

  tutorCache = createTutorCache({
    ttlMs: Number(process.env.TUTORS_CACHE_TTL_MS || 300000),
    fetchTutors: tutorRepository.fetchTutors
  });

  return tutorCache;
}

app.get('/api/debug', async (req, res) => {
  const { MongoClient } = require('mongodb');
  const uri = process.env.MONGODB_URI;
  const db = process.env.MONGODB_DB;
  const col = process.env.MONGODB_TUTORS_COLLECTION || 'tutors';
  if (!uri) return res.json({ error: 'NO_URI', env: Object.keys(process.env).filter(k => k.startsWith('MONGO')) });
  try {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    const count = await client.db(db).collection(col).countDocuments({ role: 'tutor', isActive: true });
    const total = await client.db(db).collection(col).countDocuments({});
    await client.close();
    res.json({ db, col, matchingTutors: count, totalDocs: total });
  } catch (e) {
    res.json({ error: e.message });
  }
});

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

module.exports = app;

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`JJ Tutorial site running at http://localhost:${port}`);
  });

  async function shutdown() {
    server.close(async () => {
      if (tutorRepository) await tutorRepository.close();
      process.exit(0);
    });
  }

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
