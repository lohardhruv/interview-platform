# Prisma Setup

This directory contains Prisma configuration for database management.

## Files

- `schema.prisma` - Prisma schema definition (matches Supabase database structure)
- `seed.js` - Seed script with demo data for your presentation
- `migrations/` - Database migration files
- `SETUP.md` - Detailed setup instructions
- `QUICK_DEMO_SETUP.sh` - Automated setup script

## Quick Start for Demo

See `../DEMO_SEED_INSTRUCTIONS.md` for step-by-step instructions.

**TL;DR:**
1. Add `DATABASE_URL` to `.env`
2. Run `npm run prisma:generate`
3. Run `npm run prisma:seed`
4. Done! 🎉

## Schema Overview

The schema includes:
- `UserProfile` - User profiles
- `Interview` - AI interview sessions with scores and feedback
- `PeerRoom` - Peer practice rooms
- `PeerRoomParticipant` - Room participants
- `PeerMeetingScore` - Peer meeting feedback scores

## Seed Data

The seed script creates:
- 2 demo users
- 8 interviews (showing improvement trend)
- 2 peer practice rooms
- 2 peer meeting scores

All data is designed to showcase the analytics dashboard and resume analyzer features.



