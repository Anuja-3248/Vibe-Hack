-- ============================================================================
-- CAMPORA Phase 7A: Real Complaint Workflow, Audit Triggers & Strict RLS
-- Tables covered: public.issues, public.assignments, public.issue_updates
-- Review in Supabase SQL Editor and click Run.
-- ============================================================================

-- 1. Role & assignment helper functions (SECURITY DEFINER avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_maintenance()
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
      AND role = 'maintenance'
  );
$$;

REVOKE ALL ON FUNCTION public.is_maintenance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_maintenance() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_student()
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
      AND role = 'student'
  );
$$;

REVOKE ALL ON FUNCTION public.is_student() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_student() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_assigned_staff(target_issue_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.assignments
    WHERE issue_id = target_issue_id
      AND staff_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_assigned_staff(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_assigned_staff(uuid) TO authenticated;

-- 2. Normalize defaults & enforce workflow status/priority values on public.issues
UPDATE public.issues
SET status = 'Submitted'
WHERE status IS NULL OR status NOT IN ('Submitted', 'Assigned', 'In Progress', 'Resolved');

UPDATE public.issues
SET priority = 'Medium'
WHERE priority IS NULL OR priority NOT IN ('Low', 'Medium', 'High', 'Critical');

ALTER TABLE public.issues
  ALTER COLUMN status SET DEFAULT 'Submitted',
  ALTER COLUMN status SET NOT NULL,
  ALTER COLUMN priority SET DEFAULT 'Medium';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'issues_status_check'
      AND conrelid = 'public.issues'::regclass
  ) THEN
    ALTER TABLE public.issues
      ADD CONSTRAINT issues_status_check
      CHECK (status IN ('Submitted', 'Assigned', 'In Progress', 'Resolved'));
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'issues_priority_check'
      AND conrelid = 'public.issues'::regclass
  ) THEN
    ALTER TABLE public.issues
      ADD CONSTRAINT issues_priority_check
      CHECK (priority IN ('Low', 'Medium', 'High', 'Critical'));
  END IF;
END $$;

-- 3. Protect administrative fields on student INSERT/UPDATE & maintain updated_at
CREATE OR REPLACE FUNCTION public.sanitize_issue_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- Enforce initial workflow state and strip untrusted admin/AI fields on student creation
  NEW.status := 'Submitted';
  NEW.priority := 'Medium';
  NEW.suggested_department := NULL;
  NEW.ai_summary := NULL;
  NEW.created_at := COALESCE(NEW.created_at, now());
  NEW.updated_at := now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sanitize_issue_before_insert ON public.issues;
CREATE TRIGGER sanitize_issue_before_insert
  BEFORE INSERT ON public.issues
  FOR EACH ROW
  EXECUTE FUNCTION public.sanitize_issue_insert();

CREATE OR REPLACE FUNCTION public.protect_issue_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();

  IF current_user IN ('postgres', 'supabase_admin') OR auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NEW.student_id IS DISTINCT FROM OLD.student_id THEN
    RAISE EXCEPTION 'Issue ownership cannot be changed.';
  END IF;

  -- Non-admins cannot alter AI/admin triage metadata
  IF NOT public.is_admin() THEN
    IF NEW.priority IS DISTINCT FROM OLD.priority
       OR NEW.suggested_department IS DISTINCT FROM OLD.suggested_department
       OR NEW.ai_summary IS DISTINCT FROM OLD.ai_summary THEN
      RAISE EXCEPTION 'Only administrators can update triage priority or recommendations.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_issue_before_update ON public.issues;
CREATE TRIGGER protect_issue_before_update
  BEFORE UPDATE ON public.issues
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_issue_update();

-- 4. Automatically record the initial 'Submitted' audit log entry in public.issue_updates
CREATE OR REPLACE FUNCTION public.log_initial_issue_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.issue_updates (issue_id, updated_by, status, message)
  VALUES (
    NEW.id,
    NEW.student_id,
    COALESCE(NEW.status, 'Submitted'),
    'Complaint submitted by student.'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_issue_created_log_update ON public.issues;
CREATE TRIGGER on_issue_created_log_update
  AFTER INSERT ON public.issues
  FOR EACH ROW
  EXECUTE FUNCTION public.log_initial_issue_submission();

-- 5. Enable & replace RLS policies on public.issues
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'issues'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.issues;', pol.policyname);
  END LOOP;
END $$;

-- Students can read only their own submitted complaints
CREATE POLICY "issues_select_student"
  ON public.issues
  FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- Admins can read all complaints
CREATE POLICY "issues_select_admin"
  ON public.issues
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Maintenance staff can read ONLY complaints assigned to them
CREATE POLICY "issues_select_staff"
  ON public.issues
  FOR SELECT
  TO authenticated
  USING (public.is_maintenance() AND public.is_assigned_staff(id));

-- Students can create complaints only for themselves with status = 'Submitted'
CREATE POLICY "issues_insert_student"
  ON public.issues
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_student()
    AND auth.uid() = student_id
    AND status = 'Submitted'
  );

-- Admins can update any complaint
CREATE POLICY "issues_update_admin"
  ON public.issues
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Maintenance staff can update ONLY complaints assigned to them
CREATE POLICY "issues_update_staff"
  ON public.issues
  FOR UPDATE
  TO authenticated
  USING (public.is_maintenance() AND public.is_assigned_staff(id))
  WITH CHECK (public.is_maintenance() AND public.is_assigned_staff(id));

-- 6. Enable & replace RLS policies on public.assignments
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'assignments'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.assignments;', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "assignments_select_admin"
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "assignments_select_staff"
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (public.is_maintenance() AND staff_id = auth.uid());

CREATE POLICY "assignments_insert_admin"
  ON public.assignments
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "assignments_update_admin"
  ON public.assignments
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "assignments_delete_admin"
  ON public.assignments
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 7. Enable & replace RLS policies on public.issue_updates
ALTER TABLE public.issue_updates ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'issue_updates'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.issue_updates;', pol.policyname);
  END LOOP;
END $$;

-- Students can read updates ONLY for their own issues
CREATE POLICY "issue_updates_select_student"
  ON public.issue_updates
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.issues i
      WHERE i.id = issue_updates.issue_id
        AND i.student_id = auth.uid()
    )
  );

-- Admins can read all updates
CREATE POLICY "issue_updates_select_admin"
  ON public.issue_updates
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Maintenance staff can read updates ONLY for issues assigned to them
CREATE POLICY "issue_updates_select_staff"
  ON public.issue_updates
  FOR SELECT
  TO authenticated
  USING (public.is_maintenance() AND public.is_assigned_staff(issue_updates.issue_id));

-- Admins can record status/remark updates
CREATE POLICY "issue_updates_insert_admin"
  ON public.issue_updates
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND updated_by = auth.uid());

-- Maintenance staff can record updates ONLY for issues assigned to them
CREATE POLICY "issue_updates_insert_staff"
  ON public.issue_updates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_maintenance()
    AND updated_by = auth.uid()
    AND public.is_assigned_staff(issue_updates.issue_id)
  );
