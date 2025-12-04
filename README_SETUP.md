# InterviewAI - Complete Setup Guide

## Overview
This is a comprehensive AI-powered interview practice platform with the following features:
- Landing page with authentication (Supabase)
- User dashboard with progress tracking
- 3D interview room with pre-interview setup
- Peer-to-peer practice rooms
- Resume analyzer
- Job suggestions
- Comprehensive analytics

## Prerequisites
- Node.js 18+ installed
- Supabase account
- Google Gemini API key
- Azure Speech Services credentials

## Setup Instructions

### 1. Clone and Install Dependencies
```bash
npm install
```

### 2. Setup Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the SQL commands from `supabase-schema.sql`
3. Go to Storage and create a bucket named `resumes` (public access)
4. Get your project URL and anon key from Settings > API

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Fill in your credentials:
```env
# Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Azure Speech
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=your_azure_speech_region_here

# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Get API Keys

#### Google Gemini API
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add to `.env` as `GEMINI_API_KEY`

#### Azure Speech Services
1. Go to [Azure Portal](https://portal.azure.com)
2. Create a Speech Services resource
3. Get the key and region
4. Add to `.env` as `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`

#### Supabase
1. Get from your Supabase project settings
2. Add to `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### 5. Run the Development Server

```bash
npm run dev
```

For production (requires running the Express server):
```bash
npm run build
node server.js
```

## Database Schema

The application uses the following tables:
- `user_profiles` - Stores additional user information
- `interviews` - Stores interview sessions and results
- Storage bucket `resumes` - Stores uploaded resume files

## Features

### 1. Landing Page
- Feature showcase
- Sign up / Login buttons
- Modern UI with Tailwind CSS

### 2. Authentication
- Email/password signup
- Supabase Auth integration
- Protected routes

### 3. Dashboard
- Overview of interview statistics
- Recent interview history
- Quick action buttons

### 4. Interview Setup
- Resume upload (PDF)
- Job details configuration
- Interviewer settings
- Question depth and strictness settings

### 5. 3D Interview Room
- Immersive 3D environment
- Real-time feedback
- Recording capabilities
- Sentiment analysis

### 6. Peer Practice
- Public practice rooms
- Private room creation
- Role selection (interviewer/interviewee)

### 7. Resume Analyzer
- Upload and analyze resumes
- Get improvement suggestions
- Keyword analysis

### 8. Analytics
- Comprehensive performance tracking
- Score history
- Progress visualization

## Deployment

### Build for Production
```bash
npm run build
```

### Run Production Server
```bash
NODE_ENV=production node server.js
```

## Project Structure

```
/
├── src/
│   ├── pages/              # Page components
│   ├── components/         # Reusable components
│   ├── lib/                # Utilities (Supabase client, etc.)
│   ├── store/              # State management (Zustand)
│   └── App.jsx             # Main app with routing
├── public/                 # Static assets
├── server.js               # Express backend
├── chatEngine.js           # AI interview logic
└── supabase-schema.sql     # Database schema
```

## Notes
- The 3D interview room uses Three.js for rendering
- Speech synthesis via Azure TTS
- Interview analysis powered by Google Gemini
- All backend logic remains in server.js for API calls
- Frontend uses React Router for navigation
- Tailwind CSS for styling

## Support
For issues or questions, please refer to the main project documentation.


