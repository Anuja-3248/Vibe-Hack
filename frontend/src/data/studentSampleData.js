/**
 * Static sample presentation data for Phase 2 Student Dashboard UI only.
 * Will be replaced by live Supabase queries in the backend integration phase.
 */

export const SAMPLE_STUDENT_PROFILE = {
  id: 'STU-2025-0412',
  fullName: 'Aryan Sharma',
  initials: 'AS',
  email: 'aryan.sharma@campus.edu',
  department: 'Computer Science & Engineering',
  year: 'Third Year (B.Tech)',
  phone: '+91 98765 43210',
  role: 'Student',
}

export const SAMPLE_STUDENT_COMPLAINTS = [
  {
    id: 'CMP-101',
    rowNumber: 1,
    title: 'AC not working in C-204',
    description:
      'The split air-conditioning unit in classroom C-204 has stopped cooling since yesterday afternoon, making afternoon lectures uncomfortable.',
    category: 'Electrical',
    building: 'Academic Block C',
    roomNumber: 'C-204',
    priority: 'High',
    status: 'In Progress',
    department: 'Electrical Maintenance',
    assignedStaff: 'Rajesh Verma',
    date: 'Apr 26, 2025',
    aiSummary:
      'Classroom HVAC cooling failure in Academic Block C requiring electrical technician inspection.',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 26, 2025 · 09:15 AM',
        note: 'Complaint recorded by student.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 26, 2025 · 11:05 AM',
        note: 'Assigned to Rajesh Verma (Electrical Maintenance).',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 26, 2025 · 02:30 PM',
        note: 'Technician inspecting compressor relay and power supply.',
      },
    ],
  },
  {
    id: 'CMP-102',
    rowNumber: 2,
    title: 'Water leakage in washroom',
    description:
      'Continuous water leakage beneath the second sink pipe in the first-floor washroom near the east staircase.',
    category: 'Plumbing',
    building: 'Academic Block B',
    roomNumber: 'B-1F-WR',
    priority: 'Medium',
    status: 'Assigned',
    department: 'Plumbing & Sanitation',
    assignedStaff: 'Suresh Patil',
    date: 'Apr 25, 2025',
    aiSummary:
      'Active sink pipe leakage in Academic Block B washroom creating floor moisture hazard.',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 25, 2025 · 10:40 AM',
        note: 'Complaint recorded by student.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 25, 2025 · 01:20 PM',
        note: 'Assigned to Suresh Patil (Plumbing & Sanitation).',
      },
    ],
  },
  {
    id: 'CMP-103',
    rowNumber: 3,
    title: 'Projector not working',
    description:
      'Ceiling-mounted projector in Seminar Hall 2 shows no HDMI signal when connected to the podium cable.',
    category: 'Equipment',
    building: 'Academic Block A',
    roomNumber: 'Seminar Hall 2',
    priority: 'Low',
    status: 'Resolved',
    department: 'AV & IT Support',
    assignedStaff: 'Meena Kulkarni',
    date: 'Apr 24, 2025',
    aiSummary:
      'AV projector connectivity issue in Seminar Hall 2 due to input cable or adapter fault.',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 24, 2025 · 08:50 AM',
        note: 'Complaint recorded by student.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 24, 2025 · 10:00 AM',
        note: 'Assigned to Meena Kulkarni (AV & IT Support).',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 24, 2025 · 11:30 AM',
        note: 'Diagnosed faulty HDMI wall coupler at podium.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 24, 2025 · 03:15 PM',
        note: 'Replaced HDMI coupler and verified display output.',
      },
    ],
  },
  {
    id: 'CMP-104',
    rowNumber: 4,
    title: 'Broken chair in library',
    description:
      'Study chair near the third-row window desk in the Central Library reading room has a loose armrest and cracked caster.',
    category: 'Furniture',
    building: 'Central Library',
    roomNumber: 'Reading Room 2',
    priority: 'Low',
    status: 'Resolved',
    department: 'Carpentry & Infrastructure',
    assignedStaff: 'Vikram Nair',
    date: 'Apr 22, 2025',
    aiSummary:
      'Damaged seating unit in Central Library reading room requiring replacement or repair.',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 22, 2025 · 04:10 PM',
        note: 'Complaint recorded by student.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 23, 2025 · 11:45 AM',
        note: 'Replaced damaged chair with a serviced unit.',
      },
    ],
  },
]

export const SAMPLE_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'CMP-101 moved to In Progress',
    detail: 'Technician Rajesh Verma started inspecting AC in C-204.',
    time: '2h ago',
  },
  {
    id: 'notif-2',
    title: 'CMP-103 marked Resolved',
    detail: 'HDMI coupler replaced in Seminar Hall 2.',
    time: '2d ago',
  },
]

export const COMPLAINT_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Cleaning',
  'Infrastructure',
  'Furniture',
  'Wi-Fi / Technical',
  'Equipment',
  'Sanitation',
  'Wi-Fi / Network',
  'Other',
]

export const CAMPUS_BUILDINGS = [
  'Academic Block A',
  'Academic Block B',
  'Academic Block C',
  'Central Library',
  'Science Lab Complex',
  'Student Hostel',
  'Admin Block',
  'Sports Complex',
]
