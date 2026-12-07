-- ============================================================================
-- CAMPORA Phase 7C: Maintenance Staff Progress, Resolution & Workflow RLS
-- Tables covered: public.issues, public.issue_updates
-- Run after Phase 6A, Phase 7A, and Phase 7B migrations in Supabase SQL Editor.
-- ============================================================================

-- 1. Enforce valid workflow status values on public.issue_updates
UPDATE public.issue_updates
SET status = 'Submitted'
WHERE status IS NULL OR status NOT IN ('Submitted', 'Assigned', 'In Progress', 'Resolved');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'issue_updates_status_check'
      AND conrelid = 'public.issue_updates'::regclass
  ) THEN
    ALTER TABLE public.issue_updates
      ADD CONSTRAINT issue_updates_status_check
      CHECK (status IN ('Submitted', 'Assigned', 'In Progress', 'Resolved'));
  END IF;
END $$;

-- 2. Harden public.protect_issue_update() so maintenance staff can ONLY transition
--    assigned issue status along Assigned -> In Progress -> Resolved (immutable complaint fields)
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

  IF NOT public.is_admin() THEN
    -- Staff cannot alter student complaint fields, triage priority, or AI metadata
    IF NEW.title IS DISTINCT FROM OLD.title
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.category IS DISTINCT FROM OLD.category
       OR NEW.building IS DISTINCT FROM OLD.building
       OR NEW.room IS DISTINCT FROM OLD.room
       OR NEW.photo_url IS DISTINCT FROM OLD.photo_url
       OR NEW.priority IS DISTINCT FROM OLD.priority
       OR NEW.suggested_department IS DISTINCT FROM OLD.suggested_department
       OR NEW.ai_summary IS DISTINCT FROM OLD.ai_summary THEN
      RAISE EXCEPTION 'Only administrators may modify complaint details, priority, or department.';
    END IF;

    -- Enforce valid staff workflow transitions
    IF OLD.status = 'Resolved' AND NEW.status IS DISTINCT FROM 'Resolved' THEN
      RAISE EXCEPTION 'Resolved complaints cannot be reopened by maintenance staff.';
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NOT (
        (OLD.status = 'Assigned' AND NEW.status IN ('In Progress', 'Resolved'))
        OR (OLD.status = 'In Progress' AND NEW.status = 'Resolved')
      ) THEN
        RAISE EXCEPTION 'Invalid workflow transition from % to %.', OLD.status, NEW.status;
      END IF;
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

-- 3. Validate non-empty messages & valid status entries on public.issue_updates
CREATE OR REPLACE FUNCTION public.validate_issue_update_entry()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NULLIF(btrim(COALESCE(NEW.message, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Progress update note cannot be empty.';
  END IF;

  NEW.message := btrim(NEW.message);
  NEW.created_at := COALESCE(NEW.created_at, now());

  IF NOT public.is_admin() AND NEW.status = 'Submitted' THEN
    RAISE EXCEPTION 'Maintenance staff cannot log Submitted status updates.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_issue_update_before_insert ON public.issue_updates;
CREATE TRIGGER validate_issue_update_before_insert
  BEFORE INSERT ON public.issue_updates
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_issue_update_entry();

-- 4. Strengthen Staff update & audit log RLS policies
DROP POLICY IF EXISTS "issues_update_staff" ON public.issues;
CREATE POLICY "issues_update_staff"
  ON public.issues
  FOR UPDATE
  TO authenticated
  USING (public.is_maintenance() AND public.is_assigned_staff(id))
  WITH CHECK (
    public.is_maintenance()
    AND public.is_assigned_staff(id)
    AND status IN ('Assigned', 'In Progress', 'Resolved')
  );

DROP POLICY IF EXISTS "issue_updates_insert_staff" ON public.issue_updates;
CREATE POLICY "issue_updates_insert_staff"
  ON public.issue_updates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_maintenance()
    AND updated_by = auth.uid()
    AND public.is_assigned_staff(issue_updates.issue_id)
    AND status IN ('Assigned', 'In Progress', 'Resolved')
  );

-- 5. Enable Supabase Realtime publication for live dashboard synchronization (safe if already added)
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.issues;
  EXCEPTION
    WHEN duplicate_object OR undefined_object THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.assignments;
  EXCEPTION
    WHEN duplicate_object OR undefined_object THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.issue_updates;
  EXCEPTION
    WHEN duplicate_object OR undefined_object THEN NULL;
  END;
END $$;
