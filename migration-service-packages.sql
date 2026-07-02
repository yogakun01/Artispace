ALTER TABLE public.service_packages 
ADD COLUMN IF NOT EXISTS price NUMERIC,
ADD COLUMN IF NOT EXISTS delivery_days INTEGER,
ALTER COLUMN min_price DROP NOT NULL,
ALTER COLUMN max_price DROP NOT NULL;

-- If price is null, migrate data from min_price
UPDATE public.service_packages SET price = min_price WHERE price IS NULL;
