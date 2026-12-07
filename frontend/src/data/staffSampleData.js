import campusBuildingImg from '../assets/campus-building.jpg'
import campusLectureHallImg from '../assets/campus-lecture-hall.jpg'

/**
 * Static sample presentation data for the Maintenance Staff Dashboard UI.
 * Will be replaced by live Supabase queries in the backend integration phase.
 */

export const SAMPLE_STAFF_PROFILE = {
  id: 'STF-101',
  fullName: 'Rajesh Verma',
  initials: 'RV',
  email: 'rajesh.verma@campus.edu',
  department: 'Electrical Maintenance',
  specialization: 'HVAC, Power Panels & Classroom Lighting',
  phone: '+91 98230 11201',
  availability: 'Available',
  role: 'Maintenance Staff',
}

export const SAMPLE_STAFF_NOTIFICATIONS = [
  {
    id: 'stf-notif-1',
    title: 'New high-priority assignment (CMP-209)',
    detail: 'Power trip in Lecture Hall B-102 assigned by Admin.',
    time: '20m ago',
  },
  {
    id: 'stf-notif-2',
    title: 'Admin note added to CMP-206',
    detail: 'Verify compressor relay voltage in C-204 before 4 PM.',
    time: '2h ago',
  },
]

export const SAMPLE_STAFF_ASSIGNMENTS = [
  {
    id: 'CMP-209',
    title: 'Main circuit breaker tripping in B-102',
    description:
      'Classroom projector and lighting circuit trips every 15 minutes when the wall air-circulation fans are switched on together.',
    category: 'Electrical',
    building: 'Academic Block B',
    roomNumber: 'B-102',
    priority: 'Critical',
    status: 'Assigned',
    acknowledged: false,
    submittedDate: 'Apr 27, 2025',
    assignedDate: 'Apr 27, 2025',
    completionDate: null,
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Isolate circuit load and inspect MCB rating before afternoon classes.',
    photoUrl: campusLectureHallImg,
    photoCaption: 'Attached photo — Academic Block B classroom wall panel',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 27, 2025 · 08:20 AM',
        actor: 'Meera Deshpande (Student)',
        note: 'Reported frequent breaker tripping during morning lecture.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 27, 2025 · 09:10 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Confirmed Critical priority and assigned to Rajesh Verma.',
      },
    ],
  },
  {
    id: 'CMP-206',
    title: 'AC not working in C-204',
    description:
      'The split air-conditioning unit in classroom C-204 has stopped cooling since yesterday afternoon, making afternoon lectures uncomfortable.',
    category: 'Electrical',
    building: 'Academic Block C',
    roomNumber: 'C-204',
    priority: 'High',
    status: 'In Progress',
    acknowledged: true,
    submittedDate: 'Apr 26, 2025',
    assignedDate: 'Apr 26, 2025',
    completionDate: null,
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Check outdoor compressor relay and stabilizer voltage.',
    photoUrl: campusLectureHallImg,
    photoCaption: 'Classroom C-204 interior view',
    updates: [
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
        note: 'Assigned to Rajesh Verma (Electrical Maintenance).',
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
    id: 'CMP-199',
    title: 'Flickering LED tube lights in Library Corridor',
    description:
      'Three overhead LED tube fixtures along the 2nd-floor north corridor flicker continuously and one ballast makes a humming noise.',
    category: 'Electrical',
    building: 'Central Library',
    roomNumber: '2nd Floor North Corridor',
    priority: 'Medium',
    status: 'Assigned',
    acknowledged: false,
    submittedDate: 'Apr 25, 2025',
    assignedDate: 'Apr 26, 2025',
    completionDate: null,
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Replace faulty drivers with standard 20W LED assemblies.',
    photoUrl: campusBuildingImg,
    photoCaption: 'Central Library north wing',
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 25, 2025 · 04:15 PM',
        actor: 'Karan Shah (Student)',
        note: 'Reported flickering corridor lights.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 26, 2025 · 10:00 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Rajesh Verma.',
      },
    ],
  },
  {
    id: 'CMP-194',
    title: 'Lab 2 bench power sockets loose',
    description:
      'Two 3-pin power outlets on workstation bench 4 in Electronics Lab 2 have loose sockets and intermittent power.',
    category: 'Electrical',
    building: 'Science Lab Complex',
    roomNumber: 'Electronics Lab 2',
    priority: 'High',
    status: 'In Progress',
    acknowledged: true,
    submittedDate: 'Apr 24, 2025',
    assignedDate: 'Apr 24, 2025',
    completionDate: null,
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Replace socket modules during lab break.',
    photoUrl: null,
    photoCaption: null,
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 24, 2025 · 11:10 AM',
        actor: 'Snehal Patil (Student)',
        note: 'Reported loose bench power sockets.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 24, 2025 · 12:30 PM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Rajesh Verma.',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 25, 2025 · 09:40 AM',
        actor: 'Rajesh Verma (Staff)',
        note: 'Replaced first socket module; testing earthing continuity.',
      },
    ],
  },
  {
    id: 'CMP-188',
    title: 'Exhaust fan not running in Chemistry Prep Room',
    description:
      'Wall exhaust fan beside the fume storage cabinet failed to start, causing poor ventilation.',
    category: 'Electrical',
    building: 'Science Lab Complex',
    roomNumber: 'Prep Room 104',
    priority: 'High',
    status: 'Resolved',
    acknowledged: true,
    submittedDate: 'Apr 20, 2025',
    assignedDate: 'Apr 20, 2025',
    completionDate: 'Apr 21, 2025',
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Priority ventilation repair.',
    photoUrl: null,
    photoCaption: null,
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 20, 2025 · 09:00 AM',
        actor: 'Omkar Kulkarni (Student)',
        note: 'Exhaust fan failed to spin.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 20, 2025 · 09:45 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Rajesh Verma.',
      },
      {
        status: 'In Progress',
        timestamp: 'Apr 20, 2025 · 02:00 PM',
        actor: 'Rajesh Verma (Staff)',
        note: 'Replaced burnt capacitor and cleaned fan blades.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 21, 2025 · 11:20 AM',
        actor: 'Rajesh Verma (Staff)',
        note: 'Verified airflow and normal motor temperature.',
      },
    ],
  },
  {
    id: 'CMP-182',
    title: 'Broken dimmer switch in Auditorium Booth',
    description:
      'Stage lighting dimmer dial in the rear control booth was stuck at low brightness.',
    category: 'Electrical',
    building: 'Academic Block A',
    roomNumber: 'Main Auditorium',
    priority: 'Low',
    status: 'Resolved',
    acknowledged: true,
    submittedDate: 'Apr 17, 2025',
    assignedDate: 'Apr 18, 2025',
    completionDate: 'Apr 19, 2025',
    assignedBy: 'Dr. Kavita Deshmukh (Admin)',
    adminNote: 'Inspect before weekend seminar.',
    photoUrl: null,
    photoCaption: null,
    updates: [
      {
        status: 'Submitted',
        timestamp: 'Apr 17, 2025 · 03:30 PM',
        actor: 'Aditi Joshi (Student)',
        note: 'Dimmer knob stuck in auditorium booth.',
      },
      {
        status: 'Assigned',
        timestamp: 'Apr 18, 2025 · 09:30 AM',
        actor: 'Dr. Kavita Deshmukh (Admin)',
        note: 'Assigned to Rajesh Verma.',
      },
      {
        status: 'Resolved',
        timestamp: 'Apr 19, 2025 · 04:05 PM',
        actor: 'Rajesh Verma (Staff)',
        note: 'Installed new rotary dimmer unit and tested all lighting zones.',
      },
    ],
  },
]
