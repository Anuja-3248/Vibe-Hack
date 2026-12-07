-- ============================================================================
-- CAMPORA Phase 7B: Admin-to-Maintenance Assignment Integrity & RLS Review
-- Tables covered: public.assignments, public.issues, public.issue_updates
-- Run after Phase 6A & Phase 7A migrations in Supabase SQL Editor.
-- ============================================================================

-- 1. Remove any accidental duplicate assignments per issue_id (keep latest)
DELETE FROM public.assignments a
USING public.assignments b
WHERE a.issue_id = b.issue_id
  AND (
    a.assigned_at < b.assigned_at
    OR (a.assigned_at = b.assigned_at AND a.id::text < b.id::text)
  );

-- 2. Enforce at most one active assignment record per issue_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'assignments'
      AND indexname = 'assignments_issue_id_unique'
  ) THEN
    CREATE UNIQUE INDEX assignments_issue_id_unique
      ON public.assignments (issue_id);
  END IF;
END $$;

-- 3. Validate that assigned staff_id belongs to a user with role = 'maintenance'
CREATE OR REPLACE FUNCTION public.validate_assignment_target()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = NEW.staff_id
      AND role = 'maintenance'
  ) THEN
    RAISE EXCEPTION 'Complaints can only be assigned to users with the maintenance role.';
  END IF;

  NEW.assigned_at := COALESCE(NEW.assigned_at, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_assignment_before_write ON public.assignments;
CREATE TRIGGER validate_assignment_before_write
  BEFORE INSERT OR UPDATE ON public.assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_assignment_target();

-- 4. Re-verify strict RLS policies for Phase 7B assignment workflow
-- Admins can assign; Maintenance staff can ONLY view their own assignments; Students have no assignment write access.
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assignments_select_admin" ON public.assignments;
CREATE POLICY "assignments_select_admin"
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "assignments_select_staff" ON public.assignments;
CREATE POLICY "assignments_select_staff"
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (public.is_maintenance() AND staff_id = auth.uid());

DROP POLICY IF EXISTS "assignments_insert_admin" ON public.assignments;
CREATE POLICY "assignments_insert_admin"
  ON public.assignments
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "assignments_update_admin" ON public.assignments;
CREATE POLICY "assignments_update_admin"
  ON public.assignments
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "assignments_delete_admin" ON public.assignments;
CREATE POLICY "assignments_delete_admin"
  ON public.assignments
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
