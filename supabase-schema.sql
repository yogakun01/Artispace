-- HAPUS TRIGGER & FUNGSI LAMA AGAR TIDAK BENTROK
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 1. TABEL PROFILES (Penyimpanan Utama Data Pengguna)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('client', 'designer')),
  full_name TEXT NOT NULL,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABEL DESIGNERS (Detail spesifik profil designer)
CREATE TABLE IF NOT EXISTS public.designers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  specialty TEXT,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  hourly_rate NUMERIC,
  availability BOOLEAN DEFAULT true,
  skills TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABEL BRIEFS (Permintaan desain dari client)
CREATE TABLE IF NOT EXISTS public.briefs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  style_preference TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'matched', 'in_progress', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABEL PROJECTS (Proyek yang sedang berjalan antara Client & Designer)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  designer_id UUID REFERENCES public.designers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'review', 'revision', 'completed')),
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. TABEL MESSAGES (Pesan internal sistem)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (KUNCI AKSES SUPABASE)
-- ==========================================
-- Ini adalah solusi wajib agar frontend tidak error "Forbidden"

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policy hapus yang lama (agar tidak duplicate)
DROP POLICY IF EXISTS "Allow public read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow individual update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow individual insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public read designers" ON public.designers;
DROP POLICY IF EXISTS "Allow designer update their own data" ON public.designers;
DROP POLICY IF EXISTS "Allow public read briefs" ON public.briefs;
DROP POLICY IF EXISTS "Allow client to insert briefs" ON public.briefs;
DROP POLICY IF EXISTS "Allow public read projects" ON public.projects;
DROP POLICY IF EXISTS "Allow users to read their own messages" ON public.messages;
DROP POLICY IF EXISTS "Allow users to send messages" ON public.messages;

-- Policy Baru
CREATE POLICY "Allow public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow individual insert profiles" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Allow individual update profiles" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow public read designers" ON public.designers FOR SELECT USING (true);
CREATE POLICY "Allow designer update their own data" ON public.designers FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Allow public read briefs" ON public.briefs FOR SELECT USING (true);
CREATE POLICY "Allow client to insert briefs" ON public.briefs FOR ALL USING (auth.uid() = client_id);

CREATE POLICY "Allow public read projects" ON public.projects FOR SELECT USING (true);

CREATE POLICY "Allow users to read their own messages" ON public.messages FOR SELECT USING (auth.uid() IN (sender_id, receiver_id));
CREATE POLICY "Allow users to send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);


-- ==========================================
-- FUNGSI OTOMATIS (SUPABASE TRIGGER) 
-- ==========================================
-- Fungsi ini otomatis menyuntikkan profil & role menggunakan bypass SECURITY DEFINER
-- Sehingga Registrasi (sign up) TIDAK AKAN PERNAH ERROR!

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- 1. Insert ke tabel profiles
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Pengguna Artispace'),
    COALESCE(new.raw_user_meta_data->>'role', 'client')
  )
  ON CONFLICT (id) DO UPDATE SET 
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email;
    
  -- 2. Jika dia mendaftar sebagai designer, otomatis daftarkan ke tabel designers
  IF (COALESCE(new.raw_user_meta_data->>'role', 'client') = 'designer') THEN
    INSERT INTO public.designers (user_id)
    VALUES (new.id)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; -- SECURITY DEFINER bypass RLS (Sangat Penting)

-- Daftarkan Triggernya
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
