-- ============================================================================
-- CAMPORA Demo & Presentation Seed Script (Idempotent)
-- Purpose: Populates realistic Student, Admin & Maintenance Staff demo issues,
--          Gemini AI triage suggestions, assignments, and audit timelines so
--          every dashboard renders rich live data immediately during demos.
-- How to run: Open Supabase Dashboard -> SQL Editor -> Paste & Click Run.
-- Safe to re-run: Uses deterministic UUIDs + ON CONFLICT DO NOTHING.
-- ============================================================================

DO $$
DECLARE
  v_student_id uuid;
  v_admin_id uuid;
  v_staff_ids uuid[];
  v_staff_1 uuid;
  v_staff_2 uuid;
  v_staff_3 uuid;

  v_id1 uuid := '11111111-1111-4111-8111-000000000001';
  v_id2 uuid := '11111111-1111-4111-8111-000000000002';
  v_id3 uuid := '11111111-1111-4111-8111-000000000003';
  v_id4 uuid := '11111111-1111-4111-8111-000000000004';
  v_id5 uuid := '11111111-1111-4111-8111-000000000005';
  v_id6 uuid := '11111111-1111-4111-8111-000000000006';
  v_id7 uuid := '11111111-1111-4111-8111-000000000007';
  v_id8 uuid := '11111111-1111-4111-8111-000000000008';
BEGIN
  -- 1. Pick existing student, admin, and maintenance staff profiles
  SELECT id INTO v_student_id
  FROM public.profiles
  WHERE role = 'student'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_student_id IS NULL THEN
    RAISE EXCEPTION 'No student profile found in public.profiles. Register one student account first, then re-run this script.';
  END IF;

  SELECT id INTO v_admin_id
  FROM public.profiles
  WHERE role = 'admin'
  ORDER BY created_at ASC
  LIMIT 1;

  SELECT ARRAY(
    SELECT id
    FROM public.profiles
    WHERE role = 'maintenance'
    ORDER BY created_at ASC
  ) INTO v_staff_ids;

  IF array_length(v_staff_ids, 1) IS NOT NULL THEN
    v_staff_1 := v_staff_ids[1];
    v_staff_2 := COALESCE(v_staff_ids[2], v_staff_ids[1]);
    v_staff_3 := COALESCE(v_staff_ids[3], v_staff_ids[1]);
  END IF;

  -- 2. Insert 8 realistic campus complaints across all statuses & AI categories
  INSERT INTO public.issues (
    id, student_id, title, description, category, building, room,
    priority, status, suggested_department,
    ai_category, ai_priority, ai_department, ai_summary, ai_reason,
    created_at, updated_at
  )
  VALUES
    (
      v_id1, v_student_id,
      'Sparking electrical switchboard near Seminar Hall B',
      'Students noticed intermittent sparks and a burning smell coming from the main corridor switchboard outside Seminar Hall B during morning lectures.',
      'Electrical', 'Academic Block B', 'Corridor B-102',
      'Urgent', 'Submitted', 'Electrical Department',
      'Electrical', 'Urgent', 'Electrical Department',
      'Switchboard near Seminar Hall B is emitting sparks and a burning odor.',
      'Immediate electrical fire and student shock hazard requiring rapid power isolation.',
      now() - interval '2 hours', now() - interval '2 hours'
    ),
    (
      v_id2, v_student_id,
      'Ceiling fan oscillating noisily in Study Hall',
      'The center ceiling fan in the third-floor study room makes loud metallic clicking sounds and wobbles at medium speed.',
      'Electrical', 'Student Hostel', 'Study Room 304',
      'Medium', 'Submitted', NULL,
      'Electrical', 'Medium', 'Electrical Department',
      'Third-floor hostel study hall ceiling fan is noisy and wobbling.',
      'Standard mechanical/electrical wear impacting study space comfort without immediate fire hazard.',
      now() - interval '5 hours', now() - interval '5 hours'
    ),
    (
      v_id3, v_student_id,
      'Campus Wi-Fi access point offline on 2nd Floor',
      'All laptops lose Eduroam/Campus-WiFi connection near the East Reading Wing desks; router LED is blinking red.',
      'Wi-Fi / Technical', 'Central Library', 'East Wing 2F',
      'High', CASE WHEN v_staff_1 IS NOT NULL THEN 'Assigned' ELSE 'Submitted' END, 'IT Department',
      'Wi-Fi / Technical', 'High', 'IT Department',
      'Library East Wing 2nd-floor Wi-Fi access point is offline with red status LED.',
      'High impact disruption for hundreds of students relying on library research connectivity.',
      now() - interval '1 day', now() - interval '18 hours'
    ),
    (
      v_id4, v_student_id,
      'Water pipe leakage under Chemistry Lab sink',
      'Steady water drip from the supply joint beneath sink station 4 is pooling onto the tiled lab floor.',
      'Plumbing', 'Science Lab Complex', 'Chemistry Lab 2',
      'High', CASE WHEN v_staff_2 IS NOT NULL THEN 'In Progress' ELSE 'Submitted' END, 'Plumbing Department',
      'Plumbing', 'High', 'Plumbing Department',
      'Active supply-pipe leak beneath Chemistry Lab 2 sink causing floor pooling.',
      'Ongoing water leakage poses slip risk and potential laboratory equipment damage.',
      now() - interval '2 days', now() - interval '4 hours'
    ),
    (
      v_id5, v_student_id,
      'Loose projector ceiling mount and audio buzz in C-204',
      'Projector image shakes whenever AC runs and HDMI audio port hums loudly across speakers.',
      'Infrastructure', 'Academic Block C', 'Room C-204',
      'Medium', CASE WHEN v_staff_3 IS NOT NULL THEN 'In Progress' ELSE 'Submitted' END, 'Infrastructure Department',
      'Infrastructure', 'Medium', 'Infrastructure Department',
      'Lecture room C-204 projector mount is loose with audio interference.',
      'Affects classroom lecture delivery but does not pose an immediate emergency hazard.',
      now() - interval '3 days', now() - interval '6 hours'
    ),
    (
      v_id6, v_student_id,
      'Broken entrance glass door closer slamming shut',
      'Main north entrance hydraulic door closer failed, causing heavy glass door to slam forcefully behind students.',
      'Infrastructure', 'Academic Block A', 'North Entrance',
      'Urgent', CASE WHEN v_staff_1 IS NOT NULL THEN 'Assigned' ELSE 'Submitted' END, 'Infrastructure Department',
      'Infrastructure', 'Urgent', 'Infrastructure Department',
      'Failed hydraulic door closer causes heavy north entrance glass door to slam.',
      'Physical safety hazard with risk of glass shatter or hand injury during peak class transitions.',
      now() - interval '14 hours', now() - interval '10 hours'
    ),
    (
      v_id7, v_student_id,
      'Empty sanitizer & soap dispensers near Ground Restrooms',
      'Wall-mounted handwash units outside Ground Floor corridor need refilling and nozzle alignment.',
      'Cleaning', 'Admin Block', 'Ground Floor East',
      'Low', CASE WHEN v_staff_2 IS NOT NULL THEN 'Resolved' ELSE 'Submitted' END, 'Housekeeping Department',
      'Cleaning', 'Low', 'Housekeeping Department',
      'Ground-floor restroom dispensers require refill and nozzle adjustment.',
      'Routine housekeeping maintenance with minimal disruption.',
      now() - interval '5 days', now() - interval '2 days'
    ),
    (
      v_id8, v_student_id,
      'Wobbly lab workbench and loose stool bolts in Lab 3',
      'Row 2 workstation table frame wobbles noticeably when typing; two metal stool brackets are loose.',
      'Furniture', 'Academic Block C', 'Computer Lab 3',
      'Medium', CASE WHEN v_staff_3 IS NOT NULL THEN 'Resolved' ELSE 'Submitted' END, 'Infrastructure Department',
      'Furniture', 'Medium', 'Infrastructure Department',
      'Computer Lab 3 Row 2 workbench and two stool brackets are unstable.',
      'Impacts ergonomics during lab sessions; repairable during routine workshop round.',
      now() - interval '6 days', now() - interval '3 days'
    )
  ON CONFLICT (id) DO NOTHING;

  -- 3. Assign & log realistic progress timelines when maintenance staff exist
  IF v_staff_1 IS NOT NULL THEN
    INSERT INTO public.assignments (issue_id, staff_id, notes, assigned_at)
    VALUES
      (v_id3, v_staff_1, 'Please inspect AP-LIB-2F PoE switch and replace patch cable if needed.', now() - interval '18 hours'),
      (v_id4, v_staff_2, 'Shut off station valve first and replace compression washer.', now() - interval '1 day 12 hours'),
      (v_id5, v_staff_3, 'Tighten overhead mount bracket and verify grounded audio line.', now() - interval '2 days'),
      (v_id6, v_staff_1, 'Inspect hydraulic arm immediately and cordon door if tension spring is snapped.', now() - interval '10 hours'),
      (v_id7, v_staff_2, 'Refill dispensers and replace damaged pump latch.', now() - interval '4 days'),
      (v_id8, v_staff_3, 'Tighten frame anchor bolts and check adjacent workstations.', now() - interval '5 days')
    ON CONFLICT (issue_id) DO NOTHING;

    -- Log Admin assignment & Staff work/resolution notes (only if not already logged)
    IF NOT EXISTS (
      SELECT 1 FROM public.issue_updates
      WHERE issue_id IN (v_id3, v_id4, v_id5, v_id6, v_id7, v_id8)
        AND status IN ('Assigned', 'In Progress', 'Resolved')
    ) THEN
      INSERT INTO public.issue_updates (issue_id, updated_by, status, message, created_at)
      VALUES
        (v_id3, COALESCE(v_admin_id, v_staff_1), 'Assigned', 'Confirmed High priority and assigned to IT maintenance technician.', now() - interval '18 hours'),
        (v_id4, COALESCE(v_admin_id, v_staff_2), 'Assigned', 'Confirmed High priority and dispatched Plumbing team.', now() - interval '1 day 12 hours'),
        (v_id4, v_staff_2, 'In Progress', 'Isolated under-sink shutoff valve; awaiting replacement 15mm compression seal from stores.', now() - interval '4 hours'),
        (v_id5, COALESCE(v_admin_id, v_staff_3), 'Assigned', 'Assigned to Infrastructure technician with spare mount kit.', now() - interval '2 days'),
        (v_id5, v_staff_3, 'In Progress', 'Re-torqued ceiling mount bolts; testing shielded HDMI coupler for audio hum.', now() - interval '6 hours'),
        (v_id6, COALESCE(v_admin_id, v_staff_1), 'Assigned', 'Urgent safety priority confirmed — technician dispatched to North Entrance.', now() - interval '10 hours'),
        (v_id7, COALESCE(v_admin_id, v_staff_2), 'Assigned', 'Assigned to Housekeeping & Maintenance team.', now() - interval '4 days'),
        (v_id7, v_staff_2, 'In Progress', 'Dispenser bracket cleaned and refilled with fresh soap cartridge.', now() - interval '3 days'),
        (v_id7, v_staff_2, 'Resolved', 'Tested pump latch and confirmed dispensers are operating normally.', now() - interval '2 days'),
        (v_id8, COALESCE(v_admin_id, v_staff_3), 'Assigned', 'Assigned to Workshop Infrastructure team.', now() - interval '5 days'),
        (v_id8, v_staff_3, 'In Progress', 'Replaced stripped M6 carriage bolts on Row 2 bench and two stools.', now() - interval '4 days'),
        (v_id8, v_staff_3, 'Resolved', 'Bench and stools stabilized and inspected for wobble; Lab 3 cleared for classes.', now() - interval '3 days');
    END IF;

    RAISE NOTICE 'Demo seed complete: 8 campus complaints seeded (including Assigned, In Progress, and Resolved workflows).';
  ELSE
    RAISE NOTICE 'Inserted 8 Submitted complaints. Note: No maintenance staff profile found in public.profiles, so assignments were skipped.';
  END IF;
END $$;
