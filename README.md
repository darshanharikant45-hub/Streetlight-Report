# CityLight — Streetlight Fault Reporting

A municipal streetlight reporting portal built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Auth.js and Leaflet.

## Features

- Citizens register, submit photos and map locations, and track report updates.
- Administrators review reports, assign technicians and manage status and internal remarks.
- Technicians view assigned repairs and mark them fixed with a completion remark.
- The location picker supports browser geolocation and a draggable map pin.

## Setup

Requirements are Node.js 20.19 or newer, npm and PostgreSQL. Docker Compose can provide PostgreSQL.

1. Run npm install.
2. Copy .env.example to .env. Set DATABASE_URL to your database connection string and replace AUTH_SECRET with a long random secret.
3. Start PostgreSQL. For Docker, run docker compose up -d db. The example connection string matches this setup.
4. Run npx prisma migrate deploy and npm run db:seed.
5. Run npm run dev and open [localhost:3000](http://localhost:3000).

On Windows, npm run dev:local starts the existing local PostgreSQL 19 cluster when work/postgres-data exists and .env points to port 5433. This cluster is excluded from Git. A fresh clone can use the standard setup above.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@city.gov | CityLights!2026 |
| Technician | tech@gmail.com | tech@123 |
| Citizen | jordan.lee@example.com | Neighborhood!26 |

These credentials are for local demonstrations only. Replace them before deployment.

## Architecture

App Router pages and server actions enforce role-based access. Route handlers accept validated photo uploads and report submissions. Prisma migrations define users, reports, assignments, status history and internal remarks. Private uploads are stored under data/uploads through a replaceable storage adapter. Leaflet displays OpenStreetMap tiles. Browser location requires permission and a secure context such as HTTPS or localhost.

## Commands

- npm run lint checks source quality.
- npm run build creates a production build.
- npm run db:migrate -- --name change_name creates a development migration.
- npm run db:studio opens Prisma Studio.
