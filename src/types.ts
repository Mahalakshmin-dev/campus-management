export type Role = 'admin' | 'faculty' | 'student';

export interface User {
  id: string;
  email: string;
  role: Role;
  name: string;
  avatarUrl?: string;
  password?: string;
}

export interface Student {
  userId: string;
  studentId: string; // Roll number e.g. APEX2026-042
  name: string;
  email: string;
  department: string;
  semester: string;
  contact: string;
  attendancePct: number;
  avatarUrl?: string;
  rollNo: string;
  password?: string;
  
  // Custom Biodata
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  guardianName?: string;
  address?: string;
  bio?: string;
  admissionYear?: string;
  
  // Custom Academic & Performance
  gpa?: number;
  assignmentsPct?: number;
  grades?: { subject: string; grade: string; score: number }[];
}

export interface Faculty {
  userId: string;
  facultyId: string; // ID e.g. FAC-021
  name: string;
  email: string;
  department: string;
  designation: string;
  contact: string;
  avatarUrl?: string;
  password?: string;
  
  // Custom Biodata
  dob?: string;
  degree?: string;
  joinedYear?: string;
  officeHours?: string;
  bio?: string;
  researchArea?: string;
  
  // Performance
  rating?: number;
  publicationsCount?: number;
}

export interface ScheduleEntry {
  id: string;
  department: string;
  semester: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  time: string;
  subject: string;
  room: string;
  professorName: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headOfDept: string;
  studentCount: number;
  facultyCount: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string; // YYYY-MM-DD
  subject: string;
  status: 'Present' | 'Absent';
  facultyName: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  venue: string;
  registeredStudents: string[]; // List of studentIds (rollNo)
  capacity: number;
}

export interface Complaint {
  id: string;
  studentId: string; // studentId (rollNo)
  studentName: string;
  title: string;
  description: string;
  department: string;
  date: string;
  status: 'Pending' | 'Reviewed' | 'Resolved';
  resolution?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  postedBy: string; // Name of Admin
  targetAudience: 'All' | 'Student' | 'Faculty';
}

export interface CourseMaterial {
  id: string;
  title: string;
  subject: string;
  department: string;
  uploadedBy: string; // Faculty Name
  fileName: string;
  fileSize: string;
  uploadDate: string;
  downloadCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface MailNotification {
  id: string;
  recipientEmail: string;
  subject: string;
  body: string;
  sentAt: string;
  topic: string;
}

export interface LeaveRequest {
  id: string;
  applicantId: string;
  applicantName: string;
  role: 'student' | 'faculty';
  subject: string;
  reason: string;
  startDate: string;
  endDate: string;
  department: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
  attachmentName?: string | null;
}
