-- ============================================================================
-- CAMPORA Phase 8: Secure Complaint Photo Storage Policies (`issue-photos`)
-- Bucket `issue-photos` already exists as a PRIVATE bucket.
-- Enforces path structure: <student_uuid>/<issue_uuid>/<unique_filename>
-- ============================================================================

-- 1. Enforce photo_url path ownership & optionality on public.issues insert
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
  NEW.created_at := COALESCE(NEW.created_at, now());
  NEW.updated_at := now();

  -- Allow null photo_url, or strictly require `<student_id>/<issue_id>/<filename>` path
  NEW.photo_url := NULLIF(btrim(COALESCE(NEW.photo_url, '')), '');
  IF NEW.photo_url IS NOT NULL THEN
    IF NEW.photo_url NOT LIKE (NEW.student_id::text || '/' || NEW.id::text || '/%') THEN
      RAISE EXCEPTION 'Invalid complaint photo storage path.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 2. Scoped Storage RLS policies on storage.objects for private bucket `issue-photos`
DROP POLICY IF EXISTS "issue_photos_insert_student_own" ON storage.objects;
CREATE POLICY "issue_photos_insert_student_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'issue-photos'
    AND public.is_student()
    AND array_length(storage.foldername(name), 1) = 2
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  );

-- Students can read own complaint photos; Admins read all; Staff read only assigned complaint photos
DROP POLICY IF EXISTS "issue_photos_select_authorized" ON storage.objects;
CREATE POLICY "issue_photos_select_authorized"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'issue-photos'
    AND (
      public.is_admin()
      OR (
        public.is_student()
        AND (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (
          SELECT 1
          FROM public.issues i
          WHERE i.id::text = (storage.foldername(name))[2]
            AND i.student_id = auth.uid()
            AND i.photo_url = name
        )
      )
      OR (
        public.is_maintenance()
        AND EXISTS (
          SELECT 1
          FROM public.issues i
          JOIN public.assignments a ON a.issue_id = i.id
          WHERE i.id::text = (storage.foldername(name))[2]
            AND i.photo_url = name
            AND a.staff_id = auth.uid()
        )
      )
    )
  );

-- Allow students to remove ONLY an unlinked file uploaded during a failed complaint submission rollback
DROP POLICY IF EXISTS "issue_photos_delete_unlinked_rollback" ON storage.objects;
CREATE POLICY "issue_photos_delete_unlinked_rollback"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'issue-photos'
    AND public.is_student()
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND NOT EXISTS (
      SELECT 1
      FROM public.issues i
      WHERE i.photo_url = name
    )
  );
