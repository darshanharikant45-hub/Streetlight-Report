<<<<<<< HEAD
# CityLight — Streetlight Fault Reporting

A full-stack civic reporting app built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Auth.js credentials, Zod, and Leaflet/OpenStreetMap. It includes a public landing page, citizen registration and fault reporting, citizen report tracking, and a protected municipal operations dashboard.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- PostgreSQL 14 or newer, running locally or through a hosted instance
- Docker Compose (optional, for the included local database)

## Setup

1. Start a local PostgreSQL database with `docker compose up -d db`, or prepare your own PostgreSQL database.
2. Install packages: `npm install`
3. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL database. Set `AUTH_SECRET` to a long random value (for example, `npx auth secret`). The demo admin email/password can be changed with `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD` before seeding. In production, set `AUTH_TRUST_HOST=true` only when the app is behind a trusted host or reverse proxy.
4. Create the schema: `npm run db:migrate -- --name init`
5. Add demo users and reports: `npm run db:seed`
6. Start the app: `npm run dev`
7. Open [http://localhost:3000](http://localhost:3000).

The seed creates an administrator using `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD`, defaulting to **admin@city.gov** / **CityLights!2026**. It also creates a sample citizen (**jordan.lee@example.com** / **Neighborhood!26**). Change these before sharing a deployed demo. Seed data uses fictional names, addresses, and locations.

### Database commands

- `npm run db:migrate -- --name describe-change` — create and apply a development migration.
- `npm run db:seed` — upsert demo accounts and reports.
- `npm run db:studio` — open Prisma Studio.
- `npm run build` — create the production build.

The initial SQL migration is committed in `prisma/migrations/20261214000000_init/`. For a fresh database the normal migrate command creates the migration history and applies schema changes. For an existing populated production database, review migrations before applying them.

## Architecture

- `src/app` contains App Router pages, Route Handlers, and Server Actions. Public pages share server rendered data; the map picker is a client only Leaflet component.
- `src/auth.ts` configures Auth.js Credentials with bcrypt password verification and a JWT session carrying the user role. `src/lib/access.ts` performs server side session and role checks. Protected pages and each protected action check authorization at the server boundary.
- `prisma/schema.prisma` separates citizen accounts, reports, public status history, and internal admin remarks. Citizen detail queries select only reports owned by the signed in user and never fetch internal remarks.
- `src/lib/validation.ts` holds Zod schemas used by server actions. The browser form also gives immediate input guidance. Uploads are limited to JPEG, PNG, and WebP, 5 MB, checked against the file signature, and saved with generated names to `public/uploads`.
- Uploaded photos use an `UPLOAD_DIR` setting and a small upload endpoint. Photos are stored outside the public web folder and streamed only to the report owner or an administrator. The storage layer can be replaced with Cloudinary or object storage later. The default local filesystem store is for local/single instance demos; use durable object storage for deployments whose filesystem is ephemeral.
- Internal remarks have their own table and admin only read/write path. Citizen visible updates are separate public notes in `StatusHistory`.

## Security and deployment notes

Keep `.env` and `public/uploads` out of source control. Use HTTPS in production and a unique random `AUTH_SECRET`. Configure a production PostgreSQL service and durable private image storage; review retention, backups, and any city privacy policy before real citizen data is accepted. The included seed credentials and all seed reports are demonstration data only.

## Project structure

```text
src/app/                 Public, citizen, admin pages; API; server actions
src/components/          Shared navigation, forms, maps, and report UI
src/lib/                 Prisma client, authorization, Zod validation
prisma/schema.prisma     PostgreSQL data model
prisma/migrations/       Initial PostgreSQL migration
prisma/seed.ts           Demo administrator, citizen, and report history
public/demo/             Local illustrative demo report images
data/uploads/            Private local citizen uploads (ignored by Git)
```
=======
# Streetlight-Report
>>>>>>> 80ac49e11772f06434db6218d6ea7dbdbc371cd9
