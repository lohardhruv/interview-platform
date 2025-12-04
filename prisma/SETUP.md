# Prisma Setup Guide for Demo

## Quick Setup for Your Demo Today

### Step 1: Configure Database URL

Add this to your `.env` file (use your Supabase connection string):

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres?schema=public"
```

To get your connection string:
1. Go to Supabase Dashboard → Settings → Database
2. Copy the "Connection string" under "Connection pooling"
3. Replace `[YOUR-PASSWORD]` with your database password

### Step 2: Pull Existing Schema (if database already exists)

If you've already run `supabase-schema.sql`, pull the existing schema:

```bash
npx prisma db pull
```

This will update your `schema.prisma` to match your existing database.

### Step 3: Generate Prisma Client

```bash
npm run prisma:generate
```

### Step 4: Create Migration (Optional - if you want to track changes)

```bash
npm run prisma:migrate
```

Name it: `init` or `initial_schema`

### Step 5: Seed Demo Data

**IMPORTANT: This will add demo data to your database!**

```bash
npm run prisma:seed
```

This creates:
- 2 demo users (John Doe, Jane Smith)
- 8 interviews with varying scores (showing improvement trend)
- 2 peer rooms
- 2 peer meeting scores

### Step 6: Verify Data

Open Prisma Studio to view the data:

```bash
npm run prisma:studio
```

This opens a web interface at `http://localhost:5555` where you can browse all tables.

## Demo Data Details

The seed script creates realistic demo data:

**Interviews:**
- 7 completed interviews with scores ranging from 75-92
- Shows improvement trend (75 → 92 over time)
- 1 incomplete interview
- Various job titles and companies
- Feedback scores for technical and soft skills

**Peer Meetings:**
- 2 completed peer practice sessions
- Scores: 85 and 90
- Feedback comments included

**Users:**
- John Doe (main demo user)
- Jane Smith (peer practice partner)

## Notes

- The seed script uses `upsert` so it's safe to run multiple times
- Demo user IDs are fixed UUIDs for consistency
- All dates are relative to current time (showing recent activity)

## Troubleshooting

**Error: Can't reach database**
- Check your `DATABASE_URL` in `.env`
- Verify Supabase project is active
- Check network/firewall settings

**Error: Schema mismatch**
- Run `npx prisma db pull` to sync with existing database
- Or run `npx prisma migrate reset` to start fresh (⚠️ deletes all data)

**Error: Seed fails**
- Make sure you've run `npm run prisma:generate` first
- Check that tables exist in your database
- Verify user IDs don't conflict with existing auth.users



