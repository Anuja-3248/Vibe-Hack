-- ============================================================================
-- CAMPORA Phase 6A: Profiles Trigger, Role Integrity, and Strict RLS Policies
-- Review in Supabase SQL Editor before executing on your project.
-- ============================================================================

-- 1. Inspection queries (optional: run these first to view current policies & triggers)
-- SELECT policyname, cmd, roles, qual, with_check FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles';
-- SELECT trigger_name, event_manipulation, action_statement FROM information_schema.triggers WHERE event_object_table IN ('users', 'profiles');

-- 2. Normalize any legacy role values and enforce valid CAMPORA roles on public.profiles
UPDATE public.profiles
SET role = CASE lower(btrim(COALESCE(role, '')))
  WHEN 'admin' THEN 'admin'
  WHEN 'maintenance' THEN 'maintenance'
  WHEN 'maintenance staff' THEN 'maintenance'
  WHEN 'staff' THEN 'maintenance'
  ELSE 'student'
END
WHERE role IS NULL OR role NOT IN ('student', 'admin', 'maintenance');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_role_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_check
      CHECK (role IN ('student', 'admin', 'maintenance'));
  END IF;
END $$;

ALTER TABLE public.profiles
  ALTER COLUMN role SET DEFAULT 'student',
  ALTER COLUMN role SET NOT NULL;

-- 3. Helper function to check admin role without causing RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 4. Automatically create a STUDENT profile whenever a user signs up in auth.users
-- Security guarantee: public signups are ALWAYS forced to role = 'student'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  derived_name text;
BEGIN
  derived_name := NULLIF(btrim(COALESCE(new.raw_user_meta_data ->> 'full_name', '')), '');
  IF derived_name IS NULL THEN
    derived_name := COALESCE(NULLIF(split_part(COALESCE(new.email, ''), '@', 1), ''), 'Campus User');
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, department)
  VALUES (
    new.id,
    new.email,
    derived_name,
    'student',
    NULLIF(btrim(COALESCE(new.raw_user_meta_data ->> 'department', '')), '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. Prevent users from changing their own role, id, or email via client UPDATE calls
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow privileged SQL Editor / postgres / service_role administration
  IF current_user IN ('postgres', 'supabase_admin') OR auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Profile ID cannot be modified.';
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'Profile email is managed by authentication.';
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only administrators may modify user roles.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_profile_update_safety ON public.profiles;
CREATE TRIGGER enforce_profile_update_safety
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 6. Enable RLS on public.profiles and replace legacy policies with least-privilege policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles;', pol.policyname);
  END LOOP;
END $$;

-- Authenticated users can read their own profile
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Administrators can read all profiles (for staff assignment & overview)
CREATE POLICY "profiles_select_admin"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Authenticated users can update only their own permitted fields (role locked by trigger)
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Administrators can update profiles (including provisioning staff roles/departments)
CREATE POLICY "profiles_update_admin"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Note: No public INSERT or DELETE policies on public.profiles.
-- Student rows are inserted solely by the SECURITY DEFINER auth.users trigger.

-- 7. Backfill missing student profiles for existing auth.users accounts created before this trigger
INSERT INTO public.profiles (id, email, full_name, role, department)
SELECT
  u.id,
  u.email,
  COALESCE(
    NULLIF(btrim(COALESCE(u.raw_user_meta_data ->> 'full_name', '')), ''),
    NULLIF(split_part(COALESCE(u.email, ''), '@', 1), ''),
    'Campus User'
  ),
  'student',
  NULLIF(btrim(COALESCE(u.raw_user_meta_data ->> 'department', '')), '')
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;
