# Prisma Migrations

This directory contains Prisma migration files for the database schema.

## Setup

1. Make sure your `.env` file has the `DATABASE_URL` set to your Supabase PostgreSQL connection string:
   ```
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres"
   ```

2. Generate Prisma Client:
   ```bash
   npm run prisma:generate
   ```

3. Create a new migration:
   ```bash
   npm run prisma:migrate
   ```

4. Apply migrations to production:
   ```bash
   npm run prisma:deploy
   ```

5. Seed the database with demo data:
   ```bash
   npm run prisma:seed
   ```

## Note

Since you're using Supabase, the database schema is already defined in `supabase-schema.sql`. 
Prisma migrations here are for version control and can be used to sync schema changes.

If you've already run the Supabase schema, you can use:
```bash
npx prisma db pull
```
to pull the existing schema into Prisma.



