# JJ Tutorial Landing Page

Landing page for JJ Tutorial Singapore, a tuition matching service for PSLE, O-Level, A-Level, IGCSE, and IB students.

The site is a static HTML/CSS/JavaScript experience served by a small Express app. It includes pages for the home experience, tutor profiles, subject coverage, SEO metadata, a sitemap, and an API endpoint for live tutor data from MongoDB.

## Pages

- `JJ Tutorial Landing Page.html` - Home page
- `Tutors.html` - Tutor profile and tutor listing page
- `Subjects.html` - Subjects and examination boards page
- `robots.txt` and `sitemap.xml` - Search engine metadata

## Tech Stack

- Node.js
- Express
- MongoDB driver
- Vanilla HTML, CSS, and JavaScript
- Node test runner
- Vercel deployment configuration

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file from the example:

```bash
cp .env.example .env
```

Update `.env` with the MongoDB connection details used for live tutor data.

Run the site locally:

```bash
npm run dev
```

The app runs at `http://localhost:8432` by default.

## Scripts

- `npm start` - Start the Express server
- `npm run dev` - Start the Express server for local development
- `npm test` - Run the Node test suite

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Local server port. Defaults to `8432`. |
| `MONGODB_URI` | MongoDB connection string for tutor and lesson data. |
| `MONGODB_DB` | MongoDB database name. |
| `MONGODB_TUTORS_COLLECTION` | Tutors collection name. |
| `MONGODB_LESSONS_COLLECTION` | Lessons collection name. |
| `TUTORS_CACHE_TTL_MS` | Tutor API cache duration in milliseconds. |

## API

`GET /api/tutors` returns normalized tutor data and cache metadata:

```json
{
  "tutors": [],
  "meta": {
    "count": 0,
    "cache": {}
  }
}
```

## Deployment

The project includes `vercel.json` for deploying the Express server with the required static files bundled into the Vercel function.

Set the MongoDB environment variables in Vercel before deploying if live tutor data is required.
