INSERT INTO public.designers (user_id)
SELECT id FROM public.profiles WHERE role = 'designer'
ON CONFLICT (user_id) DO NOTHING;
