-- ==========================================
-- MIGRATION: SERVICE PACKAGES v2
-- Tambah kolom price dan delivery_days
-- ==========================================

-- Tambah kolom price dan delivery_days jika belum ada
ALTER TABLE public.service_packages 
ADD COLUMN IF NOT EXISTS price NUMERIC,
ADD COLUMN IF NOT EXISTS delivery_days INTEGER;

-- Jadikan min_price dan max_price opsional (nullable)
ALTER TABLE public.service_packages 
ALTER COLUMN min_price DROP NOT NULL,
ALTER COLUMN max_price DROP NOT NULL;

-- Migrasi: isi price dari min_price jika belum ada nilainya
UPDATE public.service_packages 
SET price = min_price 
WHERE price IS NULL AND min_price IS NOT NULL;

-- Pastikan index untuk performa
CREATE INDEX IF NOT EXISTS idx_service_packages_is_active ON public.service_packages(is_active);
CREATE INDEX IF NOT EXISTS idx_service_packages_designer_active ON public.service_packages(designer_id, is_active);
