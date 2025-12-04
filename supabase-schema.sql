-- Create users table for additional user data
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create interviews table
CREATE TABLE IF NOT EXISTS public.interviews (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  job_title TEXT,
  company_name TEXT,
  interviewer_name TEXT,
  interviewer_surname TEXT,
  language TEXT DEFAULT 'en-US',
  strictness TEXT DEFAULT 'medium',
  duration INTEGER DEFAULT 30,
  question_depth TEXT DEFAULT 'medium',
  resume_url TEXT,
  my_name TEXT,
  my_surname TEXT,
  tts_voice TEXT DEFAULT 'en-US-AriaNeural',
  speech_language TEXT DEFAULT 'en-US',
  link_to_resume TEXT,
  overall_score INTEGER,
  feedback_scores JSONB,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Create storage bucket for resumes
INSERT INTO storage.buckets (id, name, public) 
VALUES ('resumes', 'resumes', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on interviews
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own interviews
CREATE POLICY "Users can view own interviews" ON public.interviews
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own interviews
CREATE POLICY "Users can insert own interviews" ON public.interviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own interviews
CREATE POLICY "Users can update own interviews" ON public.interviews
  FOR UPDATE USING (auth.uid() = user_id);

-- Enable RLS on user_profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create peer_rooms table for peer-to-peer practice
CREATE TABLE IF NOT EXISTS public.peer_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  max_participants INTEGER DEFAULT 2,
  current_participants INTEGER DEFAULT 0,
  room_code TEXT UNIQUE, -- For private rooms
  status TEXT DEFAULT 'waiting', -- waiting, active, completed
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create peer_room_participants table
CREATE TABLE IF NOT EXISTS public.peer_room_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES public.peer_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'interviewee', -- interviewee, interviewer
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

-- Create a security definer function to check if user is a participant
-- This avoids infinite recursion in RLS policies
-- Must be created BEFORE the policies that use it
CREATE OR REPLACE FUNCTION public.is_room_participant(room_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.peer_room_participants
    WHERE room_id = room_uuid AND user_id = user_uuid
  );
$$;

-- Enable RLS on peer_rooms
ALTER TABLE public.peer_rooms ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view public rooms" ON public.peer_rooms;
DROP POLICY IF EXISTS "Users can create rooms" ON public.peer_rooms;
DROP POLICY IF EXISTS "Creators can update rooms" ON public.peer_rooms;
DROP POLICY IF EXISTS "Anyone can view public rooms or own rooms" ON public.peer_rooms;
DROP POLICY IF EXISTS "Authenticated users can create rooms" ON public.peer_rooms;
DROP POLICY IF EXISTS "Creators or participants can update rooms" ON public.peer_rooms;

-- Policy: Anyone can view public rooms, or users can view their own rooms
-- Uses security definer function to avoid infinite recursion
CREATE POLICY "Anyone can view public rooms or own rooms" ON public.peer_rooms
  FOR SELECT USING (
    is_public = TRUE 
    OR creator_id = auth.uid()
    OR public.is_room_participant(peer_rooms.id, auth.uid())
  );

-- Policy: Authenticated users can create rooms
-- Allows any authenticated user to create a room where they are the creator
-- Note: Backend uses service role key which bypasses RLS, but this policy
-- allows frontend direct access if needed
CREATE POLICY "Authenticated users can create rooms" ON public.peer_rooms
  FOR INSERT WITH CHECK (
    -- User must be authenticated
    auth.uid() IS NOT NULL 
    -- And must be setting themselves as creator
    AND auth.uid() = creator_id
  );

-- Policy: Creators or participants can update rooms (for participant count updates)
-- Uses security definer function to avoid infinite recursion
CREATE POLICY "Creators or participants can update rooms" ON public.peer_rooms
  FOR UPDATE USING (
    auth.uid() = creator_id
    OR public.is_room_participant(peer_rooms.id, auth.uid())
  );

-- Enable RLS on peer_room_participants
ALTER TABLE public.peer_room_participants ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view participants in their rooms" ON public.peer_room_participants;
DROP POLICY IF EXISTS "Users can join rooms" ON public.peer_room_participants;
DROP POLICY IF EXISTS "Users can leave rooms" ON public.peer_room_participants;

-- Policy: Users can view participants in public rooms, their own participation, rooms they created, or rooms they're in
-- Uses security definer function to avoid infinite recursion
CREATE POLICY "Users can view participants in their rooms" ON public.peer_room_participants
  FOR SELECT USING (
    -- User is viewing their own participation record
    user_id = auth.uid()
    -- OR room is public (anyone can see participants in public rooms)
    OR EXISTS (
      SELECT 1 FROM public.peer_rooms pr
      WHERE pr.id = peer_room_participants.room_id
      AND pr.is_public = TRUE
    )
    -- OR user is the creator of the room (creators can see all participants)
    OR EXISTS (
      SELECT 1 FROM public.peer_rooms pr
      WHERE pr.id = peer_room_participants.room_id
      AND pr.creator_id = auth.uid()
    )
    -- OR user is a participant in the room (using security definer function to avoid recursion)
    OR public.is_room_participant(peer_room_participants.room_id, auth.uid())
  );

-- Policy: Authenticated users can join rooms
CREATE POLICY "Users can join rooms" ON public.peer_room_participants
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL 
    AND auth.uid() = user_id
  );

-- Policy: Users can leave rooms
CREATE POLICY "Users can leave rooms" ON public.peer_room_participants
  FOR DELETE USING (auth.uid() = user_id);

-- Create peer_meeting_scores table for storing peer meeting feedback
CREATE TABLE IF NOT EXISTS public.peer_meeting_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES public.peer_rooms(id) ON DELETE CASCADE,
  rated_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rater_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  communication_score INTEGER CHECK (communication_score >= 0 AND communication_score <= 100),
  technical_score INTEGER CHECK (technical_score >= 0 AND technical_score <= 100),
  problem_solving_score INTEGER CHECK (problem_solving_score >= 0 AND problem_solving_score <= 100),
  feedback_text TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(room_id, rated_user_id, rater_user_id)
);

-- Enable RLS on peer_meeting_scores
ALTER TABLE public.peer_meeting_scores ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view scores they gave or received
CREATE POLICY "Users can view own scores" ON public.peer_meeting_scores
  FOR SELECT USING (
    rated_user_id = auth.uid() 
    OR rater_user_id = auth.uid()
  );

-- Policy: Users can insert scores they give
CREATE POLICY "Users can insert scores they give" ON public.peer_meeting_scores
  FOR INSERT WITH CHECK (auth.uid() = rater_user_id);

-- Policy: Users can update scores they gave
CREATE POLICY "Users can update scores they gave" ON public.peer_meeting_scores
  FOR UPDATE USING (auth.uid() = rater_user_id);


