# Technician portal

Apply the database migration and generate the Prisma client with

    npx prisma migrate deploy
    npx prisma generate
    npm run db:seed

The seed creates the demo technician account

- Email: tech@gmail.com
- Password: tech@123
- Name: Ajaykumar

Set DEMO_TECHNICIAN_PASSWORD before seeding to choose a different password for a newly created demo technician.

Open /technician/login to sign in. An administrator can open a report under All reports and select a technician in Assign technician. The technician dashboard lists assigned repairs. Open a repair to see its photo and map, start work, and mark it fixed with a required remark visible to the citizen. The status history records each change.

Technician accounts are created by staff provisioning or the seed script. Public registration creates citizen accounts.
