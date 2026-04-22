# Public Scheme Registration System

Public Scheme Registration System is a full-stack Node.js application where citizens can register, browse government schemes, apply online with supporting documents, track application status, and download an application PDF. Administrators can manage schemes and review applications from a secure dashboard.

## Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- EJS
- Bootstrap 5
- JWT authentication with HTTP-only cookies
- Multer for document uploads
- PDFKit for PDF generation

## Project Structure

```text
src/
├── config/
│   └── db.js
├── controllers/
├── middleware/
├── models/
├── public/
├── routes/
├── seed/
│   └── seedData.js
├── services/
├── utils/
├── views/
└── app.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root using `.env.example`.

```env
PORT=3000
MONGO_URI=your_mongodb_atlas_url
JWT_SECRET=replace_with_a_long_random_secret
SESSION_SECRET=replace_with_a_session_secret
```

3. Start the development server:

```bash
npm run dev
```

4. For production-style start:

```bash
npm start
```

## MongoDB Atlas Connection Guide

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a cluster if you do not already have one.
3. Create a database user with read/write access.
4. In Network Access, allow your current IP address.
5. Open the cluster and choose `Connect`.
6. Select `Drivers`, then copy the Node.js connection string.
7. Replace the password placeholder and paste the final value into `MONGO_URI` in your `.env` file.

Example:

```env
MONGO_URI=mongodb+srv://username:password@cluster-name.mongodb.net/public-scheme-registration?retryWrites=true&w=majority
```

## Seed Dummy Data

The application includes a backend seed script that clears existing records and inserts:

- 1 admin user
- 3 citizen users
- 7 realistic schemes

Run the seed script with:

```bash
node src/seed/seedData.js
```

Default seeded credentials:

- Admin: `admin@publicschemes.gov.in` / `Admin@123`
- Citizen: `ravi.kumar@example.com` / `Citizen@123`

## Features

- Citizen registration and login
- JWT-based authentication with HTTP-only cookies
- Scheme listing with search and pagination
- Scheme application with document uploads
- Duplicate application prevention
- Citizen application tracking
- Application PDF download
- Admin scheme CRUD
- Admin application review with status updates and remarks
- Flash messages and validation

## Routes

### Auth

- `POST /register`
- `POST /login`
- `GET /logout`

### Schemes

- `GET /schemes`
- `POST /schemes`
- `PUT /schemes/:id`
- `DELETE /schemes/:id`

### Applications

- `POST /apply/:schemeId`
- `GET /my-applications`
- `GET /admin/applications`
- `PUT /admin/application/:id/status`

## Notes

- All displayed scheme and application data is read from MongoDB.
- Uploaded documents are stored locally in `src/public/uploads`.
- Seed data is inserted from the backend only. No static frontend scheme data is used.
