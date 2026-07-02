-- ==========================================
-- SEED DATA: SERVICE PACKAGES
-- ==========================================
-- Skrip ini akan menambahkan data paket layanan ke desainer dummy yang sudah ada.

DO $$
DECLARE
  -- Menggunakan UUID desainer yang sama dari fix-and-seed.sql
  uid1  UUID := '11111111-1111-4111-a111-111111111111'; -- UI/UX
  uid2  UUID := '22222222-2222-4222-a222-222222222222'; -- Brand & Logo
  uid3  UUID := '33333333-3333-4333-a333-333333333333'; -- Web & Motion
  uid4  UUID := '44444444-4444-4444-a444-444444444444'; -- Illustrator
  uid5  UUID := '55555555-5555-4555-a555-555555555555'; -- Social Media
  uid6  UUID := '66666666-6666-4666-a666-666666666666'; -- Mobile App
  uid7  UUID := '77777777-7777-4777-a777-777777777777'; -- Video Editor
  uid8  UUID := '88888888-8888-4888-a888-888888888888'; -- Packaging
  uid9  UUID := '99999999-9999-4999-a999-999999999999'; -- 3D Artist
  uid10 UUID := 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'; -- SaaS UI

  did1  UUID; did2 UUID; did3 UUID; did4 UUID; did5 UUID;
  did6  UUID; did7 UUID; did8 UUID; did9 UUID; did10 UUID;
BEGIN
  -- Dapatkan designer_id (bukan user_id) dari tabel designers
  SELECT id INTO did1  FROM public.designers WHERE user_id = uid1;
  SELECT id INTO did2  FROM public.designers WHERE user_id = uid2;
  SELECT id INTO did3  FROM public.designers WHERE user_id = uid3;
  SELECT id INTO did4  FROM public.designers WHERE user_id = uid4;
  SELECT id INTO did5  FROM public.designers WHERE user_id = uid5;
  SELECT id INTO did6  FROM public.designers WHERE user_id = uid6;
  SELECT id INTO did7  FROM public.designers WHERE user_id = uid7;
  SELECT id INTO did8  FROM public.designers WHERE user_id = uid8;
  SELECT id INTO did9  FROM public.designers WHERE user_id = uid9;
  SELECT id INTO did10 FROM public.designers WHERE user_id = uid10;

  -- Bersihkan paket lama untuk desainer ini (jika ada)
  DELETE FROM public.service_packages WHERE designer_id IN (did1, did2, did3, did4, did5, did6, did7, did8, did9, did10);

  -- ======================================
  -- 1. Desain Grafis (Logo, Poster, Sosmed)
  -- ======================================
  
  -- Brand & Logo Designer (did2)
  IF did2 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did2, 'Desain Logo Basic', 'Desain Grafis', 85000, 150000, 'Desain logo sederhana dengan 2 alternatif pilihan.'),
    (did2, 'Desain Logo Premium', 'Desain Grafis', 160000, 290000, 'Logo premium + panduan identitas brand komprehensif.');
  END IF;

  -- Social Media Designer (did5)
  IF did5 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did5, 'Desain Konten Instagram (Feed/Story)', 'Desain Grafis', 30000, 70000, 'Satu desain konten menarik untuk Instagram.'),
    (did5, 'Desain Poster Promosi', 'Desain Grafis', 45000, 140000, 'Poster promosi digital yang menarik dan profesional.');
  END IF;

  -- Packaging Designer (did8)
  IF did8 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did8, 'Desain Kemasan Produk (Basic)', 'Desain Grafis', 100000, 200000, 'Desain stiker atau label kemasan sederhana.'),
    (did8, 'Desain Kemasan Full (Kotak/Pouch)', 'Desain Grafis', 250000, 500000, 'Desain struktural penuh untuk kotak atau pouch kemasan.');
  END IF;

  -- ======================================
  -- 2. Editing Gambar & Ilustrasi
  -- ======================================

  -- Illustrator (did4)
  IF did4 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did4, 'Basic Editing & Retouching', 'Editing Gambar', 12000, 60000, 'Retouch warna, perbaikan cahaya, dan hapus background dasar.'),
    (did4, 'Advanced Editing & Compositing', 'Editing Gambar', 60000, 175000, 'Manipulasi gambar kompleks, compositing, dan restorasi detail.'),
    (did4, 'Ilustrasi Karakter Khusus', 'Desain Grafis', 150000, 350000, 'Satu karakter ilustrasi custom dengan background sederhana.');
  END IF;

  -- 3D Artist (did9)
  IF did9 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did9, 'Render Produk 3D Basic', 'Editing Gambar', 80000, 150000, 'Pembuatan model 3D sederhana dan render 1 angle.'),
    (did9, 'Visualisasi 3D Lanjutan', 'Editing Gambar', 200000, 400000, 'Render fotorealistik produk dengan pencahayaan studio kompleks.');
  END IF;

  -- ======================================
  -- 3. Animasi & Video
  -- ======================================

  -- Web & Motion Designer (did3)
  IF did3 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did3, 'Animasi Sederhana (Motion Graphic)', 'Animasi', 60000, 230000, 'Animasi elemen web, logo reveal pendek, atau motion grafis sederhana (10-15 dtk).'),
    (did3, 'Video Promosi Pendek (Ads)', 'Animasi', 115000, 575000, 'Video iklan dinamis dengan transisi, musik, dan efek teks.');
  END IF;

  -- Video Editor (did7)
  IF did7 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did7, 'Edit Video Pendek (TikTok/Reels)', 'Animasi', 80000, 180000, 'Pengeditan video vertikal dengan caption dinamis dan grading.'),
    (did7, 'Video Promosi Spesial Youtube', 'Animasi', 150000, 450000, 'Edit video durasi menengah (3-5 menit) dengan pacing yang rapi.');
  END IF;

  -- ======================================
  -- 4. UI/UX & Web Design
  -- ======================================
  
  -- UI/UX Designer (did1)
  IF did1 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did1, 'Desain UI Landing Page', 'Web Design', 150000, 350000, '1 halaman desain landing page lengkap (Desktop & Mobile view).'),
    (did1, 'UX Research & Wireframing', 'UI/UX Design', 200000, 450000, 'Riset pengguna, user flow, dan wireframe low-fidelity untuk aplikasi.');
  END IF;

  -- Mobile App Designer (did6)
  IF did6 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did6, 'Desain UI Aplikasi Mobile (3-5 Layar)', 'UI/UX Design', 200000, 500000, 'Desain visual aplikasi iOS atau Android lengkap dengan aset.'),
    (did6, 'Interactive Prototype', 'UI/UX Design', 100000, 300000, 'Prototipe aplikasi yang dapat diklik dan ditest (Figma).');
  END IF;

  -- SaaS UI Designer (did10)
  IF did10 IS NOT NULL THEN
    INSERT INTO public.service_packages (designer_id, service_name, category, min_price, max_price, description) VALUES 
    (did10, 'Desain Dashboard SaaS', 'Web Design', 300000, 750000, 'Sistem UI lengkap untuk antarmuka dashboard aplikasi SaaS.'),
    (did10, 'Design System Setup', 'Web Design', 400000, 1000000, 'Pembuatan komponen UI library dan token gaya terpusat.');
  END IF;

END $$;
