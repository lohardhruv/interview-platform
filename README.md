## Live Interview AI Platform

AI-powered mock interview platform with:
- 3D avatar interviewer
- Voice in/out (Web Speech + whisper)
- Interview analytics dashboard
- Resume analyzer that uses your historical performance

This repo contains:
- `backend/`: Node/Express + Supabase services and sockets
- `src/`: React SPA (Vite) front-end
- `prisma/` + `supabase-schema.sql`: database schema and docs

## Quick start

1. **Install dependencies**

   ```bash
   npm install
   # or
   pnpm install
   ```

2. **Environment variables**

   Create `.env` in the project root (and/or `.env.local` for frontend) based on the examples in the docs. At minimum you’ll need:

   - Supabase URL + anon key
   - GROQ / LLM key for chat + analysis
   - Any speech/whisper keys you use locally

3. **Database**

   - Create a Supabase project
   - Run `supabase-schema.sql` in the SQL editor to create `interviews`, `peer_*` tables and policies

4. **Run dev**

   Backend:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   Frontend (from repo root):

   ```bash
   npm run dev
   ```

5. **Models & assets**

   - Place local whisper / avatar models under `public/models` as described in `PIPELINE_VISUAL.md`
   - These large files are git-ignored; keep them local or use a model hosting bucket.

## License

This project is licensed under **CC BY-NC 4.0** for non‑commercial use.
For commercial use, contact the author to obtain a commercial license.
