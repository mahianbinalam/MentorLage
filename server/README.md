# MentorLage API

Express API for tuition posts, applications, admin operations and Stripe subscriptions.

- `GET /api/health` — health check
- `GET /api/tuitions` — approved tuition search/filter with server-side pagination
- `GET /api/tuitions/:id` — tuition details
- `POST /api/tuitions` — tutor creates a pending tuition post
- `GET /api/tuitions/manage/mine` — tutor's own posts
- `POST /api/applications` — student applies
- `GET /api/applications/mine` — student's applications
- `GET /api/applications/tutor` — tutor's applicants
- `PATCH /api/applications/:id/status` — tutor accepts/rejects an applicant
- `/api/admin/*` — admin-only overview, users, tuition approvals and payment records
- `POST /api/payments/checkout` — create Stripe subscription Checkout Session
- `POST /api/payments/webhook` — Stripe webhook

See the root README for setup, environment variables and deployment.
