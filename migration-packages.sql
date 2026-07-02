-- ==========================================
-- MIGRATION: SERVICE PACKAGES
-- ==========================================

-- 1. Buat Tabel service_packages
CREATE TABLE IF NOT EXISTS public.service_packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  designer_id UUID REFERENCES public.designers(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  category TEXT NOT NULL,
  min_price NUMERIC NOT NULL,
  max_price NUMERIC NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index untuk mempercepat pencarian Rekomendasi AI
CREATE INDEX IF NOT EXISTS idx_service_packages_designer_id ON public.service_packages(designer_id);
CREATE INDEX IF NOT EXISTS idx_service_packages_category ON public.service_packages(category);

-- 2. Keamanan RLS untuk service_packages
ALTER TABLE public.service_packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read service_packages" ON public.service_packages;
DROP POLICY IF EXISTS "Allow designer to manage service_packages" ON public.service_packages;

CREATE POLICY "Allow public read service_packages" ON public.service_packages FOR SELECT USING (true);
CREATE POLICY "Allow designer to manage service_packages" ON public.service_packages FOR ALL 
  USING (designer_id IN (SELECT id FROM public.designers WHERE user_id = auth.uid()));

-- Catatan: Kolom hourly_rate di tabel designers dibiarkan untuk kompatibilitas,
-- tetapi tidak akan digunakan dalam algoritma Rekomendasi AI.
