## Skillion LMS

A mini LMS with roles (Learner, Creator, Admin). Creators submit courses, Admins approve/publish, Learners enroll, complete lessons, and get certificates. Built with React (Vite) and Node.js/Express (MVC) + MongoDB.

### Tech
- Frontend: React, React Router, Vite
- Backend: Node.js, Express, Mongoose (MongoDB)
- APIs: REST + JSON
- DevOps: GitHub Codespaces, GitHub Actions CI, deploy-ready for GitHub Pages (frontend) or Vercel

### Getting Started
1) Backend
```
cd backend
npm install
cp .env.example .env   # or set MONGO_URI/JWT_SECRET/PORT
npm run dev            # starts at http://localhost:4000
```

Seed sample data (admin/creator/learner accounts, sample published course):
```
cd backend
npm run seed
```

2) Frontend
```
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:4000/api
npm run dev            # opens Vite dev server
```

### Test Credentials
- Admin: admin@example.com / admin123
- Creator: creator@example.com / creator123
- Learner: learner@example.com / learner123

### Judge Flow
1. Creator applies: POST `/api/users/creator/apply` (auth)
2. Admin approves creator: POST `/api/users/admin/creator/:userId/approve` (admin)
3. Creator creates course + lessons, submits: `/api/courses` + `/api/lessons/course/:courseId` + `/api/courses/:id/submit`
4. Admin approves + publishes: `/api/courses/:id/approve` + `/api/courses/:id/publish`
5. Learner enrolls: POST `/api/enrollments/enroll`
6. Learner completes all lessons: POST `/api/enrollments/complete`
7. Certificate: POST `/api/enrollments/:enrollmentId/certificate`

### API Summary
- Auth
  - POST `/api/auth/register` (Idempotency-Key supported)
  - POST `/api/auth/login`

- Users
  - GET `/api/users/me` (auth)
  - POST `/api/users/creator/apply` (auth, Idempotency-Key)
  - POST `/api/users/admin/creator/:userId/approve` (admin, Idempotency-Key)

- Courses
  - GET `/api/courses?limit=&offset=` → `{ items, next_offset }` (published only)
  - GET `/api/courses/:id` → `{ course, lessons }` (published only)
  - GET `/api/courses/me/list` (creator)
  - POST `/api/courses` (creator, Idempotency-Key)
  - PATCH `/api/courses/:id` (creator)
  - POST `/api/courses/:id/submit` (creator, Idempotency-Key)
  - GET `/api/courses/admin/submitted` (admin)
  - POST `/api/courses/:id/approve` (admin, Idempotency-Key)
  - POST `/api/courses/:id/publish` (admin, Idempotency-Key)

- Lessons
  - GET `/api/lessons/course/:courseId` → ordered list (unique `order` enforced)
  - POST `/api/lessons/course/:courseId` (creator, Idempotency-Key)

- Enrollments
  - POST `/api/enrollments/enroll` (auth, Idempotency-Key)
  - POST `/api/enrollments/complete` (auth, Idempotency-Key) body: `{ lessonId }`
  - GET `/api/enrollments/progress` (auth)
  - POST `/api/enrollments/:enrollmentId/certificate` (auth, Idempotency-Key) → `{ certificate: { serialHash } }`

### API Behaviors
- Pagination: `?limit=&offset=` returns `{ items, next_offset }`
- Idempotency: All POST creates accept `Idempotency-Key` header and return the cached response on replays
- Rate Limits: `60 req/min/user` (per-IP globally; per-user on auth routes). Exceeding returns:
  ```json
  { "error": { "code": "RATE_LIMIT" } }
  ```
- Error Format (uniform):
  ```json
  { "error": { "code": "FIELD_REQUIRED", "field": "email", "message": "Email is required" } }
  ```
- CORS: open during judging
- Auth: JWT via `Authorization: Bearer <token>`

### Example Requests
- Register
```
curl -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: abc123' \
  -d '{"name":"Test","email":"test@example.com","password":"test123"}'
```

- Login
```
curl -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

- List courses
```
curl http://localhost:4000/api/courses?limit=10&offset=0
```

### Frontend Pages
- `/courses`, `/courses/:id`, `/learn/:lessonId`, `/progress`
- `/creator/apply`, `/creator/dashboard`
- `/admin/review/courses`

### Deployment
- Frontend: static build with `npm run build` in `frontend/` (works on GitHub Pages or Vercel). Configure `VITE_API_URL` to point to your backend.
- Backend: deploy to any Node host (Railway/Render/Vercel serverless if adapted). Ensure `MONGO_URI` and `JWT_SECRET` are set.

### CI
GitHub Actions workflow runs install and build for frontend and basic backend checks.



