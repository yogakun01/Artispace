-- ==========================================
-- MIGRATION: MILESTONE 1 (MARKETPLACE TRANSACTION FOUNDATION)
-- ==========================================

-- 1. EXTEND SERVICE PACKAGES
ALTER TABLE public.service_packages ADD COLUMN IF NOT EXISTS price NUMERIC;
ALTER TABLE public.service_packages ADD COLUMN IF NOT EXISTS delivery_time INTEGER;

-- 2. CREATE ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  designer_id UUID REFERENCES public.designers(id) ON DELETE SET NULL,
  service_package_id UUID REFERENCES public.service_packages(id) ON DELETE SET NULL,
  brief_id UUID REFERENCES public.briefs(id) ON DELETE SET NULL,
  
  brief_snapshot JSONB NOT NULL,
  service_snapshot JSONB NOT NULL,
  agreed_price NUMERIC NOT NULL,
  designer_notes TEXT,
  
  status TEXT DEFAULT 'pending_designer_review' CHECK (status IN (
    'pending_designer_review', 
    'accepted', 
    'rejected', 
    'waiting_for_payment', 
    'paid', 
    'in_progress', 
    'submitted', 
    'revision_requested', 
    'approved', 
    'completed', 
    'cancelled'
  )),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- EXPLICIT INDEXES
CREATE INDEX IF NOT EXISTS idx_orders_client_id ON public.orders(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_designer_id ON public.orders(designer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);

-- SIMPLIFIED RLS POLICIES FOR ORDERS (Data Ownership Only)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Clear previous policies if they exist
DROP POLICY IF EXISTS "Allow clients to read their orders" ON public.orders;
DROP POLICY IF EXISTS "Allow designers to read their orders" ON public.orders;
DROP POLICY IF EXISTS "Allow clients to insert orders" ON public.orders;
DROP POLICY IF EXISTS "Allow clients to update their orders" ON public.orders;
DROP POLICY IF EXISTS "Allow designers to update their orders" ON public.orders;

-- Read Access
CREATE POLICY "Allow clients to read their orders" ON public.orders FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Allow designers to read their orders" ON public.orders FOR SELECT USING (designer_id IN (SELECT id FROM public.designers WHERE user_id = auth.uid()));

-- Insert Access
CREATE POLICY "Allow clients to insert orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = client_id);

-- Update Access (Access Control Layer)
CREATE POLICY "Allow clients to update their orders" ON public.orders FOR UPDATE USING (auth.uid() = client_id);
CREATE POLICY "Allow designers to update their orders" ON public.orders FOR UPDATE USING (designer_id IN (SELECT id FROM public.designers WHERE user_id = auth.uid()));

-- 3. EXPAND EXISTING RELATIONSHIPS
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE;

-- Projects constraints and columns
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE;
ALTER TABLE public.projects DROP CONSTRAINT IF EXISTS unique_project_order;
ALTER TABLE public.projects ADD CONSTRAINT unique_project_order UNIQUE (order_id);

-- Webhook Idempotency for Payments (Transaction Log)
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS midtrans_transaction_id TEXT;
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS unique_midtrans_transaction;
ALTER TABLE public.payments ADD CONSTRAINT unique_midtrans_transaction UNIQUE (midtrans_transaction_id);

-- 4. TRIGGERS

-- Updated At Trigger ONLY
CREATE OR REPLACE FUNCTION update_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trigger_update_orders_updated_at ON public.orders;
CREATE TRIGGER trigger_update_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW
    EXECUTE PROCEDURE update_orders_updated_at();
