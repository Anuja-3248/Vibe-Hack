import campusBuildingImg from '../assets/campus-building.jpg'
import campusLectureHallImg from '../assets/campus-lecture-hall.jpg'

/**
 * Static sample presentation data for Phase 3 Admin Dashboard UI only.
 * Clearly identified as sample data; will be replaced by Supabase queries later.
 */

export const SAMPLE_ADMIN_PROFILE = {
  id: 'ADM-001',
  fullName: 'Dr. Kavita Deshmukh',
  initials: 'KD',
  email: 'admin.facilities@campus.edu',
  designation: 'Campus Facilities Administrator',
  role: 'Admin',
}

export const ADMIN_DEPARTMENTS = [
  'Electrical Department',
  'Plumbing Department',
  'Housekeeping Department',
  'Infrastructure Department',
  'IT Department',
  'General Maintenance',
  'Electrical Maintenance',
  'Plumbing & Sanitation',
  'AV & IT Support',
  'Carpentry & Infrastructure',
  'Campus Network & Wi-Fi',
]

export const ADMIN_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent', 'Critical']

export const ADMIN_CATEGORIES = [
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

export const SAMPLE_MAINTENANCE_STAFF = [
  {
    id: 'STF-101',
    name: 'Rajesh Verma',
    initials: 'RV',
    department: 'Electrical Maintenance',
    specialization: 'HVAC, Power Panels & Lighting',
    phone: '+91 98230 11201',
    availability: 'Available',
    maxCapacity: 5,
    completedThisMonth: 18,
  },
  {
    id: 'STF-102',
    name: 'Sneha Joshi',
    initials: 'SJ',
    department: 'Electrical Maintenance',
    specialization: 'Classroom Wiring & Fans',
    phone: '+91 98230 11209',
    availability: 'Available',
    maxCapacity: 5,
    completedThisMonth: 14,
  },
  {
    id: 'STF-103',
    name: 'Suresh Patil',
    initials: 'SP',
    department: 'Plumbing & Sanitation',
    specialization: 'Pipelines, Restrooms & Water Supply',
    phone: '+91 98230 11214',
    availability: 'Busy',
    maxCapacity: 5,
    completedThisMonth: 21,
  },
  {
    id: 'STF-104',
    name: 'Meena Kulkarni',
    initials: 'MK',
    department: 'AV & IT Support',
    specialization: 'Projectors, Smart Boards & Audio',
    phone: '+91 98230 11228',
    availability: 'Available',
    maxCapacity: 5,
    completedThisMonth: 16,
  },
  {
    id: 'STF-105',
    name: 'Vikram Nair',
    initials: 'VN',
    department: 'Carpentry & Infrastructure',
    specialization: 'Doors, Furniture & Structural Repairs',
    phone: '+91 98230 11235',
    availability: 'Available',
    maxCapacity: 5,
    completedThisMonth: 12,
  },
  {
    id: 'STF-106',
    name: 'Arjun Kulkarni',
    initials: 'AK',
    department: 'Campus Network & Wi-Fi',
    specialization: 'Access Points & Lab LAN Switches',
    phone: '+91 98230 11244',
    availability: 'Available',
    maxCapacity: 5,
    completedThisMonth: 19,
  },
]

export const SAMPLE_ADMIN_COMPLAINTS = [
  {
    id: 'CMP-208',
    student: {
      name: 'Rohan Mehta',
      id: 'STU-2025-0194',
      email: 'rohan.mehta@campus.edu',
      department: 'Mechanical Engineering',
    },
    title: 'Sparking switchboard near Lab 3 entrance',
    description:
      'The main wall switchboard beside Science Lab 3 emits a crackling sound and faint sparks whenever the exhaust fan switch is toggled. Students are avoiding the doorway.',
    category: 'Electrical',
    building: 'Science Lab Complex',
    roomNumber: 'Lab 3',
    priority: 'Critical',
    status: 'Submitted',
    department: 'Electrical Maintenance',
    assignedStaffId: null,
    assignedStaffName: null,
    submittedDate: 'Apr 27, 2025',
    photoUrl: campusBuildingImg,
    photoCaption: 'Attached facility photo — Science Lab Complex entrance',
    aiRecommendation: {
      summary:
        'Potential electrical short-circuit hazard on main switchboard at Science Lab 3 entrance.',
      suggestedCategory: 'Electrical',
      recommendedPriority: 'Critical',
      suggestedDepartment: 'Electrical Maintenance',
      explanation:
        'Keywords "sparking switchboard" and "crackling sound" indicate an urgent electrical fire/safety risk requiring immediate isolation and licensed electrician dispatch.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 27, 2025 · 09:05 AM',
        actor: 'Rohan Mehta (Student)',
        note: 'Complaint submitted with facility photograph.',
      },
    ],
  },
  {
    id: 'CMP-207',
    student: {
      name: 'Priya Nair',
      id: 'STU-2025-0318',
      email: 'priya.nair@campus.edu',
      department: 'Computer Engineering',
    },
    title: 'No Wi-Fi signal in Reading Hall East',
    description:
      'Ceiling access point AP-LIB-04 shows a solid red LED and students cannot connect to campus Wi-Fi across the east wing desks since 8:30 AM.',
    category: 'Wi-Fi / Network',
    building: 'Central Library',
    roomNumber: 'Reading Hall East',
    priority: 'High',
    status: 'Submitted',
    department: 'Campus Network & Wi-Fi',
    assignedStaffId: null,
    assignedStaffName: null,
    submittedDate: 'Apr 27, 2025',
    photoUrl: campusLectureHallImg,
    photoCaption: 'Attached facility photo — Reading area ceiling panel',
    aiRecommendation: {
      summary:
        'Access point outage in Central Library Reading Hall East affecting student connectivity.',
      suggestedCategory: 'Wi-Fi / Network',
      recommendedPriority: 'High',
      suggestedDepartment: 'Campus Network & Wi-Fi',
      explanation:
        'High-occupancy study zone outage with hardware fault indicator (red AP LED). Routing to Campus Network & Wi-Fi team for switch/PoE diagnostics.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 27, 2025 · 08:42 AM',
        actor: 'Priya Nair (Student)',
        note: 'Complaint submitted via student portal.',
      },
    ],
  },
  {
    id: 'CMP-206',
    student: {
      name: 'Aryan Sharma',
      id: 'STU-2025-0412',
      email: 'aryan.sharma@campus.edu',
      department: 'Computer Science & Engineering',
    },
    title: 'AC not working in C-204',
    description:
      'The split air-conditioning unit in classroom C-204 has stopped cooling since yesterday afternoon, making afternoon lectures uncomfortable.',
    category: 'Electrical',
    building: 'Academic Block C',
    roomNumber: 'C-204',
    priority: 'High',
    status: 'In Progress',
    department: 'Electrical Maintenance',
    assignedStaffId: 'STF-101',
    assignedStaffName: 'Rajesh Verma',
    submittedDate: 'Apr 26, 2025',
    photoUrl: campusLectureHallImg,
    photoCaption: 'Classroom C-204 interior view',
    aiRecommendation: {
      summary:
        'Classroom HVAC cooling failure in Academic Block C requiring electrical technician check.',
      suggestedCategory: 'Electrical',
      recommendedPriority: 'High',
      suggestedDepartment: 'Electrical Maintenance',
      explanation:
        'Affects an active lecture room during peak afternoon sessions; Electrical Maintenance handles split-unit power and compressor diagnostics.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 26, 2025 · 09:15 AM',
        actor: 'Aryan Sharma (Student)',
        note: 'Complaint submitted.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 26, 2025 · 11:05 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Confirmed High priority and assigned to Rajesh Verma.',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 26, 2025 · 02:30 PM',
        actor: 'Rajesh Verma (Staff)',
        note: 'Inspecting compressor relay and voltage supply.',
      },
    ],
  },
  {
    id: 'CMP-205',
    student: {
      name: 'Aryan Sharma',
      id: 'STU-2025-0412',
      email: 'aryan.sharma@campus.edu',
      department: 'Computer Science & Engineering',
    },
    title: 'Water leakage in washroom',
    description:
      'Continuous water leakage beneath the second sink pipe in the first-floor washroom near the east staircase.',
    category: 'Plumbing',
    building: 'Academic Block B',
    roomNumber: 'B-1F-WR',
    priority: 'Medium',
    status: 'Assigned',
    department: 'Plumbing & Sanitation',
    assignedStaffId: 'STF-103',
    assignedStaffName: 'Suresh Patil',
    submittedDate: 'Apr 25, 2025',
    photoUrl: null,
    photoCaption: null,
    aiRecommendation: {
      summary:
        'Active sink drain pipe leakage in Academic Block B 1st-floor washroom.',
      suggestedCategory: 'Plumbing',
      recommendedPriority: 'Medium',
      suggestedDepartment: 'Plumbing & Sanitation',
      explanation:
        'Localized water leak causing slippery flooring; requires plumbing seal replacement to prevent water wastage.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 25, 2025 · 10:40 AM',
        actor: 'Aryan Sharma (Student)',
        note: 'Complaint submitted.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 25, 2025 · 01:20 PM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Suresh Patil (Plumbing & Sanitation).',
      },
    ],
  },
  {
    id: 'CMP-204',
    student: {
      name: 'Neha Kulkarni',
      id: 'STU-2025-0275',
      email: 'neha.kulkarni@campus.edu',
      department: 'Information Technology',
    },
    title: 'Blocked corridor drainage near Hostel Wing B',
    description:
      'Rainwater and wash-area runoff is pooling near the ground-floor corridor entrance of Hostel Wing B due to a clogged drain grate.',
    category: 'Sanitation',
    building: 'Student Hostel',
    roomNumber: 'Wing B Ground Entrance',
    priority: 'High',
    status: 'Submitted',
    department: 'Plumbing & Sanitation',
    assignedStaffId: null,
    assignedStaffName: null,
    submittedDate: 'Apr 25, 2025',
    photoUrl: null,
    photoCaption: null,
    aiRecommendation: {
      summary:
        'Standing water from clogged drainage grate at Student Hostel Wing B ground entrance.',
      suggestedCategory: 'Sanitation',
      recommendedPriority: 'High',
      suggestedDepartment: 'Plumbing & Sanitation',
      explanation:
        'High foot-traffic residential entrance with slip and hygiene risk; recommended for prompt drainage clearing.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 25, 2025 · 07:55 AM',
        actor: 'Neha Kulkarni (Student)',
        note: 'Complaint submitted.',
      },
    ],
  },
  {
    id: 'CMP-203',
    student: {
      name: 'Siddharth Rao',
      id: 'STU-2025-0151',
      email: 'siddharth.rao@campus.edu',
      department: 'Electronics & Telecommunication',
    },
    title: 'Broken door latch in Tutorial Room A-108',
    description:
      'The interior latch handle on Tutorial Room A-108 is detached, preventing the door from closing properly during classes.',
    category: 'Infrastructure',
    building: 'Academic Block A',
    roomNumber: 'A-108',
    priority: 'Low',
    status: 'In Progress',
    department: 'Carpentry & Infrastructure',
    assignedStaffId: 'STF-105',
    assignedStaffName: 'Vikram Nair',
    submittedDate: 'Apr 24, 2025',
    photoUrl: null,
    photoCaption: null,
    aiRecommendation: {
      summary:
        'Detached door latch assembly in Tutorial Room A-108.',
      suggestedCategory: 'Infrastructure',
      recommendedPriority: 'Low',
      suggestedDepartment: 'Carpentry & Infrastructure',
      explanation:
        'Minor hardware fixture issue without safety hazard; matches Carpentry & Infrastructure maintenance queue.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 24, 2025 · 11:20 AM',
        actor: 'Siddharth Rao (Student)',
        note: 'Complaint submitted.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 24, 2025 · 02:10 PM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Vikram Nair.',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 25, 2025 · 10:00 AM',
        actor: 'Vikram Nair (Staff)',
        note: 'Replacement latch hardware procured; installation underway.',
      },
    ],
  },
  {
    id: 'CMP-202',
    student: {
      name: 'Aryan Sharma',
      id: 'STU-2025-0412',
      email: 'aryan.sharma@campus.edu',
      department: 'Computer Science & Engineering',
    },
    title: 'Projector not working',
    description:
      'Ceiling-mounted projector in Seminar Hall 2 shows no HDMI signal when connected to the podium cable.',
    category: 'Equipment',
    building: 'Academic Block A',
    roomNumber: 'Seminar Hall 2',
    priority: 'Low',
    status: 'Resolved',
    department: 'AV & IT Support',
    assignedStaffId: 'STF-104',
    assignedStaffName: 'Meena Kulkarni',
    submittedDate: 'Apr 24, 2025',
    photoUrl: campusLectureHallImg,
    photoCaption: 'Seminar Hall 2 podium and seating view',
    aiRecommendation: {
      summary:
        'AV projector HDMI input failure in Seminar Hall 2.',
      suggestedCategory: 'Equipment',
      recommendedPriority: 'Low',
      suggestedDepartment: 'AV & IT Support',
      explanation:
        'Standard classroom AV troubleshooting handled by AV & IT Support.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 24, 2025 · 08:50 AM',
        actor: 'Aryan Sharma (Student)',
        note: 'Complaint submitted.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 24, 2025 · 10:00 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Meena Kulkarni.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 24, 2025 · 03:15 PM',
        actor: 'Meena Kulkarni (Staff)',
        note: 'Replaced HDMI coupler and verified display output.',
      },
    ],
  },
  {
    id: 'CMP-201',
    student: {
      name: 'Tanvi Joshi',
      id: 'STU-2025-0089',
      email: 'tanvi.joshi@campus.edu',
      department: 'Civil Engineering',
    },
    title: 'Broken chair in library',
    description:
      'Study chair near the third-row window desk in the Central Library reading room has a loose armrest and cracked caster.',
    category: 'Furniture',
    building: 'Central Library',
    roomNumber: 'Reading Room 2',
    priority: 'Low',
    status: 'Resolved',
    department: 'Carpentry & Infrastructure',
    assignedStaffId: 'STF-105',
    assignedStaffName: 'Vikram Nair',
    submittedDate: 'Apr 22, 2025',
    photoUrl: null,
    photoCaption: null,
    aiRecommendation: {
      summary:
        'Damaged study chair in Central Library Reading Room 2.',
      suggestedCategory: 'Furniture',
      recommendedPriority: 'Low',
      suggestedDepartment: 'Carpentry & Infrastructure',
      explanation:
        'Single furniture item repair/replacement routed to Carpentry & Infrastructure.',
    },
    history: [
      {
        status: 'Submitted',
        timestamp: 'Apr 22, 2025 · 04:10 PM',
        actor: 'Tanvi Joshi (Student)',
        note: 'Complaint submitted.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 23, 2025 · 11:45 AM',
        actor: 'Vikram Nair (Staff)',
        note: 'Replaced damaged chair with a serviced unit.',
      },
    ],
  },
]

export const SAMPLE_ADMIN_NOTIFICATIONS = [
  {
    id: 'adm-notif-1',
    title: 'Critical complaint awaiting review',
    detail: 'CMP-208: Sparking switchboard near Lab 3 entrance.',
    time: '15m ago',
  },
  {
    id: 'adm-notif-2',
    title: 'New complaint submitted',
    detail: 'CMP-207: No Wi-Fi signal in Reading Hall East.',
    time: '38m ago',
  },
  {
    id: 'adm-notif-3',
    title: 'Staff update on CMP-206',
    detail: 'Rajesh Verma marked AC in C-204 as In Progress.',
    time: '2h ago',
  },
]
