import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "campus_db.json");

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini SDK safely
let geminiClient: any = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini Client successfully initialized server-side.");
  } else {
    console.log("Gemini API Key missing or default. Dynamic chatbot will use highly responsive local knowledge model.");
  }
} catch (err) {
  console.error("Failed to initialize Gemini Client:", err);
}

// Interfaces & Types Definitions
interface DBState {
  users: any[];
  students: any[];
  faculty: any[];
  departments: any[];
  attendance: any[];
  events: any[];
  complaints: any[];
  announcements: any[];
  materials: any[];
  mails: any[];
  chatHistory: any[];
  schedules: any[];
  leaves?: any[];
  studentCount?: number;
  facultyCount?: number;
}

// Initial Rich Mock Seed Data for Apex University Campus
const initialDbState: DBState = {
  users: [
    { id: "u-1", email: "admin@apex.edu", role: "admin", name: "HR Manager", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80" },
    { id: "u-2", email: "sarah.jenkins@apex.edu", role: "faculty", name: "Dr. Sarah Jenkins", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80", password: "faculty102" },
    { id: "u-3", email: "richard.vance@apex.edu", role: "faculty", name: "Prof. Richard Vance", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80", password: "faculty105" },
    { id: "u-4", email: "sophia.patel@apex.edu", role: "student", name: "Sophia Patel", avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80", password: "student42" },
    { id: "u-5", email: "alex.rivers@apex.edu", role: "student", name: "Alex Rivers", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80", password: "student1" }
  ],
  students: [
    {
      userId: "u-4",
      studentId: "APEX2026-042",
      rollNo: "APEX2026-042",
      name: "Sophia Patel",
      email: "sophia.patel@apex.edu",
      department: "Computer Science",
      semester: "6th Semester",
      contact: "+1 (555) 321-4567",
      attendancePct: 88,
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80",
      password: "student42",
      
      // Custom Biodata Seeding
      dob: "2005-04-12",
      gender: "Female",
      bloodGroup: "O-positive",
      guardianName: "Arunkumar Patel",
      address: "402 Crescent Boulevard, Palo Alto, CA",
      bio: "Tech explorer, cybersecurity enthusiast. Vice-President of the Tech Developers Club.",
      admissionYear: "2023",
      
      // Custom Academic & Performance Seeding
      gpa: 3.88,
      assignmentsPct: 94,
      grades: [
        { subject: "Artificial Intelligence", grade: "A", score: 95 },
        { subject: "Advanced Databases", grade: "A-", score: 91 },
        { subject: "Compiler Design", grade: "B+", score: 87 },
        { subject: "General Mathematics", grade: "A+", score: 98 }
      ]
    },
    {
      userId: "u-5",
      studentId: "APEX2026-001",
      rollNo: "APEX2026-001",
      name: "Alex Rivers",
      email: "alex.rivers@apex.edu",
      department: "Electronics Engineering",
      semester: "4th Semester",
      contact: "+1 (555) 765-4321",
      attendancePct: 74,
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
      password: "student1",
      
      // Custom Biodata Seeding
      dob: "2006-08-22",
      gender: "Male",
      bloodGroup: "B-positive",
      guardianName: "Joseph Rivers",
      address: "12 Pinecrest Avenue, San Jose, CA",
      bio: "DIY hardware maker, lover of microprocessor layouts. Captain of the regional campus soccer team.",
      admissionYear: "2024",
      
      // Academic
      gpa: 3.12,
      assignmentsPct: 78,
      grades: [
        { subject: "Digital Signals", grade: "B", score: 82 },
        { subject: "Microprocessors", grade: "C+", score: 77 },
        { subject: "Electromagnetics", grade: "B-", score: 80 }
      ]
    }
  ],
  faculty: [
    {
      userId: "u-2",
      facultyId: "FAC-102",
      name: "Dr. Sarah Jenkins",
      email: "sarah.jenkins@apex.edu",
      department: "Computer Science",
      designation: "Professor & Principal Investigator AI-Lab",
      contact: "+1 (555) 234-5678",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
      password: "faculty102",
      
      // Custom Biodata
      dob: "1982-11-04",
      degree: "Ph.D. in Computer Science (Artificial Intelligence) - Stanford University",
      joinedYear: "2015",
      officeHours: "Mon/Wed 2:00 PM - 4:00 PM",
      bio: "Directs Computer Vision research, deep neural networks architectures optimization, and automated learning systems.",
      researchArea: "Deep Learning, Computer Vision & NLP Systems",
      rating: 4.9,
      publicationsCount: 32
    },
    {
      userId: "u-3",
      facultyId: "FAC-105",
      name: "Prof. Richard Vance",
      email: "richard.vance@apex.edu",
      department: "Electronics Engineering",
      designation: "Associate Professor",
      contact: "+1 (555) 876-5432",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
      password: "faculty105",
      
      // Custom Biodata
      dob: "1978-05-16",
      degree: "M.S. in Electrical Engineering & Digital Systems - UC Berkeley",
      joinedYear: "2018",
      officeHours: "Tue/Thu 1:00 PM - 3:00 PM",
      bio: "DSP hardware architect, designer of microchips, and embedded systems advisor.",
      researchArea: "VLSI Architecture, Internet of Things (IoT) & Digital Signal Processing",
      rating: 4.6,
      publicationsCount: 18
    }
  ],
  departments: [
    { id: "d-1", name: "Computer Science & Engineering", code: "CSE", headOfDept: "Dr. Sarah Jenkins", studentCount: 240, facultyCount: 12 },
    { id: "d-2", name: "Electronics & Communication Engineering", code: "ECE", headOfDept: "Prof. Richard Vance", studentCount: 180, facultyCount: 8 },
    { id: "d-3", name: "Applied Mathematics", code: "MATH", headOfDept: "Dr. Amanda Ross", studentCount: 90, facultyCount: 5 }
  ],
  attendance: [
    // CSE Roll 042 Attendance
    { id: "a-1", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-01", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-2", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-02", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-3", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-03", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-4", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-04", subject: "Artificial Intelligence", status: "Absent", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-5", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-05", subject: "Compiler Design", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-6", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-08", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-7", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-09", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-8", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-10", subject: "Compiler Design", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-9", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-11", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-10", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-12", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },

    // ECE Roll 001 Attendance
    { id: "a-11", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-01", subject: "Digital Signals", status: "Absent", facultyName: "Prof. Richard Vance" },
    { id: "a-12", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-02", subject: "Microprocessors", status: "Present", facultyName: "Prof. Richard Vance" },
    { id: "a-13", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-03", subject: "Digital Signals", status: "Present", facultyName: "Prof. Richard Vance" },
    { id: "a-14", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-04", subject: "Electromagnetics", status: "Absent", facultyName: "Prof. Richard Vance" },
    { id: "a-15", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-05", subject: "Digital Signals", status: "Present", facultyName: "Prof. Richard Vance" },
    { id: "a-16", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-08", subject: "Microprocessors", status: "Present", facultyName: "Prof. Richard Vance" },
    { id: "a-17", studentId: "APEX2026-001", studentName: "Alex Rivers", date: "2026-06-09", subject: "Electromagnetics", status: "Present", facultyName: "Prof. Richard Vance" }
  ],
  events: [
    { id: "e-1", title: "Apex CyberHack 2026", description: "The flagship annual 24-hour national software exploration hackathon. Prizes up to $5000 and direct internship interviews with sponsor companies.", date: "2026-06-25", venue: "Grand Campus Tech Auditorium", registeredStudents: ["APEX2026-042"], capacity: 150 },
    { id: "e-2", title: "Quantum Computing Seminar", description: "An introductory talk by Dr. Richard Thorne on upcoming engineering benchmarks in silicon quantum dots.", date: "2026-06-29", venue: "Einstein Lecture Hall 4B", registeredStudents: [], capacity: 80 },
    { id: "e-3", title: "Apex Sports Gala Meet", description: "Inter-department sports meet including track-and-field events, soccer tournament, and basketball cup matches.", date: "2026-07-04", venue: "University Central Stadium", registeredStudents: ["APEX2026-001", "APEX2026-042"], capacity: 300 }
  ],
  complaints: [
    { id: "c-1", studentId: "APEX2026-042", studentName: "Sophia Patel", title: "Lab 3 AC Filter Clogged", description: "The central AC vents in CSE computer lab 3 appear to be blowing a dusty mist, resulting in visual discomfort during lab classes and minor pollen allergies for various peers.", department: "Computer Science", date: "2026-06-10", status: "Resolved", resolution: "Estate team cleaned and configured new Hepa-filters on Sunday." },
    { id: "c-2", studentId: "APEX2026-001", studentName: "Alex Rivers", title: "Library E-Portal Access Downtime", description: "Unable to log in to IEEE Explorer database using standard library credentials. Getting bad gateway errors.", department: "Library Division", date: "2026-06-12", status: "Pending" }
  ],
  announcements: [
    { id: "an-1", title: "Implementation of Smart QR Code Attendance", content: "Dear Students & Faculty, from this Monday onwards, all lectures will support Quick-In QR scanners. Faculty can launch the Smart QR code live on their projection panels, and students can instantly check-in via their portals using cellular scans. Traditional check-ins persist as a secure fallback.", date: "2026-06-13", postedBy: "Dean Arthur Vance", targetAudience: "All" },
    { id: "an-2", title: "End-Semester Examinations Circular", content: "Draft timings for upcoming engineering and science theory evaluations are posted under the campus records. Remit pending library clearances before June 18 to receive digital hall tickets.", date: "2026-06-11", postedBy: "Dean Arthur Vance", targetAudience: "Student" },
    { id: "an-3", title: "Departmental Funding Allocation 2026-27", content: "Internal faculty grants for micro-hardware purchases and high-density GPU server computation credits have been finalized. Contact Dean's office with detailed quotes before standard tender closures.", date: "2026-06-11", postedBy: "Dean Arthur Vance", targetAudience: "Faculty" }
  ],
  materials: [
    { id: "m-1", title: "Artificial Neural Networks - Core Slides.pdf", subject: "Artificial Intelligence", department: "Computer Science", uploadedBy: "Dr. Sarah Jenkins", fileName: "neural_networks_slides_v1.pdf", fileSize: "4.2 MB", uploadDate: "2026-06-08", downloadCount: 24 },
    { id: "m-2", title: "Calculus III Multivariable Exercise Sheets.pdf", subject: "Applied Mathematics", department: "Applied Mathematics", uploadedBy: "Dr. Amanda Ross", fileName: "multivar_calc_math3.pdf", fileSize: "1.8 MB", uploadDate: "2026-06-10", downloadCount: 5 },
    { id: "m-3", title: "Digital Signal Processing Guide.docx", subject: "Digital Signals", department: "Electronics Engineering", uploadedBy: "Prof. Richard Vance", fileName: "dsp_lab_exercises.docx", fileSize: "1.2 MB", uploadDate: "2026-06-11", downloadCount: 14 }
  ],
  mails: [
    { id: "ml-1", recipientEmail: "sophia.patel@apex.edu", subject: "Welcome to Apex Smart Core Portal", body: "Dear Sophia Patel,\n\nWelcome to your customized Student Portal. Here, you can audit your overall attendance progress, download lecture materials uploaded by your professors, register for campus conferences, submit facilities tickets, and converse with our brand new AI Assistant.\n\nWarm regards,\nApex University Administration", sentAt: "2026-06-13T10:00:00Z", topic: "Systems" }
  ],
  chatHistory: [],
  
  // Custom Timetables & Schedules pre-seeding
  schedules: [
    // Computer Science 6th Semester Schedule
    { id: "sch-1", department: "Computer Science", semester: "6th Semester", day: "Monday", time: "09:00 AM - 11:00 AM", subject: "Artificial Intelligence", room: "Lab 3 (AI Annex)", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-2", department: "Computer Science", semester: "6th Semester", day: "Monday", time: "11:30 AM - 01:30 PM", subject: "Advanced Databases", room: "Classroom 4B", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-3", department: "Computer Science", semester: "6th Semester", day: "Tuesday", time: "09:00 AM - 11:00 AM", subject: "Compiler Design", room: "Main Aud-2", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-4", department: "Computer Science", semester: "6th Semester", day: "Wednesday", time: "11:30 AM - 01:30 PM", subject: "Advanced Databases", room: "Classroom 4B", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-5", department: "Computer Science", semester: "6th Semester", day: "Thursday", time: "09:00 AM - 11:00 AM", subject: "Artificial Intelligence", room: "Lab 3 (AI Annex)", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-6", department: "Computer Science", semester: "6th Semester", day: "Friday", time: "09:00 AM - 11:00 AM", subject: "Compiler Design", room: "Main Aud-2", professorName: "Dr. Sarah Jenkins" },

    // Electronics Engineering 4th Semester Schedule
    { id: "sch-7", department: "Electronics Engineering", semester: "4th Semester", day: "Monday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" },
    { id: "sch-8", department: "Electronics Engineering", semester: "4th Semester", day: "Tuesday", time: "02:00 PM - 04:00 PM", subject: "Microprocessors", room: "Embedded Lab A", professorName: "Prof. Richard Vance" },
    { id: "sch-9", department: "Electronics Engineering", semester: "4th Semester", day: "Wednesday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" },
    { id: "sch-10", department: "Electronics Engineering", semester: "4th Semester", day: "Thursday", time: "01:00 PM - 03:00 PM", subject: "Electromagnetics", room: "Room 304", professorName: "Prof. Richard Vance" },
    { id: "sch-11", department: "Electronics Engineering", semester: "4th Semester", day: "Friday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" }
  ]
};

// Helper function to extract sequence number from id/roll code
function extractNumberFromId(id: string): string {
  if (!id) return "1";
  const matches = id.match(/\d+/g);
  if (matches && matches.length > 0) {
    const lastNumStr = matches[matches.length - 1];
    return String(parseInt(lastNumStr, 10));
  }
  return "1";
}

// Helper function to extract last 2 digits of id/roll code
function extractLastTwoDigits(id: string): string {
  if (!id) return "01";
  const digits = id.replace(/\D/g, "");
  if (digits.length >= 2) {
    return digits.slice(-2);
  } else if (digits.length === 1) {
    return "0" + digits;
  }
  return "01";
}

// Helper function to read from JSON DB
function readDb(): DBState {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const db = { ...initialDbState, leaves: [], studentCount: 2, facultyCount: 2 };
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
      return db;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const db = JSON.parse(data);
    if (!db.leaves) {
      db.leaves = [];
    }
    if (db.studentCount === undefined) {
      db.studentCount = db.students.length;
    }
    if (db.facultyCount === undefined) {
      db.facultyCount = db.faculty.length;
    }

    // Heal passwords for all users and students/faculty based on the last 2 digits of their Academic Roll ID/Faculty ID Code
    let dbModified = false;
    if (db.students) {
      db.students.forEach((s: any) => {
        const expectedPass = `student${extractLastTwoDigits(s.studentId || s.rollNo)}`;
        if (s.password !== expectedPass) {
          s.password = expectedPass;
          dbModified = true;
        }
      });
    }
    if (db.faculty) {
      db.faculty.forEach((f: any) => {
        const expectedPass = `faculty${extractLastTwoDigits(f.facultyId || f.id)}`;
        if (f.password !== expectedPass) {
          f.password = expectedPass;
          dbModified = true;
        }
      });
    }
    if (db.users) {
      db.users.forEach((u: any) => {
        if (u.role === "student") {
          const foundS = db.students.find((s: any) => s.userId === u.id || s.email === u.email);
          const expectedPass = foundS ? `student${extractLastTwoDigits(foundS.studentId || foundS.rollNo)}` : "student01";
          if (u.password !== expectedPass) {
            u.password = expectedPass;
            dbModified = true;
          }
        } else if (u.role === "faculty") {
          const foundF = db.faculty.find((f: any) => f.userId === u.id || f.email === u.email);
          const expectedPass = foundF ? `faculty${extractLastTwoDigits(foundF.facultyId || foundF.id)}` : "faculty01";
          if (u.password !== expectedPass) {
            u.password = expectedPass;
            dbModified = true;
          }
        }
      });
    }
    if (dbModified) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }

    return db;
  } catch (err) {
    console.error("Error reading JSON database:", err);
    return { ...initialDbState, leaves: [], studentCount: 2, facultyCount: 2 };
  }
}

// Trigger initial database healing on startup
try {
  readDb();
} catch (e) {
  console.error("Error running startup readDb:", e);
}

// Helper function to write to JSON DB
function writeDb(state: DBState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2));
  } catch (err) {
    console.error("Error writing JSON database:", err);
  }
}

// Atomic transaction queue to simulate Firestore transactions atomically
let dbTransactionQueue = Promise.resolve();

async function runAtomicTransaction<T>(operation: (db: DBState) => T | Promise<T>): Promise<T> {
  const resultPromise = dbTransactionQueue.then(async () => {
    const db = readDb();
    
    // Ensure separate counters are initialized
    if (db.studentCount === undefined) {
      db.studentCount = db.students.length;
    }
    if (db.facultyCount === undefined) {
      db.facultyCount = db.faculty.length;
    }
    
    const res = await operation(db);
    writeDb(db);
    return res;
  });
  
  dbTransactionQueue = resultPromise.then(() => {}, () => {});
  return resultPromise;
}

// Recalculates student attendance percentage whenever new attendance is marked
function recalculateAttendance(studentId: string) {
  const db = readDb();
  const records = db.attendance.filter(a => a.studentId === studentId);
  if (records.length === 0) return;
  const present = records.filter(a => a.status === "Present").length;
  const pct = Math.round((present / records.length) * 100);
  
  const studentIndex = db.students.findIndex(s => s.studentId === studentId);
  if (studentIndex > -1) {
    db.students[studentIndex].attendancePct = pct;
    writeDb(db);
  }
}

// --- REST API API ENDPOINTS CLIENT CAN HIT ---

// 1. Get entire state overview
app.get("/api/campus/overview", (req, res) => {
  const db = readDb();
  if (db.schedules) {
    db.schedules = db.schedules.map(sc => ({
      ...sc,
      classroom: sc.classroom || sc.room || '',
      room: sc.room || sc.classroom || '',
      instructor: sc.instructor || sc.professorName || '',
      professorName: sc.professorName || sc.instructor || ''
    }));
  }
  res.json(db);
});

// 2. Profile endpoints
app.post("/api/campus/student/update", (req, res) => {
  const { 
    studentId, name, contact, department, semester, 
    dob, gender, bloodGroup, guardianName, address, bio, admissionYear, avatarUrl 
  } = req.body;
  const db = readDb();
  const index = db.students.findIndex(s => s.studentId === studentId);
  if (index > -1) {
    db.students[index] = { 
      ...db.students[index], 
      name, 
      contact, 
      department, 
      semester,
      dob,
      gender,
      bloodGroup,
      guardianName,
      address,
      bio,
      admissionYear,
      avatarUrl: avatarUrl !== undefined ? avatarUrl : db.students[index].avatarUrl
    };
    
    // Also update corresponding user name and avatar
    const uIndex = db.users.findIndex(u => u.id === db.students[index].userId);
    if (uIndex > -1) {
      db.users[uIndex].name = name;
      if (avatarUrl !== undefined) {
        db.users[uIndex].avatarUrl = avatarUrl;
      }
    }
    writeDb(db);
    return res.json({ success: true, student: db.students[index] });
  }
  res.status(404).json({ error: "Student profile not found" });
});

app.post("/api/campus/faculty/update", (req, res) => {
  const { 
    facultyId, name, contact, department, designation,
    dob, degree, joinedYear, officeHours, bio, researchArea, avatarUrl
  } = req.body;
  const db = readDb();
  const index = db.faculty.findIndex(f => f.facultyId === facultyId);
  if (index > -1) {
    db.faculty[index] = { 
      ...db.faculty[index], 
      name, 
      contact, 
      department, 
      designation,
      dob,
      degree,
      joinedYear,
      officeHours,
      bio,
      researchArea,
      avatarUrl: avatarUrl !== undefined ? avatarUrl : db.faculty[index].avatarUrl
    };
    
    // Also update corresponding user name and avatar
    const uIndex = db.users.findIndex(u => u.id === db.faculty[index].userId);
    if (uIndex > -1) {
      db.users[uIndex].name = name;
      if (avatarUrl !== undefined) {
        db.users[uIndex].avatarUrl = avatarUrl;
      }
    }
    writeDb(db);
    return res.json({ success: true, faculty: db.faculty[index] });
  }
  res.status(404).json({ error: "Faculty profile not found" });
});

// 3. Mark/submit attendance
app.post("/api/campus/attendance/mark", (req, res) => {
  const { date, subject, facultyName, records } = req.body; // records: Array<{studentId: string, studentName: string, status: 'Present'|'Absent'}>
  const db = readDb();
  
  const createdRecords: any[] = [];
  records.forEach((rec: any) => {
    // Check if attendance already exists for this student on this date for this subject
    const existingIndex = db.attendance.findIndex(
      a => a.studentId === rec.studentId && a.date === date && a.subject === subject
    );
    
    const newRecord = {
      id: existingIndex > -1 ? db.attendance[existingIndex].id : `a-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      studentId: rec.studentId,
      studentName: rec.studentName,
      date,
      subject,
      status: rec.status,
      facultyName
    };
    
    if (existingIndex > -1) {
      db.attendance[existingIndex] = newRecord;
    } else {
      db.attendance.push(newRecord);
    }
    createdRecords.push(newRecord);
  });
  
  writeDb(db);
  
  // Recalculate percentages
  records.forEach((rec: any) => {
    recalculateAttendance(rec.studentId);
  });
  
  res.json({ success: true, records: createdRecords });
});

// 4. Register for events
app.post("/api/campus/events/register", (req, res) => {
  const { eventId, studentId, studentName } = req.body;
  const db = readDb();
  const eIndex = db.events.findIndex(e => e.id === eventId);
  if (eIndex > -1) {
    const event = db.events[eIndex];
    if (!event.registeredStudents.includes(studentId)) {
      if (event.registeredStudents.length >= event.capacity) {
        return res.status(400).json({ error: "Solder-out! Capacity is reached." });
      }
      event.registeredStudents.push(studentId);
      
      // Seed a simulated mail notification matching extra feature requirements!
      const mailId = `ml-${Date.now()}`;
      const mail = {
        id: mailId,
        recipientEmail: `${studentId.toLowerCase()}@apex.edu`,
        subject: `Registration Confirmed: ${event.title}`,
        body: `Dear ${studentName},\n\nWe are delighted to confirm your entry slot for the Event "${event.title}", scheduled on ${event.date} at the ${event.venue}.\n\nPlease show your Digital Identity Badge or this QR Check-In verification on arrival.\n\nSincerely,\nApex Events & Activities Wing`,
        sentAt: new Date().toISOString(),
        topic: "Event Registration"
      };
      db.mails.push(mail);
      
      writeDb(db);
      return res.json({ success: true, event, newMail: mail });
    }
    return res.json({ success: true, event, message: "Already registered" });
  }
  res.status(404).json({ error: "Event not found" });
});

// 5. Submit a Facility Complaint or Service Request
app.post("/api/campus/complaints/submit", (req, res) => {
  const { studentId, studentName, title, description, department } = req.body;
  const db = readDb();
  const newComplaint = {
    id: `c-${Date.now()}`,
    studentId,
    studentName,
    title,
    description,
    department,
    date: new Date().toISOString().split("T")[0],
    status: "Pending" as const
  };
  db.complaints.unshift(newComplaint);
  writeDb(db);
  res.json({ success: true, complaint: newComplaint });
});

// 6. Admin resolves complaints
app.post("/api/campus/complaints/resolve", (req, res) => {
  const { id, resolution, status } = req.body;
  const db = readDb();
  const index = db.complaints.findIndex(c => c.id === id);
  if (index > -1) {
    db.complaints[index].status = status || "Resolved";
    db.complaints[index].resolution = resolution;
    
    // Notify the student of resolution via mailbox
    const currentComp = db.complaints[index];
    const mail = {
      id: `ml-${Date.now()}`,
      recipientEmail: `${currentComp.studentId.toLowerCase()}@apex.edu`,
      subject: `Resolved Support Ticket: ${currentComp.title}`,
      body: `Hi ${currentComp.studentName},\n\nYour reported complaint, "${currentComp.title}", has been updated to "${status}".\n\nAdministrative Action Notes:\n"${resolution}"\n\nIf the issue persists, kindly reply directly to this thread.\n\nWarmly,\nApex Campus Logistics Division`,
      sentAt: new Date().toISOString(),
      topic: "Support Ticket"
    };
    db.mails.unshift(mail);
    
    writeDb(db);
    return res.json({ success: true, complaint: db.complaints[index], newMail: mail });
  }
  res.status(404).json({ error: "Complaint status record not found" });
});

// 7. Faculty Upload Course Materials
app.post("/api/campus/materials/upload", (req, res) => {
  const { title, subject, department, uploadedBy, fileName, fileSize } = req.body;
  const db = readDb();
  const newMaterial = {
    id: `m-${Date.now()}`,
    title,
    subject,
    department,
    uploadedBy,
    fileName,
    fileSize: fileSize || "1.5 MB",
    uploadDate: new Date().toISOString().split("T")[0],
    downloadCount: 0
  };
  db.materials.unshift(newMaterial);
  
  // Notify department students via simulated emails
  db.students.forEach(std => {
    if (std.department.toLowerCase().includes(department.toLowerCase()) || department === "All") {
      db.mails.unshift({
        id: `ml-${Date.now()}-${Math.random().toString(36).substring(3,7)}`,
        recipientEmail: std.email,
        subject: `New Resource Uploaded: ${subject}`,
        body: `Hello ${std.name},\n\nYour Professor, ${uploadedBy}, has uploaded a brand new research slide / tutorial file: "${title}" to the Smart Materials Panel.\n\nYou can access it instantly inside your Student Portal dashboard now.\n\nRegards,\nApex Academics`,
        sentAt: new Date().toISOString(),
        topic: "Academic Materials"
      });
    }
  });
  
  writeDb(db);
  res.json({ success: true, material: newMaterial });
});

// Increment download count
app.post("/api/campus/materials/download-increment", (req, res) => {
  const { id } = req.body;
  const db = readDb();
  const index = db.materials.findIndex(m => m.id === id);
  if (index > -1) {
    db.materials[index].downloadCount += 1;
    writeDb(db);
    return res.json({ success: true, material: db.materials[index] });
  }
  res.status(404).json({ error: "Material not found" });
});

// Delete learning material
app.post("/api/campus/materials/delete", (req, res) => {
  const { id } = req.body;
  const db = readDb();
  if (db.materials) {
    db.materials = db.materials.filter(m => m.id !== id);
    writeDb(db);
    return res.json({ success: true });
  }
  res.status(400).json({ error: "Failed to delete material" });
});

// 8. Admin manages announcements
app.post("/api/campus/announcements/create", (req, res) => {
  const { title, content, postedBy, targetAudience } = req.body;
  const db = readDb();
  const newAnn = {
    id: `an-${Date.now()}`,
    title,
    content,
    date: new Date().toISOString().split("T")[0],
    postedBy,
    targetAudience: targetAudience || "All"
  };
  db.announcements.unshift(newAnn);
  
  // Simulated bulk email dispatch for target audience
  const recipientRole = targetAudience === "Student" ? "student" : targetAudience === "Faculty" ? "faculty" : "all";
  db.users.forEach(u => {
    if (recipientRole === "all" || u.role === recipientRole) {
      db.mails.unshift({
        id: `ml-${Date.now()}-${Math.random().toString(36).substring(3,7)}`,
        recipientEmail: u.email,
        subject: `New Announcement: ${title}`,
        body: `Dear Member of Apex Campus,\n\nA new official notice was posted today by ${postedBy}:\n\n"${title}"\n\nFull Circular:\n${content}\n\nPlease audit your system dashboard for details.\n\nApex Administration Noticeboard`,
        sentAt: new Date().toISOString(),
        topic: "Official Circular"
      });
    }
  });

  writeDb(db);
  res.json({ success: true, announcement: newAnn });
});

// 9. Admin panel: Add / Edit Students and Faculty
app.post("/api/campus/admin/student/save", async (req, res) => {
  try {
    const { studentId, name, email, department, semester, contact, avatarUrl } = req.body;
    
    const result = await runAtomicTransaction((db) => {
      const sIndex = db.students.findIndex(s => s.studentId === studentId);
      
      if (sIndex > -1) {
        db.students[sIndex] = { ...db.students[sIndex], name, email, department, semester, contact, avatarUrl: avatarUrl || db.students[sIndex].avatarUrl };
        const uIndex = db.users.findIndex(u => u.id === db.students[sIndex].userId);
        if (uIndex > -1) {
          db.users[uIndex].name = name;
          db.users[uIndex].email = email;
          db.users[uIndex].avatarUrl = avatarUrl || db.users[uIndex].avatarUrl;
        }
        return { success: true };
      } else {
        // Create new student with password based on last 2 digits of Academic Roll ID
        const newUserId = `u-${Date.now()}`;
        
        const actualStudentId = studentId || `APEX2026-${Math.floor(100 + Math.random() * 900)}`;
        const generatedPassword = `student${extractLastTwoDigits(actualStudentId)}`;
        
        const newStudent = {
          userId: newUserId,
          studentId: actualStudentId,
          rollNo: actualStudentId,
          name,
          email,
          department,
          semester: semester || "1st Semester",
          contact: contact || "+1 (555) 000-0000",
          attendancePct: 100,
          avatarUrl: avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
          password: generatedPassword // Save generated password along with student record
        };
        db.users.push({
          id: newUserId,
          email,
          role: "student",
          name,
          avatarUrl: newStudent.avatarUrl,
          password: generatedPassword // Save password in user record
        });
        db.students.push(newStudent);
        return { success: true, password: generatedPassword };
      }
    });
    
    res.json(result);
  } catch (err) {
    console.error("Error in student save:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/campus/admin/faculty/save", async (req, res) => {
  try {
    const { facultyId, name, email, department, designation, contact, avatarUrl } = req.body;
    
    const result = await runAtomicTransaction((db) => {
      const fIndex = db.faculty.findIndex(f => f.facultyId === facultyId);
      
      if (fIndex > -1) {
        db.faculty[fIndex] = { ...db.faculty[fIndex], name, email, department, designation, contact, avatarUrl: avatarUrl || db.faculty[fIndex].avatarUrl };
        const uIndex = db.users.findIndex(u => u.id === db.faculty[fIndex].userId);
        if (uIndex > -1) {
          db.users[uIndex].name = name;
          db.users[uIndex].email = email;
          db.users[uIndex].avatarUrl = avatarUrl || db.users[uIndex].avatarUrl;
        }
        return { success: true };
      } else {
        // Create new Faculty with password based on last 2 digits of Faculty ID Code
        const newUserId = `u-${Date.now()}`;
        
        const actualFacultyId = facultyId || `FAC-${Math.floor(100 + Math.random() * 900)}`;
        const generatedPassword = `faculty${extractLastTwoDigits(actualFacultyId)}`;
        
        const newFaculty = {
          userId: newUserId,
          facultyId: actualFacultyId,
          name,
          email,
          department,
          designation: designation || "Lecturer",
          contact: contact || "+1 (555) 111-1111",
          avatarUrl: avatarUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
          password: generatedPassword // Save generated password along with faculty record
        };
        db.users.push({
          id: newUserId,
          email,
          role: "faculty",
          name,
          avatarUrl: newFaculty.avatarUrl,
          password: generatedPassword // Save password in user record
        });
        db.faculty.push(newFaculty);
        return { success: true, password: generatedPassword };
      }
    });
    
    res.json(result);
  } catch (err) {
    console.error("Error in faculty save:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete student/faculty from dynamic list
app.post("/api/campus/admin/delete", (req, res) => {
  const { id, type } = req.body; // type: 'student' | 'faculty'
  const db = readDb();
  if (type === "student") {
    const sIdx = db.students.findIndex(s => s.studentId === id);
    if (sIdx > -1) {
      const uId = db.students[sIdx].userId;
      db.students.splice(sIdx, 1);
      db.users = db.users.filter(u => u.id !== uId);
    }
  } else {
    const fIdx = db.faculty.findIndex(f => f.facultyId === id);
    if (fIdx > -1) {
      const uId = db.faculty[fIdx].userId;
      db.faculty.splice(fIdx, 1);
      db.users = db.users.filter(u => u.id !== uId);
    }
  }
  writeDb(db);
  res.json({ success: true });
});

// Save Admin / general Profile settings
app.post("/api/campus/admin/update", (req, res) => {
  const { name, email, avatarUrl } = req.body;
  const db = readDb();
  const index = db.users.findIndex(u => u.role === "admin");
  if (index > -1) {
    db.users[index].name = name;
    db.users[index].email = email;
    if (avatarUrl) db.users[index].avatarUrl = avatarUrl;
    writeDb(db);
    return res.json({ success: true, admin: db.users[index] });
  }
  res.status(404).json({ error: "Admin profile not found" });
});

// App announcement deletion
app.post("/api/campus/announcements/delete", (req, res) => {
  const { id } = req.body;
  const db = readDb();
  db.announcements = db.announcements.filter(an => an.id !== id);
  writeDb(db);
  res.json({ success: true });
});

// App schedules/courses save (create or update)
app.post("/api/campus/schedules/save", (req, res) => {
  const { id, department, semester, day, time, subject, room, professorName } = req.body;
  const db = readDb();
  if (!db.schedules) {
    db.schedules = [];
  }
  const courseRecord = {
    id: id || `sch-${Date.now()}`,
    department,
    semester,
    day,
    time,
    subject,
    room: room || '',
    classroom: room || '',
    professorName: professorName || '',
    instructor: professorName || ''
  };

  if (id) {
    const idx = db.schedules.findIndex(s => s.id === id);
    if (idx > -1) {
      db.schedules[idx] = courseRecord;
    } else {
      db.schedules.push(courseRecord);
    }
  } else {
    db.schedules.push(courseRecord);
  }
  writeDb(db);
  res.json({ success: true });
});

// App schedules/courses delete
app.post("/api/campus/schedules/delete", (req, res) => {
  const { id } = req.body;
  const db = readDb();
  if (db.schedules) {
    db.schedules = db.schedules.filter(s => s.id !== id);
  }
  writeDb(db);
  res.json({ success: true });
});

// App department create/edit
app.post("/api/campus/departments/save", (req, res) => {
  const { id, name, code, headOfDept, studentCount, facultyCount } = req.body;
  const db = readDb();
  if (id) {
    const idx = db.departments.findIndex(d => d.id === id);
    if (idx > -1) {
      db.departments[idx] = { id, name, code, headOfDept, studentCount: Number(studentCount), facultyCount: Number(facultyCount) };
    }
  } else {
    db.departments.push({
      id: `d-${Date.now()}`,
      name,
      code,
      headOfDept,
      studentCount: Number(studentCount) || 120,
      facultyCount: Number(facultyCount) || 6
    });
  }
  writeDb(db);
  res.json({ success: true });
});

// App department delete
app.post("/api/campus/departments/delete", (req, res) => {
  const { id } = req.body;
  const db = readDb();
  if (db.departments) {
    db.departments = db.departments.filter(d => d.id !== id);
    writeDb(db);
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "No departments list found" });
  }
});

// App mail notification dispatch
app.post("/api/campus/mails/send", (req, res) => {
  const { recipientEmail, subject, body, topic } = req.body;
  const db = readDb();
  const newMail = {
    id: `ml-${Date.now()}`,
    recipientEmail,
    subject,
    body,
    topic: topic || "Academics",
    sentAt: new Date().toISOString()
  };
  db.mails.unshift(newMail);
  writeDb(db);
  res.json({ success: true, newMail });
});

// App leave request submit
app.post("/api/campus/leaves/submit", (req, res) => {
  const { applicantId, applicantName, role, subject, reason, startDate, endDate, department, attachmentName } = req.body;
  const db = readDb();
  
  const newLeave = {
    id: `lv-${Date.now()}`,
    applicantId,
    applicantName,
    role, // 'student' | 'faculty'
    subject,
    reason,
    startDate,
    endDate,
    department,
    status: "Pending", // Pending, Approved, Rejected
    submittedAt: new Date().toISOString(),
    attachmentName: attachmentName || null
  };
  
  if (!db.leaves) db.leaves = [];
  db.leaves.unshift(newLeave);
  writeDb(db);
  res.json({ success: true, newLeave });
});

// App leave status update (approve/reject)
app.post("/api/campus/leaves/update-status", (req, res) => {
  const { id, status } = req.body; // Approved | Rejected
  const db = readDb();
  if (!db.leaves) db.leaves = [];
  
  const index = db.leaves.findIndex(l => l.id === id);
  if (index > -1) {
    db.leaves[index].status = status;
    writeDb(db);
    return res.json({ success: true, leave: db.leaves[index] });
  }
  res.status(404).json({ error: "Leave request not found" });
});

// 10. AI Smart Assistant Chatbot Endpoint
app.post("/api/campus/chat", async (req, res) => {
  const { message, chatHistory } = req.body; // chatHistory is an array of preceding chats
  const db = readDb();
  
  // Format preceding dynamic system facts for the LLM
  const campusFactsPrompt = `
You are the authorized dynamic virtual AI Core Assistant for Apex University (Smart Campus Portal).
Your purpose is to answer students, faculty, and administrative staff questions accurately, politely, and structure answers in elegant markdown with bullet points where appropriate.

Below is the REAL-TIME LIVE campus database state to ground your responses in actual truths:
- **Announcements**: ${JSON.stringify(db.announcements.map(a => `${a.title} posted on ${a.date}`))}
- **Open Active Events / Hackathons**: ${JSON.stringify(db.events.map(e => `${e.title} at ${e.venue} on ${e.date} (capacity: ${e.capacity})`))}
- **Departments**: ${JSON.stringify(db.departments.map(d => `${d.name} (${d.code}) headed by ${d.headOfDept}`))}
- **Offered Course Materials**: ${JSON.stringify(db.materials.map(m => `"${m.title}" for subject ${m.subject}, uploaded by Prof. ${m.uploadedBy}`))}
- **Apex University Profile**:
  - Main Campus: Apex Hill, Silicon Valley Sector-14
  - Active Support Helpdesk: contact@apex.edu, (555) 777-8888
  - Library Timings: Mon-Ski: 8:00 AM to 10:00 PM, Sat: 9:00 AM to 5:00 PM
  - Wi-Fi login rules: SSID "APEX-SmartCore" - authenticate via Roll Number/Faculty ID credentials.
  - Active systems support tickets must be submitted via the Complaints & logistics portal for trackable review.

Guidelines:
1. Ground answers strictly on these facts. Do not invent non-existent faculties, events, or phone numbers.
2. If asked about syllabus matters, suggest looking into active student portal uploads like Dr. Sarah Jenkins' Artificial Neural Networks slides.
3. Be supportive, concise, and encourage participation in upcoming events like "Apex CyberHack 2026".
4. If there is no exact database answer, reply using general academic best practices and politely direct the individual to the Helpdesk (contact@apex.edu).
  `;

  try {
    if (geminiClient) {
      // Build structured Chat message array for Gemini SDK chats.
      // Use "gemini-3.5-flash" for prompt reasoning.
      const response = await geminiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${campusFactsPrompt}\n\nUser Question: ${message}`,
      });
      const responseText = response.text || "I apologize, I could not synthesize a response. Let me know how else I can support you.";
      return res.json({ response: responseText });
    } else {
      // Standard local fallback engine featuring highly intelligent responses grounded on database
      const msgLower = message.toLowerCase();
      let reply = "";
      
      if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey")) {
        reply = "Hello! I am your **Apex Smart Campus AI Assistant**. I can help you inquire about library hours, scan official circulars, search for open seminars (like the *Quantum Computing Seminar*), or review facility complaints. How can I support your day?";
      } else if (msgLower.includes("library")) {
        reply = "The Apex Central Library operates from **8:00 AM to 10:00 PM on weekdays**, and **9:00 AM to 5:00 PM on Saturdays**. Remember to clear any pending book returns before June 18 to receive your digital semester hall tickets!";
      } else if (msgLower.includes("hackathon") || msgLower.includes("cyberhack") || msgLower.includes("event")) {
        const eventsList = db.events.map(e => `* **${e.title}** - scheduled on *${e.date}* in the *${e.venue}*. (Current Capacity: ${e.registeredStudents.length}/${e.capacity})`).join("\n");
        reply = `We've got several exciting fests scheduled! Here are the active open campus events:\n\n${eventsList}\n\nYou can register in one-click directly on the "Events" panel in your student portal.`;
      } else if (msgLower.includes("wifi") || msgLower.includes("wi-fi") || msgLower.includes("internet")) {
        reply = "Campus Wi-Fi connectivity is active under the SSID: **APEX-SmartCore**. You can log in using your student email account (e.g. *sophia.patel@apex.edu*) and roll identifier as the password. For hardline Lab access, please raise a maintenance ticket.";
      } else if (msgLower.includes("complaint") || msgLower.includes("lab 3") || msgLower.includes("issue")) {
        reply = "Apex utilizes an active ticketing grid for campus logistics. Currently: \n- *Lab 3 AC Filter Cleaning is completed.* \n- *IEEE E-Portal Library downtime is Pending work.*\n\nFeel free to file a support ticket from the Student Portal complaints board for priority action!";
      } else if (msgLower.includes("professor") || msgLower.includes("faculty") || msgLower.includes("teacher") || msgLower.includes("jenkins")) {
        reply = "Our Computer Science & Eng. division is led by **Dr. Sarah Jenkins** (HOD). Other senior faculties include **Prof. Richard Vance** (Electronics & Communications) and **Dr. Amanda Ross** (Applied Mathematics). You can find their office contacts in the Staff section of your core dashboard.";
      } else {
        reply = "I am the general Apex AI Coordinator. While I can't look up external web searches in offline mode, you can connect directly with administrative desks at **contact@apex.edu** or raise an active ticket for immediate support! Let me know if you would like info on available study materials or events.";
      }
      return res.json({ response: reply });
    }
  } catch (error: any) {
    console.error("Gemini server execution failure:", error);
    res.json({ response: `An administrative server connectivity delay occurred: ${error.message || "Contact portal supervisor."}. Direct your queries to dean desk or check syllabus materials.` });
  }
});


// Manage Vite server or production static bundle
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets from dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Campus Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
