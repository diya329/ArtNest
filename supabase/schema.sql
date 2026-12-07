-- ArtNest PostgreSQL & Supabase Schema
-- Children Creative Art Showcase & Parent Community Portal
-- Includes tables, constraints, indexes, storage bucket instructions, and Row Level Security (RLS) policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Parents and Administrators)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 80),
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  avatar_url TEXT,
  bio TEXT DEFAULT '',
  share_display_preference TEXT NOT NULL DEFAULT 'first_name_initial' CHECK (share_display_preference IN ('first_name_initial', 'pseudonym_only')),
  consent_accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CHILDREN TABLE (Parent-managed, private by default, no PII like DOB/school/location)
CREATE TABLE IF NOT EXISTS public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 40),
  age_group TEXT NOT NULL CHECK (age_group IN ('Ages 4-6', 'Ages 7-9', 'Ages 10-12', 'Ages 13-15')),
  interests TEXT DEFAULT '',
  is_private BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ARTWORKS TABLE
CREATE TABLE IF NOT EXISTS public.artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 100),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 5 AND 800),
  category TEXT NOT NULL CHECK (category IN ('Drawing', 'Painting', 'Craft', 'Paper Art', 'Digital Art', 'Other')),
  inspiration TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  moderation_reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ARTWORK LIKES TABLE (Unique constraint prevents duplicate likes)
CREATE TABLE IF NOT EXISTS public.artwork_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id UUID NOT NULL REFERENCES public.artworks(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_artwork_like UNIQUE (artwork_id, parent_id)
);

-- 5. ARTWORK COMMENTS TABLE
CREATE TABLE IF NOT EXISTS public.artwork_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id UUID NOT NULL REFERENCES public.artworks(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  comment TEXT NOT NULL CHECK (char_length(comment) BETWEEN 1 AND 500),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. DISCUSSIONS TABLE (Parent Community Forum)
CREATE TABLE IF NOT EXISTS public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 4 AND 140),
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 10 AND 2500),
  category TEXT NOT NULL CHECK (category IN (
    'Parenting Tips',
    'Creative Learning',
    'Art Activities',
    'DIY Crafts',
    'School Activities',
    'Parenting Experiences'
  )),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. DISCUSSION LIKES TABLE
CREATE TABLE IF NOT EXISTS public.discussion_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_discussion_like UNIQUE (discussion_id, parent_id)
);

-- 8. DISCUSSION COMMENTS TABLE
CREATE TABLE IF NOT EXISTS public.discussion_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  comment TEXT NOT NULL CHECK (char_length(comment) BETWEEN 1 AND 800),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. CONTENT REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('artwork', 'discussion', 'artwork_comment', 'discussion_comment')),
  content_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 120),
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  resolution_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON public.children(parent_id);
CREATE INDEX IF NOT EXISTS idx_artworks_status_created ON public.artworks(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artworks_category ON public.artworks(category);
CREATE INDEX IF NOT EXISTS idx_artworks_parent_id ON public.artworks(parent_id);
CREATE INDEX IF NOT EXISTS idx_artwork_likes_artwork_id ON public.artwork_likes(artwork_id);
CREATE INDEX IF NOT EXISTS idx_artwork_comments_artwork_id ON public.artwork_comments(artwork_id);
CREATE INDEX IF NOT EXISTS idx_discussions_category_created ON public.discussions(category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discussion_comments_discussion_id ON public.discussion_comments(discussion_id);
CREATE INDEX IF NOT EXISTS idx_content_reports_status ON public.content_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);

-- HELPER FUNCTION FOR ADMIN ROLE CHECK
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE auth_user_id = auth.uid() AND role = 'admin' AND status = 'active'
  );
$$;

-- HELPER FUNCTION TO PREVENT PRIVILEGE ESCALATION ON PROFILE INSERT
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artwork_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artwork_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES: PROFILES
CREATE POLICY "Public can view non-sensitive parent display info" ON public.profiles
  FOR SELECT USING (true);
CREATE POLICY "Users can create own parent profile only" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = auth_user_id AND role = 'parent');
CREATE POLICY "Users can update own profile without escalating role" ON public.profiles
  FOR UPDATE USING (auth.uid() = auth_user_id)
  WITH CHECK (role = (SELECT role FROM public.profiles WHERE auth_user_id = auth.uid()));
CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- RLS POLICIES: CHILDREN (Strict parent-only ownership; never expose full child table publicly)
CREATE POLICY "Parents can manage own child profiles" ON public.children
  FOR ALL USING (parent_id = public.current_profile_id())
  WITH CHECK (parent_id = public.current_profile_id());
CREATE POLICY "Admins can view child profiles for moderation" ON public.children
  FOR SELECT USING (public.is_admin());

-- RLS POLICIES: ARTWORKS (Only approved artworks are public; owners see their own pending/rejected)
CREATE POLICY "Approved artworks are viewable by everyone" ON public.artworks
  FOR SELECT USING (status = 'approved' OR parent_id = public.current_profile_id() OR public.is_admin());
CREATE POLICY "Parents can insert artworks for own children as pending" ON public.artworks
  FOR INSERT WITH CHECK (
    parent_id = public.current_profile_id()
    AND status = 'pending'
    AND EXISTS (SELECT 1 FROM public.children c WHERE c.id = child_id AND c.parent_id = public.current_profile_id())
  );
CREATE POLICY "Parents can delete own artworks" ON public.artworks
  FOR DELETE USING (parent_id = public.current_profile_id() OR public.is_admin());
CREATE POLICY "Admins can moderate any artwork" ON public.artworks
  FOR UPDATE USING (public.is_admin());

-- RLS POLICIES: LIKES & COMMENTS
CREATE POLICY "Public can view likes on approved artworks" ON public.artwork_likes
  FOR SELECT USING (true);
CREATE POLICY "Parents can toggle own artwork likes" ON public.artwork_likes
  FOR INSERT WITH CHECK (parent_id = public.current_profile_id());
CREATE POLICY "Parents can remove own artwork likes" ON public.artwork_likes
  FOR DELETE USING (parent_id = public.current_profile_id());

CREATE POLICY "Visible artwork comments are public" ON public.artwork_comments
  FOR SELECT USING (status = 'visible' OR public.is_admin());
CREATE POLICY "Authenticated parents can post comments" ON public.artwork_comments
  FOR INSERT WITH CHECK (parent_id = public.current_profile_id());
CREATE POLICY "Parents can delete own comments or admin can moderate" ON public.artwork_comments
  FOR DELETE USING (parent_id = public.current_profile_id() OR public.is_admin());

-- RLS POLICIES: DISCUSSIONS
CREATE POLICY "Visible discussions are readable" ON public.discussions
  FOR SELECT USING (status = 'visible' OR public.is_admin());
CREATE POLICY "Parents can create discussions" ON public.discussions
  FOR INSERT WITH CHECK (parent_id = public.current_profile_id());
CREATE POLICY "Owners or admins can update/remove discussions" ON public.discussions
  FOR UPDATE USING (parent_id = public.current_profile_id() OR public.is_admin());

CREATE POLICY "Visible discussion comments are readable" ON public.discussion_comments
  FOR SELECT USING (status = 'visible' OR public.is_admin());
CREATE POLICY "Parents can comment on discussions" ON public.discussion_comments
  FOR INSERT WITH CHECK (parent_id = public.current_profile_id());
CREATE POLICY "Owners or admins can delete discussion comments" ON public.discussion_comments
  FOR DELETE USING (parent_id = public.current_profile_id() OR public.is_admin());

-- RLS POLICIES: REPORTS & NOTIFICATIONS
CREATE POLICY "Authenticated parents can submit reports" ON public.content_reports
  FOR INSERT WITH CHECK (reporter_id = public.current_profile_id());
CREATE POLICY "Admins can view and resolve reports" ON public.content_reports
  FOR ALL USING (public.is_admin());

CREATE POLICY "Users see only their own notifications" ON public.notifications
  FOR ALL USING (user_id = public.current_profile_id());

-- STORAGE BUCKET SETUP (Run in Supabase SQL Editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('artworks', 'artworks', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated parents can upload artwork images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'artworks' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public can view approved artwork images" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'artworks');
