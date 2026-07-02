-- ==========================================
-- FIX TRIGGER AUTH & SEED DATA DESIGNER
-- ==========================================

-- 1. PERBAIKI FUNGSI TRIGGER (Memasukkan email agar tidak melanggar constraint NOT NULL)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Insert ke tabel profiles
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
    
  -- Jika mendaftar sebagai designer, otomatis daftarkan ke tabel designers
  IF (COALESCE(new.raw_user_meta_data->>'role', 'client') = 'designer') THEN
    INSERT INTO public.designers (user_id)
    VALUES (new.id)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. SEED DATA DESIGNER
DO $$
DECLARE
  uid1 UUID := '11111111-1111-4111-a111-111111111111';
  uid2 UUID := '22222222-2222-4222-a222-222222222222';
  uid3 UUID := '33333333-3333-4333-a333-333333333333';
  uid4 UUID := '44444444-4444-4444-a444-444444444444';
  uid5 UUID := '55555555-5555-4555-a555-555555555555';
  uid6 UUID := '66666666-6666-4666-a666-666666666666';
  uid7 UUID := '77777777-7777-4777-a777-777777777777';
  uid8 UUID := '88888888-8888-4888-a888-888888888888';
  uid9 UUID := '99999999-9999-4999-a999-999999999999';
  uid10 UUID := 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
BEGIN

  -- INSERT KE AUTH.USERS
  INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES 
  (uid1, 'authenticated', 'authenticated', 'rina@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Rina Pratiwi","role":"designer"}', now(), now()),
  (uid2, 'authenticated', 'authenticated', 'dika@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Dika Ramadhan","role":"designer"}', now(), now()),
  (uid3, 'authenticated', 'authenticated', 'siti@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Siti Nuraini","role":"designer"}', now(), now()),
  (uid4, 'authenticated', 'authenticated', 'arif@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Arif Budiman","role":"designer"}', now(), now()),
  (uid5, 'authenticated', 'authenticated', 'budi@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Budi Santoso","role":"designer"}', now(), now()),
  (uid6, 'authenticated', 'authenticated', 'maya@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Maya Lestari","role":"designer"}', now(), now()),
  (uid7, 'authenticated', 'authenticated', 'kevin@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Kevin Pratama","role":"designer"}', now(), now()),
  (uid8, 'authenticated', 'authenticated', 'nadia@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nadia Saphira","role":"designer"}', now(), now()),
  (uid9, 'authenticated', 'authenticated', 'reza@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Reza Rahardian","role":"designer"}', now(), now()),
  (uid10, 'authenticated', 'authenticated', 'citra@artispace.dummy', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Citra Kirana","role":"designer"}', now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- UPDATE TABEL PROFILES DENGAN BIO & LOCATION
  UPDATE public.profiles SET bio = 'Spesialis desain dengan pendekatan pengguna', location = 'Jakarta' WHERE id = uid1;
  UPDATE public.profiles SET bio = 'Membangun identitas brand yang kuat dan memorable', location = 'Bandung' WHERE id = uid2;
  UPDATE public.profiles SET bio = 'Mendesain website modern dan motion graphics memukau', location = 'Surabaya' WHERE id = uid3;
  UPDATE public.profiles SET bio = 'Ilustrator bergaya Asia modern untuk berbagai kebutuhan', location = 'Yogyakarta' WHERE id = uid4;
  UPDATE public.profiles SET bio = 'Social Media Specialist dengan desain yang engage audiens', location = 'Jakarta' WHERE id = uid5;
  UPDATE public.profiles SET bio = 'Membantu startup meluncurkan produk digital mereka', location = 'Bali' WHERE id = uid6;
  UPDATE public.profiles SET bio = 'Video Editor untuk iklan, YouTube, dan social media', location = 'Bandung' WHERE id = uid7;
  UPDATE public.profiles SET bio = 'Ekspert dalam desain kemasan dan produk FMCG', location = 'Surabaya' WHERE id = uid8;
  UPDATE public.profiles SET bio = '3D Artist & Motion Designer profesional', location = 'Jakarta' WHERE id = uid9;
  UPDATE public.profiles SET bio = 'UI/UX Designer dengan spesialisasi dashboard & SaaS', location = 'Yogyakarta' WHERE id = uid10;

  -- UPDATE TABEL DESIGNERS
  UPDATE public.designers SET specialty = 'UI/UX Designer', rating = 4.9, total_reviews = 48, hourly_rate = 3000000, skills = ARRAY['Figma', 'UI/UX', 'Mobile App', 'Prototyping'] WHERE user_id = uid1;
  UPDATE public.designers SET specialty = 'Brand & Logo Designer', rating = 4.7, total_reviews = 32, hourly_rate = 2000000, skills = ARRAY['Branding', 'Logo', 'Adobe Illustrator', 'Identity'] WHERE user_id = uid2;
  UPDATE public.designers SET specialty = 'Web & Motion Designer', rating = 4.8, total_reviews = 27, hourly_rate = 4000000, skills = ARRAY['Web Design', 'After Effects', 'Webflow', 'Animation'] WHERE user_id = uid3;
  UPDATE public.designers SET specialty = 'Illustrator', rating = 4.6, total_reviews = 41, hourly_rate = 1500000, skills = ARRAY['Illustration', 'Procreate', 'Character Design'] WHERE user_id = uid4;
  UPDATE public.designers SET specialty = 'Social Media Designer', rating = 4.5, total_reviews = 55, hourly_rate = 1000000, skills = ARRAY['Social Media', 'Canva', 'Photoshop', 'Content Creation'] WHERE user_id = uid5;
  UPDATE public.designers SET specialty = 'Mobile App Designer', rating = 4.9, total_reviews = 15, hourly_rate = 3500000, skills = ARRAY['iOS Design', 'Android Design', 'Figma', 'Wireframing'] WHERE user_id = uid6;
  UPDATE public.designers SET specialty = 'Video Editor', rating = 4.8, total_reviews = 22, hourly_rate = 2500000, skills = ARRAY['Premiere Pro', 'Video Editing', 'Color Grading'] WHERE user_id = uid7;
  UPDATE public.designers SET specialty = 'Packaging Designer', rating = 4.7, total_reviews = 30, hourly_rate = 1800000, skills = ARRAY['Packaging', 'Print Design', 'Illustrator'] WHERE user_id = uid8;
  UPDATE public.designers SET specialty = '3D Artist', rating = 4.9, total_reviews = 12, hourly_rate = 5000000, skills = ARRAY['Blender', 'Cinema 4D', '3D Modeling', 'Rendering'] WHERE user_id = uid9;
  UPDATE public.designers SET specialty = 'SaaS UI Designer', rating = 4.8, total_reviews = 60, hourly_rate = 4500000, skills = ARRAY['SaaS', 'Dashboard', 'Design System', 'Figma'] WHERE user_id = uid10;

  -- INSERT PORTFOLIOS
  DELETE FROM public.portfolios WHERE designer_id IN (SELECT id FROM public.designers WHERE user_id IN (uid1, uid2, uid3, uid4, uid5, uid6, uid7, uid8, uid9, uid10));

  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'Dashboard Analytics App', 'UI/UX', 'Desain dashboard untuk aplikasi analitik finansial', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid1;
  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'E-Commerce Mobile App', 'UI/UX', 'Redesign aplikasi e-commerce', 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid1;

  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'Startup Fintech Branding', 'Branding', 'Identitas visual lengkap untuk fintech', 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid2;
  
  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'Interactive Landing Page', 'Web Design', 'Landing page animasi 3D', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid3;

  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'Children Book Illustration', 'Illustration', 'Ilustrasi buku cerita anak-anak', 'https://images.unsplash.com/photo-1578301978018-3005759f48f7?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid4;

  INSERT INTO public.portfolios (designer_id, title, category, description, image_url)
  SELECT id, 'Instagram Campaign', 'Social Media', 'Kampanye visual produk kopi lokal', 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80' FROM public.designers WHERE user_id = uid5;

END $$;
