import { GoogleGenAI } from "@google/genai";

// Declare window extension type
declare global {
  interface Window {
    __useLocalStorageDb?: boolean;
    __originalFetch?: typeof window.fetch;
  }
}

// Initial Rich Mock Seed Data for Apex University Campus (aligned with server.ts)
const initialDbState = {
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
      dob: "2005-04-12",
      gender: "Female",
      bloodGroup: "O-positive",
      guardianName: "Arunkumar Patel",
      address: "402 Crescent Boulevard, Palo Alto, CA",
      bio: "Tech explorer, cybersecurity enthusiast. Vice-President of the Tech Developers Club.",
      admissionYear: "2023",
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
      dob: "2006-08-22",
      gender: "Male",
      bloodGroup: "B-positive",
      guardianName: "Joseph Rivers",
      address: "12 Pinecrest Avenue, San Jose, CA",
      bio: "DIY hardware maker, lover of microprocessor layouts. Captain of the regional campus soccer team.",
      admissionYear: "2024",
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
    { id: "a-1", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-01", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-2", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-02", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-3", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-03", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-4", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-04", subject: "Artificial Intelligence", status: "Absent", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-5", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-05", subject: "Compiler Design", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-6", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-08", studentIdKey: "APEX2026-042", dateKey: "2026-06-08", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-7", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-09", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-8", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-10", subject: "Compiler Design", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-9", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-11", subject: "Artificial Intelligence", status: "Present", facultyName: "Dr. Sarah Jenkins" },
    { id: "a-10", studentId: "APEX2026-042", studentName: "Sophia Patel", date: "2026-06-12", subject: "Advanced Databases", status: "Present", facultyName: "Dr. Sarah Jenkins" },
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
  chatHistory: [] as any[],
  schedules: [
    { id: "sch-1", department: "Computer Science", semester: "6th Semester", day: "Monday", time: "09:00 AM - 11:00 AM", subject: "Artificial Intelligence", room: "Lab 3 (AI Annex)", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-2", department: "Computer Science", semester: "6th Semester", day: "Monday", time: "11:30 AM - 01:30 PM", subject: "Advanced Databases", room: "Classroom 4B", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-3", department: "Computer Science", semester: "6th Semester", day: "Tuesday", time: "09:00 AM - 11:00 AM", subject: "Compiler Design", room: "Main Aud-2", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-4", department: "Computer Science", semester: "6th Semester", day: "Wednesday", time: "11:30 AM - 01:30 PM", subject: "Advanced Databases", room: "Classroom 4B", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-5", department: "Computer Science", semester: "6th Semester", day: "Thursday", time: "09:00 AM - 11:00 AM", subject: "Artificial Intelligence", room: "Lab 3 (AI Annex)", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-6", department: "Computer Science", semester: "6th Semester", day: "Friday", time: "09:00 AM - 11:00 AM", subject: "Compiler Design", room: "Main Aud-2", professorName: "Dr. Sarah Jenkins" },
    { id: "sch-7", department: "Electronics Engineering", semester: "4th Semester", day: "Monday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" },
    { id: "sch-8", department: "Electronics Engineering", semester: "4th Semester", day: "Tuesday", time: "02:00 PM - 04:00 PM", subject: "Microprocessors", room: "Embedded Lab A", professorName: "Prof. Richard Vance" },
    { id: "sch-9", department: "Electronics Engineering", semester: "4th Semester", day: "Wednesday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" },
    { id: "sch-10", department: "Electronics Engineering", semester: "4th Semester", day: "Thursday", time: "01:00 PM - 03:00 PM", subject: "Electromagnetics", room: "Room 304", professorName: "Prof. Richard Vance" },
    { id: "sch-11", department: "Electronics Engineering", semester: "4th Semester", day: "Friday", time: "10:00 AM - 12:00 PM", subject: "Digital Signals", room: "Room 108 (DSP Lab)", professorName: "Prof. Richard Vance" }
  ],
  leaves: [] as any[]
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

// Helper to load current local state
const getLocalDb = (): any => {
  const data = localStorage.getItem('campus_client_db');
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === 'object' && parsed.students) {
        if (!parsed.leaves) parsed.leaves = [];
        if (parsed.studentCount === undefined) {
          parsed.studentCount = parsed.students.length;
        }
        if (parsed.facultyCount === undefined) {
          parsed.facultyCount = parsed.faculty.length;
        }

        // Heal passwords for all users and students/faculty based on the last 2 digits of their Academic Roll ID/Faculty ID Code
        let dbModified = false;
        if (parsed.students) {
          parsed.students.forEach((s: any) => {
            const expectedPass = `student${extractLastTwoDigits(s.studentId || s.rollNo)}`;
            if (s.password !== expectedPass) {
              s.password = expectedPass;
              dbModified = true;
            }
          });
        }
        if (parsed.faculty) {
          parsed.faculty.forEach((f: any) => {
            const expectedPass = `faculty${extractLastTwoDigits(f.facultyId || f.id)}`;
            if (f.password !== expectedPass) {
              f.password = expectedPass;
              dbModified = true;
            }
          });
        }
        if (parsed.users) {
          parsed.users.forEach((u: any) => {
            if (u.role === "student") {
              const foundS = parsed.students.find((s: any) => s.userId === u.id || s.email === u.email);
              const expectedPass = foundS ? `student${extractLastTwoDigits(foundS.studentId || foundS.rollNo)}` : "student01";
              if (u.password !== expectedPass) {
                u.password = expectedPass;
                dbModified = true;
              }
            } else if (u.role === "faculty") {
              const foundF = parsed.faculty.find((f: any) => f.userId === u.id || f.email === u.email);
              const expectedPass = foundF ? `faculty${extractLastTwoDigits(foundF.facultyId || foundF.id)}` : "faculty01";
              if (u.password !== expectedPass) {
                u.password = expectedPass;
                dbModified = true;
              }
            }
          });
        }
        if (dbModified) {
          localStorage.setItem('campus_client_db', JSON.stringify(parsed));
        }

        return parsed;
      }
    } catch (e) {
      // fallback
    }
  }
  const db = JSON.parse(JSON.stringify(initialDbState)) as any;
  db.studentCount = db.students.length;
  db.facultyCount = db.faculty.length;
  localStorage.setItem('campus_client_db', JSON.stringify(db));
  return db;
};

const saveLocalDb = (db: any) => {
  localStorage.setItem('campus_client_db', JSON.stringify(db));
};

// Recalculates student attendance percentage client-side
function recalculateAttendance(db: any, studentId: string) {
  const records = db.attendance.filter((a: any) => a.studentId === studentId);
  if (records.length === 0) return;
  const present = records.filter((a: any) => a.status === "Present").length;
  const pct = Math.round((present / records.length) * 100);
  
  const studentIndex = db.students.findIndex((s: any) => s.studentId === studentId);
  if (studentIndex > -1) {
    db.students[studentIndex].attendancePct = pct;
  }
}

// Set up interceptor
export function initFetchInterceptor() {
  if (typeof window === 'undefined') return;
  if (window.__originalFetch) return; // Prevent double initialization

  window.__originalFetch = window.fetch;
  window.__useLocalStorageDb = false;

  // Perform probe check to verify if server responds with valid JSON
  window.__originalFetch('/api/campus/overview')
    .then(async (res) => {
      if (!res.ok) {
        window.__useLocalStorageDb = true;
        console.warn("Backend server not responding ok, switched to client-side offline database");
        return;
      }
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("html") || res.redirected) {
        window.__useLocalStorageDb = true;
        console.warn("API returned HTML instead of JSON. Assuming static environment, switched to client-side offline database");
        return;
      }
      try {
        await res.clone().json();
        console.log("Connected to full-stack Express live server successfully!");
      } catch (e) {
        window.__useLocalStorageDb = true;
        console.warn("Invalid JSON from server. Switched to client-side offline database");
      }
    })
    .catch(() => {
      window.__useLocalStorageDb = true;
      console.warn("Express backend server unreachable. Switched to client-side offline database");
    });

  // Intercept window.fetch
  const interceptorFetch = async function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const urlString = typeof input === 'string' ? input : (input instanceof URL ? input.href : input.url);

    if (window.__useLocalStorageDb && urlString.includes('/api/campus/')) {
      console.log(`[Offline Client DB Intercept] ${init?.method || 'GET'} ${urlString}`);
      
      const db = getLocalDb();
      let body: any = {};
      
      if (init?.body) {
        try {
          if (typeof init.body === 'string') {
            body = JSON.parse(init.body);
          }
        } catch (e) {
          // ignore parsing error
        }
      }

      const method = (init?.method || 'GET').toUpperCase();
      let responseData: any = null;
      let status = 200;

      // Route Dispatcher
      if (urlString.endsWith('/api/campus/overview')) {
        if (db.schedules) {
          db.schedules = db.schedules.map((sc: any) => ({
            ...sc,
            classroom: sc.classroom || sc.room || '',
            room: sc.room || sc.classroom || '',
            instructor: sc.instructor || sc.professorName || '',
            professorName: sc.professorName || sc.instructor || ''
          }));
        }
        responseData = db;
      } 
      
      else if (urlString.endsWith('/api/campus/student/update')) {
        const { 
          studentId, name, contact, department, semester, 
          dob, gender, bloodGroup, guardianName, address, bio, admissionYear, avatarUrl 
        } = body;
        const index = db.students.findIndex((s: any) => s.studentId === studentId);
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
          
          const uIndex = db.users.findIndex((u: any) => u.id === db.students[index].userId);
          if (uIndex > -1) {
            db.users[uIndex].name = name;
            if (avatarUrl !== undefined) {
              db.users[uIndex].avatarUrl = avatarUrl;
            }
          }
          saveLocalDb(db);
          responseData = { success: true, student: db.students[index] };
        } else {
          status = 404;
          responseData = { error: "Student profile not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/faculty/update')) {
        const { 
          facultyId, name, contact, department, designation,
          dob, degree, joinedYear, officeHours, bio, researchArea, avatarUrl 
        } = body;
        const index = db.faculty.findIndex((f: any) => f.facultyId === facultyId);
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
          
          const uIndex = db.users.findIndex((u: any) => u.id === db.faculty[index].userId);
          if (uIndex > -1) {
            db.users[uIndex].name = name;
            if (avatarUrl !== undefined) {
              db.users[uIndex].avatarUrl = avatarUrl;
            }
          }
          saveLocalDb(db);
          responseData = { success: true, faculty: db.faculty[index] };
        } else {
          status = 404;
          responseData = { error: "Faculty profile not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/attendance/mark')) {
        const { date, subject, facultyName, records } = body;
        const createdRecords: any[] = [];
        (records || []).forEach((rec: any) => {
          const existingIndex = db.attendance.findIndex(
            (a: any) => a.studentId === rec.studentId && a.date === date && a.subject === subject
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
        
        saveLocalDb(db);
        
        // Recalculate
        (records || []).forEach((rec: any) => {
          recalculateAttendance(db, rec.studentId);
        });
        saveLocalDb(db);
        
        responseData = { success: true, records: createdRecords };
      } 
      
      else if (urlString.endsWith('/api/campus/events/register')) {
        const { eventId, studentId, studentName } = body;
        const eIndex = db.events.findIndex((e: any) => e.id === eventId);
        if (eIndex > -1) {
          const event = db.events[eIndex];
          if (!event.registeredStudents.includes(studentId)) {
            if (event.registeredStudents.length >= event.capacity) {
              status = 400;
              responseData = { error: "Solder-out! Capacity is reached." };
            } else {
              event.registeredStudents.push(studentId);
              
              const mailId = `ml-${Date.now()}`;
              const mail = {
                id: mailId,
                recipientEmail: `${studentId.toLowerCase()}@apex.edu`,
                subject: `Registration Confirmed: ${event.title}`,
                body: `Dear ${studentName},\n\nWe are delighted to confirm your entry slot for the Event "${event.title}", scheduled on ${event.date} at the ${event.venue}.\n\nPlease show your Digital Identity Badge or this QR Check-In verification on arrival.\n\nSincerely,\nApex Events & Activities Wing`,
                sentAt: new Date().toISOString(),
                topic: "Event Registration"
              };
              db.mails.unshift(mail);
              saveLocalDb(db);
              responseData = { success: true, event, newMail: mail };
            }
          } else {
            responseData = { success: true, event, message: "Already registered" };
          }
        } else {
          status = 404;
          responseData = { error: "Event not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/complaints/submit')) {
        const { studentId, studentName, title, description, department } = body;
        const newComplaint = {
          id: `c-${Date.now()}`,
          studentId,
          studentName,
          title,
          description,
          department,
          date: new Date().toISOString().split("T")[0],
          status: "Pending"
        };
        db.complaints.unshift(newComplaint);
        saveLocalDb(db);
        responseData = { success: true, complaint: newComplaint };
      } 
      
      else if (urlString.endsWith('/api/campus/complaints/resolve')) {
        const { id, resolution, status: updatedStatus } = body;
        const index = db.complaints.findIndex((c: any) => c.id === id);
        if (index > -1) {
          db.complaints[index].status = updatedStatus || "Resolved";
          db.complaints[index].resolution = resolution;
          
          const currentComp = db.complaints[index];
          const mail = {
            id: `ml-${Date.now()}`,
            recipientEmail: `${currentComp.studentId.toLowerCase()}@apex.edu`,
            subject: `Resolved Support Ticket: ${currentComp.title}`,
            body: `Hi ${currentComp.studentName},\n\nYour reported complaint, "${currentComp.title}", has been updated to "${updatedStatus}".\n\nAdministrative Action Notes:\n"${resolution}"\n\nIf the issue persists, kindly reply directly to this thread.\n\nWarmly,\nApex Campus Logistics Division`,
            sentAt: new Date().toISOString(),
            topic: "Support Ticket"
          };
          db.mails.unshift(mail);
          saveLocalDb(db);
          responseData = { success: true, complaint: db.complaints[index], newMail: mail };
        } else {
          status = 404;
          responseData = { error: "Complaint status record not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/materials/upload')) {
        const { title, subject, department, uploadedBy, fileName, fileSize } = body;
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
        
        db.students.forEach((std: any) => {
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
        
        saveLocalDb(db);
        responseData = { success: true, material: newMaterial };
      } 
      
      else if (urlString.endsWith('/api/campus/materials/download-increment')) {
        const { id } = body;
        const index = db.materials.findIndex((m: any) => m.id === id);
        if (index > -1) {
          db.materials[index].downloadCount += 1;
          saveLocalDb(db);
          responseData = { success: true, material: db.materials[index] };
        } else {
          status = 404;
          responseData = { error: "Material not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/materials/delete')) {
        const { id } = body;
        db.materials = db.materials.filter((m: any) => m.id !== id);
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/announcements/create')) {
        const { title, content, postedBy, targetAudience } = body;
        const newAnn = {
          id: `an-${Date.now()}`,
          title,
          content,
          date: new Date().toISOString().split("T")[0],
          postedBy,
          targetAudience: targetAudience || "All"
        };
        db.announcements.unshift(newAnn);
        
        const recipientRole = targetAudience === "Student" ? "student" : targetAudience === "Faculty" ? "faculty" : "all";
        db.users.forEach((u: any) => {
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

        saveLocalDb(db);
        responseData = { success: true, announcement: newAnn };
      } 
      
      else if (urlString.endsWith('/api/campus/announcements/delete')) {
        const { id } = body;
        db.announcements = db.announcements.filter((an: any) => an.id !== id);
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/admin/student/save')) {
        const { studentId, name, email, department, semester, contact, avatarUrl } = body;
        const sIndex = db.students.findIndex((s: any) => s.studentId === studentId);
        
        let generatedPassword = '';
        if (sIndex > -1) {
          db.students[sIndex] = { ...db.students[sIndex], name, email, department, semester, contact, avatarUrl: avatarUrl || db.students[sIndex].avatarUrl };
          const uIndex = db.users.findIndex((u: any) => u.id === db.students[sIndex].userId);
          if (uIndex > -1) {
            db.users[uIndex].name = name;
            db.users[uIndex].email = email;
            db.users[uIndex].avatarUrl = avatarUrl || db.users[uIndex].avatarUrl;
          }
        } else {
          const newUserId = `u-${Date.now()}`;
          const actualStudentId = studentId || `APEX2026-${Math.floor(100 + Math.random() * 900)}`;
          generatedPassword = `student${extractLastTwoDigits(actualStudentId)}`;
          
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
            dob: "2005-10-14",
            gender: "Male",
            bloodGroup: "O-positive",
            guardianName: "Guardian Parent",
            address: "720 University Ave, Palo Alto, CA",
            bio: "Apex computer honors freshman.",
            admissionYear: "2026",
            gpa: 4.0,
            assignmentsPct: 100,
            grades: [],
            password: generatedPassword
          };
          db.users.push({
            id: newUserId,
            email,
            role: "student",
            name,
            avatarUrl: newStudent.avatarUrl,
            password: generatedPassword
          });
          db.students.push(newStudent);
        }
        
        saveLocalDb(db);
        responseData = { success: true, password: generatedPassword };
      } 
      
      else if (urlString.endsWith('/api/campus/admin/faculty/save')) {
        const { facultyId, name, email, department, designation, contact, avatarUrl } = body;
        const fIndex = db.faculty.findIndex((f: any) => f.facultyId === facultyId);
        
        let generatedPassword = '';
        if (fIndex > -1) {
          db.faculty[fIndex] = { ...db.faculty[fIndex], name, email, department, designation, contact, avatarUrl: avatarUrl || db.faculty[fIndex].avatarUrl };
          const uIndex = db.users.findIndex((u: any) => u.id === db.faculty[fIndex].userId);
          if (uIndex > -1) {
            db.users[uIndex].name = name;
            db.users[uIndex].email = email;
            db.users[uIndex].avatarUrl = avatarUrl || db.users[uIndex].avatarUrl;
          }
        } else {
          const newUserId = `u-${Date.now()}`;
          const actualFacultyId = facultyId || `FAC-${Math.floor(100 + Math.random() * 900)}`;
          generatedPassword = `faculty${extractLastTwoDigits(actualFacultyId)}`;
          
          const newFaculty = {
            userId: newUserId,
            facultyId: actualFacultyId,
            name,
            email,
            department,
            designation: designation || "Lecturer",
            contact: contact || "+1 (555) 111-1111",
            avatarUrl: fIndex > -1 && db.faculty[fIndex].avatarUrl ? db.faculty[fIndex].avatarUrl : "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
            dob: "1985-05-15",
            degree: "Ph.D. in Engineering",
            joinedYear: "2026",
            officeHours: "Mon/Wed 10:00 AM - 12:00 PM",
            bio: `${name} is an esteemed senior researcher inside the ${department} division.`,
            researchArea: "Applied Engineering",
            rating: 5.0,
            publicationsCount: 1,
            password: generatedPassword
          };
          db.users.push({
            id: newUserId,
            email,
            role: "faculty",
            name,
            avatarUrl: newFaculty.avatarUrl,
            password: generatedPassword
          });
          db.faculty.push(newFaculty);
        }
        
        saveLocalDb(db);
        responseData = { success: true, password: generatedPassword };
      } 
      
      else if (urlString.endsWith('/api/campus/admin/delete')) {
        const { id, type } = body;
        if (type === "student") {
          const sIdx = db.students.findIndex((s: any) => s.studentId === id);
          if (sIdx > -1) {
            const uId = db.students[sIdx].userId;
            db.students.splice(sIdx, 1);
            db.users = db.users.filter((u: any) => u.id !== uId);
          }
        } else {
          const fIdx = db.faculty.findIndex((f: any) => f.facultyId === id);
          if (fIdx > -1) {
            const uId = db.faculty[fIdx].userId;
            db.faculty.splice(fIdx, 1);
            db.users = db.users.filter((u: any) => u.id !== uId);
          }
        }
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/admin/update')) {
        const { name, email, avatarUrl } = body;
        const index = db.users.findIndex((u: any) => u.role === "admin");
        if (index > -1) {
          db.users[index].name = name;
          db.users[index].email = email;
          if (avatarUrl) db.users[index].avatarUrl = avatarUrl;
          saveLocalDb(db);
          responseData = { success: true, admin: db.users[index] };
        } else {
          status = 404;
          responseData = { error: "Admin profile not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/schedules/save')) {
        const { id, department, semester, day, time, subject, room, professorName } = body;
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
          const idx = db.schedules.findIndex((s: any) => s.id === id);
          if (idx > -1) {
            db.schedules[idx] = courseRecord;
          } else {
            db.schedules.push(courseRecord);
          }
        } else {
          db.schedules.push(courseRecord);
        }
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/schedules/delete')) {
        const { id } = body;
        db.schedules = db.schedules.filter((s: any) => s.id !== id);
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/departments/save')) {
        const { id, name, code, headOfDept, studentCount, facultyCount } = body;
        if (id) {
          const idx = db.departments.findIndex((d: any) => d.id === id);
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
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/departments/delete')) {
        const { id } = body;
        if (db.departments) {
          db.departments = db.departments.filter((d: any) => d.id !== id);
        }
        saveLocalDb(db);
        responseData = { success: true };
      } 
      
      else if (urlString.endsWith('/api/campus/mails/send')) {
        const { recipientEmail, subject, body: mailBody, topic } = body;
        const newMail = {
          id: `ml-${Date.now()}`,
          recipientEmail,
          subject,
          body: mailBody,
          topic: topic || "Academics",
          sentAt: new Date().toISOString()
        };
        db.mails.unshift(newMail);
        saveLocalDb(db);
        responseData = { success: true, newMail };
      } 
      
      else if (urlString.endsWith('/api/campus/leaves/submit')) {
        const { applicantId, applicantName, role, subject, reason, startDate, endDate, department, attachmentName } = body;
        const newLeave = {
          id: `lv-${Date.now()}`,
          applicantId,
          applicantName,
          role,
          subject,
          reason,
          startDate,
          endDate,
          department,
          status: "Pending",
          submittedAt: new Date().toISOString(),
          attachmentName: attachmentName || null
        };
        db.leaves.unshift(newLeave);
        saveLocalDb(db);
        responseData = { success: true, newLeave };
      } 
      
      else if (urlString.endsWith('/api/campus/leaves/update-status')) {
        const { id, status: updatedStatus } = body;
        const index = db.leaves.findIndex((l: any) => l.id === id);
        if (index > -1) {
          db.leaves[index].status = updatedStatus;
          saveLocalDb(db);
          responseData = { success: true, leave: db.leaves[index] };
        } else {
          status = 404;
          responseData = { error: "Leave request not found" };
        }
      } 
      
      else if (urlString.endsWith('/api/campus/chat')) {
        const { message: chatMsg } = body;
        const msgLower = chatMsg.toLowerCase();
        let reply = "";
        
        if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey")) {
          reply = "Hello! I am your **Apex Smart Campus AI Assistant**. I can help you inquire about library hours, scan official circulars, search for open seminars (like the *Quantum Computing Seminar*), or review facility complaints. How can I support your day?";
        } else if (msgLower.includes("library")) {
          reply = "The Apex Central Library operates from **8:00 AM to 10:00 PM on weekdays**, and **9:00 AM to 5:00 PM on Saturdays**. Remember to clear any pending book returns before June 18 to receive your digital semester hall tickets!";
        } else if (msgLower.includes("hackathon") || msgLower.includes("cyberhack") || msgLower.includes("event")) {
          const eventsList = db.events.map((e: any) => `* **${e.title}** - scheduled on *${e.date}* in the *${e.venue}*. (Current Capacity: ${e.registeredStudents.length}/${e.capacity})`).join("\n");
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
        
        responseData = { response: reply };
      }

      // Return Mock Response
      return new Response(JSON.stringify(responseData), {
        status: status,
        headers: { "Content-Type": "application/json" }
      });
    }

    // For non-intercepted URLs, attempt the real backend.
    // If it fails (e.g., due to temporary server restart, offline status, or error),
    // automatically and transparently fall back to the client-side simulated database.
    try {
      const response = await window.__originalFetch!(input, init);
      if (urlString.includes('/api/campus/')) {
        const contentType = response.headers.get("content-type") || "";
        // If server returns a bad status or redirects to HTML, switch to offline mode
        if (!response.ok && (response.status >= 500 || contentType.includes("html") || response.redirected)) {
          console.warn(`Backend responded with status ${response.status}. Falling back to client-side database.`);
          window.__useLocalStorageDb = true;
          return interceptorFetch(input, init);
        }
      }
      return response;
    } catch (e) {
      if (urlString.includes('/api/campus/')) {
        console.warn("Backend fetch failed. Falling back to client-side database.", e);
        window.__useLocalStorageDb = true;
        return interceptorFetch(input, init);
      }
      throw e;
    }
  };

  // Redefine window.fetch safely by defining it directly on the window instance (shadowing the prototype getter)
  try {
    Object.defineProperty(window, 'fetch', {
      value: interceptorFetch,
      configurable: true,
      writable: true,
      enumerable: true
    });
  } catch (e) {
    console.warn("Failed to redefine window.fetch with Object.defineProperty, falling back to basic assignment", e);
    try {
      (window as any).fetch = interceptorFetch;
    } catch (err) {
      console.error("Critical: Could not redefine window.fetch", err);
    }
  }
}
