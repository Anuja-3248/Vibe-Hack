-- ============================================================================
-- CAMPORA Phase 9: Gemini AI Complaint Intelligence Columns & Trigger Guard
-- Table covered: public.issues
-- Run after Phase 6A, Phase 7A, Phase 7B, and Phase 7C migrations in Supabase SQL Editor.
-- ============================================================================

-- 1. Store AI suggestions separately from admin-confirmed triage fields
ALTER TABLE public.issues
  ADD COLUMN IF NOT EXISTS ai_category text,
  ADD COLUMN IF NOT EXISTS ai_priority text,
  ADD COLUMN IF NOT EXISTS ai_department text,
  ADD COLUMN IF NOT EXISTS ai_reason text;

-- 2. Expand allowed priority values to include 'Urgent' (and preserve 'Critical')
ALTER TABLE public.issues
  DROP CONSTRAINT IF EXISTS issues_priority_check;

ALTER TABLE public.issues
  ADD CONSTRAINT issues_priority_check
  CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent', 'Critical'));

ALTER TABLE public.issues
  DROP CONSTRAINT IF EXISTS issues_ai_priority_check;

ALTER TABLE public.issues
  ADD CONSTRAINT issues_ai_priority_check
  CHECK (ai_priority IS NULL OR ai_priority IN ('Low', 'Medium', 'High', 'Urgent', 'Critical'));

-- 3. Strip untrusted client-supplied AI fields on student INSERT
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

  NEW.status := 'Submitted';
  NEW.priority := 'Medium';
  NEW.suggested_department := NULL;
  NEW.ai_summary := NULL;
  NEW.ai_category := NULL;
  NEW.ai_priority := NULL;
  NEW.ai_department := NULL;
  NEW.ai_reason := NULL;
  NEW.created_at := COALESCE(NEW.created_at, now());
  NEW.updated_at := now();

  RETURN NEW;
END;
$$;

-- 4. Keep AI suggestion columns server-written only, while preserving Phase 7C
--    staff workflow rules and allowing admins to update confirmed category/priority/department.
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

  -- Preserve AI suggestion audit trail against direct browser client modification
  IF NEW.ai_category IS DISTINCT FROM OLD.ai_category
     OR NEW.ai_priority IS DISTINCT FROM OLD.ai_priority
     OR NEW.ai_department IS DISTINCT FROM OLD.ai_department
     OR NEW.ai_summary IS DISTINCT FROM OLD.ai_summary
     OR NEW.ai_reason IS DISTINCT FROM OLD.ai_reason THEN
    RAISE EXCEPTION 'AI suggestion fields are server-managed and cannot be modified from the client.';
  END IF;

  IF NOT public.is_admin() THEN
    IF NEW.title IS DISTINCT FROM OLD.title
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.category IS DISTINCT FROM OLD.category
       OR NEW.building IS DISTINCT FROM OLD.building
       OR NEW.room IS DISTINCT FROM OLD.room
       OR NEW.photo_url IS DISTINCT FROM OLD.photo_url
       OR NEW.priority IS DISTINCT FROM OLD.priority
       OR NEW.suggested_department IS DISTINCT FROM OLD.suggested_department THEN
      RAISE EXCEPTION 'Only administrators may modify complaint details, priority, or department.';
    END IF;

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
