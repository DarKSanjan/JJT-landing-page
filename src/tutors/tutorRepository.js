const { MongoClient } = require('mongodb');
const { normalizeTutor } = require('./normalizeTutor');

function createTutorRepository({ uri, dbName, collectionName, lessonsCollectionName }) {
  if (!uri) throw new Error('MONGODB_URI is required');
  if (!dbName) throw new Error('MONGODB_DB is required');
  if (!collectionName) throw new Error('MONGODB_TUTORS_COLLECTION is required');

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000
  });

  let connectPromise = null;

  async function database() {
    if (!connectPromise) connectPromise = client.connect();
    await connectPromise;
    return client.db(dbName);
  }

  async function fetchLessonStats(databaseInstance, tutorIds) {
    if (!lessonsCollectionName || !tutorIds.length) return new Map();

    const stats = await databaseInstance.collection(lessonsCollectionName).aggregate([
      { $match: { tutor: { $in: tutorIds } } },
      {
        $group: {
          _id: '$tutor',
          lessonCount: { $sum: 1 },
          lessonSubjects: { $push: '$subject' },
          lessonModes: { $addToSet: '$mode' },
          firstLessonDate: { $min: '$date' },
          lastLessonDate: { $max: '$date' }
        }
      }
    ]).toArray();

    return new Map(stats.map((stat) => [String(stat._id), stat]));
  }

  async function fetchTutors() {
    const databaseInstance = await database();
    const tutorsCollection = databaseInstance.collection(collectionName);
    const usesUserCollection = collectionName === 'users';
    const filter = usesUserCollection
      ? { role: 'tutor', isActive: true }
      : {
          visible: { $ne: false },
          active: { $ne: false },
          isActive: { $ne: false }
        };

    const documents = await tutorsCollection
      .find(filter, {
        projection: {
          name: 1,
          displayName: 1,
          fullName: 1,
          tutorName: 1,
          role: 1,
          subjectLine: 1,
          titleLine: 1,
          tag: 1,
          badge: 1,
          title: 1,
          position: 1,
          bio: 1,
          description: 1,
          shortBio: 1,
          subjects: 1,
          subject: 1,
          specialties: 1,
          specialisations: 1,
          levels: 1,
          level: 1,
          teachingLevels: 1,
          levelText: 1,
          degree: 1,
          qualification: 1,
          qualifications: 1,
          education: 1,
          educationHistory: 1,
          profileImage: 1,
          imageUrl: 1,
          photoUrl: 1,
          avatarUrl: 1,
          teaching: 1,
          teachingYears: 1,
          yearsTeaching: 1,
          experienceYears: 1,
          experience: 1,
          isCoFounder: 1,
          order: 1,
          sortOrder: 1,
          slug: 1
        }
      })
      .sort(usesUserCollection ? { isCoFounder: -1, name: 1 } : { order: 1, sortOrder: 1, name: 1 })
      .toArray();

    const lessonStats = await fetchLessonStats(databaseInstance, documents.map((document) => document._id).filter(Boolean));

    return documents
      .map((document, index) => normalizeTutor({
        ...document,
        ...(lessonStats.get(String(document._id)) || {})
      }, index))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }

  async function close() {
    await client.close();
    connectPromise = null;
  }

  return { fetchTutors, close };
}

module.exports = { createTutorRepository };
