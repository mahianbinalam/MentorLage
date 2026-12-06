# MentorLage — Full-Stack Tuition Management Platform

A role-based tuition marketplace built with Next.js, Better Auth, Express.js, MongoDB, JWT, Stripe Checkout/Webhooks and ImgBB image hosting.

## Project structure

```text
mentorlage-fullstack/
├── client/                 # Next.js App Router frontend
│   ├── src/app/            # Pages and Better Auth API routes
│   ├── src/components/     # Shared UI components
│   ├── src/lib/            # Auth and API helpers
│   └── .env.example
├── server/                 # Express REST API
│   ├── src/config/         # MongoDB connection
│   ├── src/middleware/     # JWT and role authorization
│   ├── src/routes/         # Tuition, application, admin, payment APIs
│   ├── scripts/seed.js     # Demo tuition data
│   └── .env.example
└── README.md
```

## Requirements

- Node.js 20 or newer
- MongoDB Atlas or local MongoDB
- ImgBB API key (image upload)
- Stripe account and test-mode API keys (subscription checkout)

## 1. Install dependencies

Open a terminal in the `mentorlage-fullstack` root folder:

```bash
npm install
npm run install:all
```

## 2. Configure environment variables

Copy `client/.env.example` to `client/.env.local` and `server/.env.example` to `server/.env`.

Use the **same** `JWT_SECRET` value in both files. Use a long random secret (at least 32 characters). Configure the same MongoDB database in both apps. Replace all example credentials with your own values; never commit `.env` files.

### Client variables

- `MONGODB_URI`: MongoDB connection string used by Better Auth.
- `BETTER_AUTH_SECRET`: long random Better Auth secret.
- `BETTER_AUTH_URL`: `http://localhost:3000` locally.
- `NEXT_PUBLIC_APP_URL`: `http://localhost:3000` locally.
- `NEXT_PUBLIC_API_URL`: `http://localhost:5000/api` locally.
- `JWT_SECRET`: must exactly match the server value.
- `NEXT_PUBLIC_IMGBB_API_KEY`: ImgBB API key.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`: Stripe test credentials when needed.

### Server variables

- `PORT`: `5000` locally.
- `CLIENT_URL`: `http://localhost:3000` locally.
- `MONGODB_URI`: same database connection string.
- `JWT_SECRET`: same value as the client.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`: Stripe test credentials.
- `STUDENT_PLAN_PRICE_ID`, `TUTOR_PLAN_PRICE_ID`: recurring Stripe Price IDs for the plans you configure.

## 3. Run the application

From the project root:

```bash
npm run dev
```

Or run each app in a separate terminal:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

Frontend: http://localhost:3000  
Backend health check: http://localhost:5000/api/health

## 4. Add sample tuition posts

After configuring the server environment and starting MongoDB:

```bash
cd server
npm run seed
```

This inserts three approved sample tuition listings. They are demonstration listings, not real tutor accounts.

## 5. Create an administrator account

Public registration intentionally permits only `student` and `tutor` roles. Do not allow visitors to register as administrators.

1. Register a normal account through `/sign-up`.
2. In MongoDB Atlas, open the database used by Better Auth and its `user` collection.
3. Find your account by email and change its `role` field to `admin`.
4. Sign out and sign in again so the new session contains the updated role.

The admin dashboard provides overview statistics, user listing, tuition approval/rejection and payment records.

## 6. Stripe setup

1. Create recurring Products and Prices in Stripe test mode.
2. Put the corresponding Price IDs in `STUDENT_PLAN_PRICE_ID` and `TUTOR_PLAN_PRICE_ID`.
3. Run Stripe CLI locally and forward events to `http://localhost:5000/api/payments/webhook`:

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```

4. Copy the webhook signing secret printed by Stripe CLI into `STRIPE_WEBHOOK_SECRET`.
5. Test checkout using Stripe test cards. Do not use live keys for coursework testing.

The webhook records completed checkout sessions in the `payments` collection and upgrades the corresponding user to the `pro` plan.

## 7. ImgBB setup

Create an API key at https://api.imgbb.com/ and set `NEXT_PUBLIC_IMGBB_API_KEY` in `client/.env.local`. The profile editor and tutor tuition form upload images to ImgBB and store the returned image URL.

## 8. Main features

- Better Auth email/password registration and sign-in.
- Student and tutor role selection; admin role is assigned manually by the database owner.
- Session-derived short-lived JWT for Express API requests.
- Express JWT verification and role-based middleware.
- Public approved tuition browsing, search, filters and server-side pagination.
- Tuition detail page and student application submission.
- Tutor tuition creation, own tuition listing and applicant status management.
- Admin overview, user listing, tuition approval/rejection and transaction listing.
- Profile editing and ImgBB image upload.
- Stripe subscription Checkout and webhook processing.
- Responsive layout, loading states, empty states and toast feedback.

## 9. Deployment notes

Deploy the client and server as separate services. Set the production client URL in the server `CLIENT_URL`, the production client URL in `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`, and the deployed API URL in `NEXT_PUBLIC_API_URL`. Add all production environment variables in the hosting dashboards. Configure the production Stripe webhook endpoint as `https://YOUR_API_HOST/api/payments/webhook` and add the production frontend domain to any required authentication trusted-origin settings. Ensure MongoDB Atlas Network Access allows the deployed server to connect.

## Important implementation notes

- This is a complete coursework starter implementation, but third-party integrations cannot work until you supply valid MongoDB, ImgBB and Stripe credentials and configure the Stripe webhook.
- Better Auth's user collection is shared with the Express API for admin reporting and plan updates. Keep both apps pointed at the same MongoDB database.
- A successful Stripe webhook is required before the user's plan changes to `pro`; a redirect to the success page alone does not grant the plan.
- Review your institution's requirements and test every role using separate accounts before submission.
