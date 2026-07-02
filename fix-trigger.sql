
CREATE OR REPLACE FUNCTION public.sync_designer_role()
RETURNS trigger AS $$
BEGIN
  IF NEW.role = 'designer' THEN
    INSERT INTO public.designers (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_role_change ON public.profiles;
CREATE TRIGGER on_profile_role_change
AFTER UPDATE OF role ON public.profiles
FOR EACH ROW
WHEN (OLD.role IS DISTINCT FROM NEW.role)
EXECUTE FUNCTION public.sync_designer_role();

-- Also fix any currently missing ones
INSERT INTO public.designers (user_id)
SELECT id FROM public.profiles WHERE role = 'designer'
ON CONFLICT (user_id) DO NOTHING;
  