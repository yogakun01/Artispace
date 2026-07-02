-- ==========================================
-- 1. TAMBAH KOLOM PADA TABEL EKSISTING
-- ==========================================

-- Tabel briefs: Menambahkan kolom yang kurang untuk kebutuhan Brief AI
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS budget NUMERIC;
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS timeline TEXT;
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS ai_enhanced_description TEXT;
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS ai_keywords TEXT[] DEFAULT '{}';
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS ai_suggested_skills TEXT[] DEFAULT '{}';
ALTER TABLE public.briefs ADD COLUMN IF NOT EXISTS ai_complexity TEXT;

-- Tabel profiles: Menambahkan kolom bio dan phone
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;

-- Tabel projects: Menambahkan relasi ke brief
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS brief_id UUID REFERENCES public.briefs(id);

-- ==========================================
-- 2. MEMBUAT TABEL BARU
-- ==========================================

-- Tabel payments: Manajemen transaksi pembayaran
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  method TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  va_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Payments
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read payments" ON public.payments;
DROP POLICY IF EXISTS "Allow client to manage payments" ON public.payments;
CREATE POLICY "Allow public read payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Allow client to manage payments" ON public.payments FOR ALL USING (true);

-- Tabel portfolios: Menyimpan portofolio desainer
CREATE TABLE IF NOT EXISTS public.portfolios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  designer_id UUID REFERENCES public.designers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Portfolios
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read portfolios" ON public.portfolios;
DROP POLICY IF EXISTS "Allow designer to manage portfolios" ON public.portfolios;
CREATE POLICY "Allow public read portfolios" ON public.portfolios FOR SELECT USING (true);
CREATE POLICY "Allow designer to manage portfolios" ON public.portfolios FOR ALL 
  USING (designer_id IN (SELECT id FROM public.designers WHERE user_id = auth.uid()));

-- ==========================================
-- 3. STORAGE BUCKET UNTUK PORTFOLIO
-- ==========================================
-- Opsional: Membuat bucket storage jika kamu belum membuatnya secara manual
-- Catatan: Eksekusi ini harus dengan akses postgres root/superuser di Supabase.

INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolios', 'portfolios', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'portfolios' );

CREATE POLICY "Auth Users can upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'portfolios' AND auth.role() = 'authenticated' );

CREATE POLICY "Auth Users can update"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'portfolios' AND auth.role() = 'authenticated' );

CREATE POLICY "Auth Users can delete"
ON storage.objects FOR DELETE
USING ( bucket_id = 'portfolios' AND auth.role() = 'authenticated' );
