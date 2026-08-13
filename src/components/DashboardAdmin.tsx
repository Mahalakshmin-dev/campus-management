import React, { useState } from 'react';
import { 
  Users, BookOpen, AlertCircle, FileSpreadsheet, Plus, Trash2, 
  Check, RefreshCw, Send, PieChart, Volume2, CheckCircle, ArrowDownToLine,
  Calendar, Award, Mail, Phone, MapPin, Search, Edit3, X, UserCheck, Shield, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Student, Faculty, Department, Complaint, Announcement, CourseMaterial, AttendanceRecord, LeaveRequest 
} from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell
} from 'recharts';

interface DashboardAdminProps {
  allStudents: Student[];
  allFaculty: Faculty[];
  allDepartments: Department[];
  allComplaints: Complaint[];
  allAnnouncements: Announcement[];
  allAttendance: AttendanceRecord[];
  allMaterials: CourseMaterial[];
  allSchedules?: any[];
  allLeaves?: LeaveRequest[];
  onRefreshData: () => void;
}

export default function DashboardAdmin({
  allStudents,
  allFaculty,
  allDepartments,
  allComplaints,
  allAnnouncements,
  allAttendance,
  allMaterials,
  allSchedules = [],
  allLeaves = [],
  onRefreshData
}: DashboardAdminProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'departments' | 'announcements' | 'complaints' | 'reports'>('users');
  const [userSubTab, setUserSubTab] = useState<'students' | 'faculty' | 'leaves'>('faculty');

  // New Student input values
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentDept, setStudentDept] = useState('Computer Science');
  const [studentSem, setStudentSem] = useState('6th Semester');
  const [studentContact, setStudentContact] = useState('');
  const [studentAvatarUrl, setStudentAvatarUrl] = useState('');
  const [studentSaveSuccess, setStudentSaveSuccess] = useState(false);

  // Extra course inline features for roster allocation strength first
  const [showRosterAddInput, setShowRosterAddInput] = useState(false);
  const [rosterCourseInput, setRosterCourseInput] = useState('');

  const handleAddRosterCourse = () => {
    if (rosterCourseInput.trim()) {
      const sanitized = rosterCourseInput.trim();
      if (!activeFacultyRegistryDepts.includes(sanitized)) {
        setActiveFacultyRegistryDepts(prev => [...prev, sanitized]);
      }
      setRosterCourseInput('');
      setShowRosterAddInput(false);
    }
  };

  // New Faculty input values
  const [facultyId, setFacultyId] = useState('');
  const [facultyName, setFacultyName] = useState('');
  const [facultyEmail, setFacultyEmail] = useState('');

  // Custom expandable dynamic academic course list
  const [activeFacultyRegistryDepts, setActiveFacultyRegistryDepts] = useState<string[]>([
    "Computer Science",
    "Electronics Engineering",
    "Applied Mathematics",
    "Mechanical Engineering",
    "Civil Engineering",
    "Business Administration",
    "Chemical Engineering",
    "Biotechnology",
    "Information Technology",
    
    // --- Predefined Medical Course Streams ---
    "Medical: Cardiology & Vascular",
    "Medical: Pediatrics & Neonatal",
    "Medical: General Surgery & Medicine",
    "Medical: Nursing & Health Admin",
    "Medical: Pharmacy & Toxicology",
    "Medical: Dental Sciences",
    
    // --- Predefined Engineering Streams ---
    "Engineering: Cyber Security & Analytics",
    "Engineering: Robotics & Mechatronics",
    "Engineering: Nanotechnology",
    "Engineering: Artificial Intelligence",
    
    // --- Predefined Arts & Science Streams ---
    "Arts & Science: Physics & Cosmology",
    "Arts & Science: Chemistry & Metallurgy",
    "Arts & Science: English Literature",
    "Arts & Science: Psychology & Cognitive",
    "Arts & Science: Historical Archives"
  ]);

  const [facultyDept, setFacultyDept] = useState('Computer Science');
  const [newCustomDeptInput, setNewCustomDeptInput] = useState('');
  const [showAddDeptInput, setShowAddDeptInput] = useState(false);
  const [facultyDesig, setFacultyDesig] = useState('Assistant Professor');
  const [facultyContact, setFacultyContact] = useState('');
  const [facultyAvatarUrl, setFacultyAvatarUrl] = useState('');
  const [facultySaveSuccess, setFacultySaveSuccess] = useState(false);
  const [lastGeneratedPassword, setLastGeneratedPassword] = useState('');

  // Edit states
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);

  // Inspector overlay state
  const [inspectorUser, setInspectorUser] = useState<{ type: 'student' | 'faculty'; data: any } | null>(null);

  // Selected Department drilldown
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);

  // Department inputs
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptHOD, setDeptHOD] = useState('');
  const [deptSaveSuccess, setDeptSaveSuccess] = useState(false);

  // Circular Announcement inputs
  const [annTitle, setAnnTitle] = useState('');
  const [annAudience, setAnnAudience] = useState<'All' | 'Student' | 'Faculty'>('All');
  const [annContent, setAnnContent] = useState('');
  const [annSuccess, setAnnSuccess] = useState(false);

  // Resolution inputs
  const [currentTicketId, setCurrentTicketId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolvingTicket, setResolvingTicket] = useState(false);

  // Search filter
  const [userSearchText, setUserSearchText] = useState('');
  const [rosterSearchText, setRosterSearchText] = useState('');

  // Course/Schedule administrative state managers
  const [courseSubject, setCourseSubject] = useState('');
  const [courseSemester, setCourseSemester] = useState('6th Semester');
  const [courseDay, setCourseDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [courseTime, setCourseTime] = useState('09:00 AM - 11:00 AM');
  const [courseRoom, setCourseRoom] = useState('Classroom 4B');
  const [courseInstructor, setCourseInstructor] = useState('');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [isSavingCourse, setIsSavingCourse] = useState(false);
  const [courseSaveError, setCourseSaveError] = useState('');
  const [selectedSemFilter, setSelectedSemFilter] = useState('All Semesters');

  const handleSaveCourse = async (deptName: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!courseSubject.trim() || !courseInstructor.trim() || !courseRoom.trim() || !courseTime.trim()) {
      setCourseSaveError('Please fill in all course fields.');
      return;
    }
    setCourseSaveError('');
    setIsSavingCourse(true);
    try {
      const res = await fetch('/api/campus/schedules/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingCourseId || undefined,
          department: deptName,
          semester: courseSemester,
          day: courseDay,
          time: courseTime,
          subject: courseSubject,
          room: courseRoom,
          professorName: courseInstructor
        })
      });
      if (res.ok) {
        setCourseSubject('');
        setCourseInstructor('');
        setCourseRoom('Classroom 4B');
        setCourseTime('09:00 AM - 11:00 AM');
        setCourseDay('Monday');
        setEditingCourseId(null);
        onRefreshData();
      } else {
        setCourseSaveError('Server error while saving course.');
      }
    } catch (err) {
      console.error(err);
      setCourseSaveError('Failed to communicate with campus network.');
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to decommission this course lecture from the official timetable?')) {
      return;
    }
    try {
      const res = await fetch('/api/campus/schedules/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: courseId })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Start edit helpers
  const handleStartEditStudent = (s: Student) => {
    setEditingStudentId(s.studentId);
    setStudentId(s.studentId);
    setStudentName(s.name);
    setStudentEmail(s.email);
    setStudentDept(s.department);
    setStudentSem(s.semester);
    setStudentContact(s.contact);
    setStudentAvatarUrl(s.avatarUrl || '');
  };

  const handleStartEditFaculty = (f: Faculty) => {
    setEditingFacultyId(f.facultyId);
    setFacultyId(f.facultyId);
    setFacultyName(f.name);
    setFacultyEmail(f.email);
    if (f.department && !activeFacultyRegistryDepts.includes(f.department)) {
      setActiveFacultyRegistryDepts(prev => [...prev, f.department]);
    }
    setFacultyDept(f.department);
    setFacultyDesig(f.designation);
    setFacultyContact(f.contact);
    setFacultyAvatarUrl(f.avatarUrl || '');
  };

  const handleCancelEditStudent = () => {
    setEditingStudentId(null);
    setStudentId('');
    setStudentName('');
    setStudentEmail('');
    setStudentContact('');
    setStudentAvatarUrl('');
  };

  const handleCancelEditFaculty = () => {
    setEditingFacultyId(null);
    setFacultyId('');
    setFacultyName('');
    setFacultyEmail('');
    setFacultyContact('');
    setFacultyAvatarUrl('');
  };

  const handleUpdateLeaveStatus = async (leaveId: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch('/api/campus/leaves/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leaveId, status })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle students and faculty save action
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campus/admin/student/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentId.trim(),
          name: studentName,
          email: studentEmail,
          department: studentDept,
          semester: studentSem,
          contact: studentContact,
          avatarUrl: studentAvatarUrl.trim()
        })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data && data.password) {
          setLastGeneratedPassword(data.password);
        } else {
          setLastGeneratedPassword('');
        }
        setStudentSaveSuccess(true);
        // Reset inputs
        setStudentId('');
        setStudentName('');
        setStudentEmail('');
        setStudentContact('');
        setStudentAvatarUrl('');
        setEditingStudentId(null);
        setTimeout(() => setStudentSaveSuccess(false), 5000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campus/admin/faculty/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId: facultyId.trim(),
          name: facultyName,
          email: facultyEmail,
          department: facultyDept,
          designation: facultyDesig,
          contact: facultyContact,
          avatarUrl: facultyAvatarUrl.trim()
        })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data && data.password) {
          setLastGeneratedPassword(data.password);
        } else {
          setLastGeneratedPassword('');
        }
        setFacultySaveSuccess(true);
        setFacultyId('');
        setFacultyName('');
        setFacultyEmail('');
        setFacultyContact('');
        setFacultyAvatarUrl('');
        setEditingFacultyId(null);
        setTimeout(() => setFacultySaveSuccess(false), 5000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campus/departments/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: deptName,
          code: deptCode,
          headOfDept: deptHOD
        })
      });
      if (res.ok) {
        setDeptSaveSuccess(true);
        setDeptName('');
        setDeptCode('');
        setDeptHOD('');
        setTimeout(() => setDeptSaveSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [deleteConfirmDept, setDeleteConfirmDept] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteDepartment = async (id: string) => {
    try {
      const res = await fetch('/api/campus/departments/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [deleteConfirmUser, setDeleteConfirmUser] = useState<{ id: string; type: 'student' | 'faculty'; name: string } | null>(null);

  const handleDeleteUser = async (id: string, type: 'student' | 'faculty') => {
    try {
      const res = await fetch('/api/campus/admin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    try {
      const res = await fetch('/api/campus/announcements/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: annTitle,
          content: annContent,
          targetAudience: annAudience,
          postedBy: "Dean's Office"
        })
      });
      if (res.ok) {
        setAnnSuccess(true);
        setAnnTitle('');
        setAnnContent('');
        setTimeout(() => setAnnSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      const res = await fetch('/api/campus/announcements/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTicketId || !resolutionNote.trim()) return;
    setResolvingTicket(true);
    try {
      const res = await fetch('/api/campus/complaints/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentTicketId,
          resolution: resolutionNote,
          status: 'Resolved'
        })
      });
      if (res.ok) {
        setCurrentTicketId(null);
        setResolutionNote('');
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResolvingTicket(false);
    }
  };

  // Export CSV Helper function
  const handleExportCensusCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Type,Id/Roll,Name,Email,Department,Contact,Record Metric\n";
    
    allStudents.forEach(s => {
      csvContent += `Student,${s.studentId},"${s.name}",${s.email},"${s.department}",${s.contact},Attendance: ${s.attendancePct}%\n`;
    });
    
    allFaculty.forEach(f => {
      csvContent += `Faculty,${f.facultyId},"${f.name}",${f.email},"${f.department}",${f.contact},Role: ${f.designation}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Apex_Campus_Census_Log_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Recharts calculations
  const deptSummaryData = allDepartments.map(d => {
    const studentsInDept = allStudents.filter(s => (s?.department || '').toLowerCase().includes((d?.name || '').toLowerCase()) || (d?.name || '').toLowerCase().includes((s?.department || '').toLowerCase()));
    const avgAttendance = studentsInDept.length > 0
      ? Math.round(studentsInDept.reduce((acc, curr) => acc + curr.attendancePct, 0) / studentsInDept.length)
      : 85; // default representational avg
      
    return {
      department: d.code,
      Enrollments: d.studentCount,
      "Avg Attendance %": avgAttendance
    };
  });

  // Complaint breakdown pie chart data
  const pendingCount = allComplaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = allComplaints.filter(c => c.status === 'Resolved').length;
  const pieData = [
    { name: 'Pending Escalations', value: pendingCount || 1 },
    { name: 'Resolved Tickets', value: resolvedCount || 1 }
  ];
  const COLORS = ['#F59E0B', '#10B981'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-1">
      {/* Sidebar Navigation: Guardian theme */}
      <div className="lg:col-span-1 bg-campus-card border border-campus-border text-campus-text rounded-3xl p-6 shadow-campus-glow space-y-6 relative overflow-hidden group/dynamic-sidebar">
        
        {/* Soft atmospheric pastel gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-campus-accent/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-24 h-24 bg-campus-accent/5 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-1.5 px-1 pb-3 border-b border-campus-border">
            <Shield className="w-4 h-4 text-campus-accent animate-pulse" />
            <h3 className="text-xs uppercase font-extrabold tracking-widest text-campus-accent font-mono">GUARDIAN SYS CONTROL</h3>
          </div>
        </div>

        <nav className="flex flex-col gap-2 relative z-10">
          {[
            { id: 'users', label: 'Faculty & Student registries', icon: Users },
            { id: 'departments', label: 'Institutional departments', icon: BookOpen },
            { id: 'reports', label: 'Cryptographic compliance', icon: PieChart }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-3 w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                  isActive 
                    ? 'bg-campus-accent text-white shadow-campus-glow font-extrabold scale-102' 
                    : 'text-campus-muted hover:text-campus-accent hover:bg-campus-bg/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-campus-muted'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Boards */}
      <div className="lg:col-span-3">
        <AnimatePresence mode="wait">
          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text animate-fade-in">
                {/* Upper bar toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-campus-border mb-5">
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-campus-text">Student & Faculty Registers</h2>
                    <p className="text-xs text-campus-muted">Configure credentials, assigned departments, and active system access profiles</p>
                    <div className="flex gap-1 bg-campus-bg/75 p-1 rounded-xl w-fit">
                      <button
                        type="button"
                        onClick={() => setUserSubTab('faculty')}
                        className={`text-xs px-3.5 py-1.5 font-bold rounded-lg cursor-pointer transition ${
                          userSubTab === 'faculty' 
                            ? 'bg-campus-card text-campus-accent shadow-xs' 
                            : 'text-campus-muted hover:text-campus-text'
                        }`}
                      >
                        Faculty Registry
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserSubTab('students')}
                        className={`text-xs px-3.5 py-1.5 font-bold rounded-lg cursor-pointer transition ${
                          userSubTab === 'students' 
                            ? 'bg-campus-card text-campus-accent shadow-xs' 
                            : 'text-campus-muted hover:text-campus-text'
                        }`}
                      >
                        Student Directory
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserSubTab('leaves')}
                        className={`text-xs px-3.5 py-1.5 font-bold rounded-lg cursor-pointer transition ${
                          userSubTab === 'leaves' 
                            ? 'bg-campus-card text-campus-accent shadow-xs' 
                            : 'text-campus-muted hover:text-campus-text'
                        }`}
                      >
                        Faculty Leaves Review
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center self-end sm:self-center">
                    <div className="relative flex items-center">
                      <Search className="w-3.5 h-3.5 text-campus-muted absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search names or IDs..."
                        value={userSearchText}
                        onChange={(e) => setUserSearchText(e.target.value)}
                        className="bg-campus-bg/40 border border-campus-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none font-medium w-48 sm:w-56 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* SubTab Views Add Forms */}
                {userSubTab === 'students' && (
                  <div className="space-y-6 w-full">
                    {/* Add form - Horizontal Frame */}
                    <div className="bg-campus-card p-5 rounded-2xl border border-campus-border space-y-4 shadow-campus-glow text-campus-text">
                      <h4 className="font-bold text-xs text-campus-accent flex items-center gap-1.5 pb-2 border-b border-dashed border-campus-border">
                        {editingStudentId ? <Edit3 className="w-4 h-4 text-campus-accent" /> : <Plus className="w-4 h-4" />}
                        {editingStudentId ? `Modify Student Roll` : `Student Roll Enrollment`}
                      </h4>
                      <form onSubmit={handleSaveStudent} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4 items-end">
                        <div className="lg:col-span-1">
                          <label className="text-[10px] font-bold text-campus-accent block mb-1">Academic Roll ID</label>
                          <input 
                            type="text" 
                            required 
                            disabled={!!editingStudentId}
                            placeholder="e.g. APEX2026-105" 
                            value={studentId} 
                            onChange={(e) => setStudentId(e.target.value)}
                            className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs text-campus-text placeholder-campus-muted font-medium outline-none disabled:opacity-50 focus:ring-1 focus:ring-campus-accent"
                          />
                        </div>
                        <div className="lg:col-span-1">
                          <label className="text-[10px] font-bold text-campus-accent block mb-1">Full Student Name</label>
                          <input 
                            type="text" required placeholder="e.g. Richard Hendricks" value={studentName} onChange={(e) => setStudentName(e.target.value)}
                            className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs text-campus-text placeholder-campus-muted font-medium outline-none focus:ring-1 focus:ring-campus-accent"
                          />
                        </div>
                        <div className="lg:col-span-1">
                          <label className="text-[10px] font-bold text-campus-accent block mb-1">Institutional Email</label>
                          <input 
                            type="email" required placeholder="e.g. richard@apex.edu" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)}
                            className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs text-campus-text placeholder-campus-muted font-medium outline-none focus:ring-1 focus:ring-campus-accent"
                          />
                        </div>
                        <div className="lg:col-span-1">
                          <label className="hidden text-[10px] font-bold text-campus-accent items-center gap-1 mb-1">
                            <Plus className="w-3 h-3 text-campus-accent" />
                            Target Department
                          </label>
                          <input 
                             type="text"
                             list="admin-student-depts"
                             value={studentDept} onChange={(e) => setStudentDept(e.target.value)}
                             className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs font-semibold text-campus-text outline-none focus:ring-1 focus:ring-campus-accent"
                             placeholder="Type or select Dept"
                           />
                           <datalist id="admin-student-depts">
                             <option value="Computer Science" />
                             <option value="Electronics Engineering" />
                             <option value="Applied Mathematics" />
                             <option value="Mechanical Engineering" />
                             <option value="Civil Engineering" />
                             <option value="Business Administration" />
                             <option value="Chemical Engineering" />
                             <option value="Biotechnology" />
                             <option value="Information Technology" />
                           </datalist>
                        </div>
                        <div className="lg:col-span-1">
                          <label className="hidden text-[10px] font-bold text-campus-accent items-center gap-1 mb-1">
                            <Plus className="w-3 h-3 text-campus-accent" />
                            Assigned Semester
                          </label>
                          <input 
                             type="text"
                             list="admin-student-sems"
                             value={studentSem} onChange={(e) => setStudentSem(e.target.value)}
                             className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs font-semibold text-campus-text outline-none focus:ring-1 focus:ring-campus-accent"
                             placeholder="Type or select Semester"
                           />
                           <datalist id="admin-student-sems">
                             <option value="1st Semester" />
                             <option value="2nd Semester" />
                             <option value="3rd Semester" />
                             <option value="4th Semester" />
                             <option value="5th Semester" />
                             <option value="6th Semester" />
                             <option value="7th Semester" />
                             <option value="8th Semester" />
                             <option value="9th Semester" />
                             <option value="10th Semester" />
                           </datalist>
                        </div>
                        <div className="lg:col-span-1">
                          <label className="text-[10px] font-bold text-campus-accent block mb-1">Contact Office</label>
                          <input 
                            type="text" required placeholder="e.g. +1 (555) 012-3456" value={studentContact} onChange={(e) => setStudentContact(e.target.value)}
                            className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs text-campus-text placeholder-campus-muted font-medium outline-none focus:ring-1 focus:ring-campus-accent"
                          />
                        </div>
                        <div className="lg:col-span-1">
                          <label className="text-[10px] font-bold text-campus-accent block mb-1">Photo URL</label>
                          <input 
                            type="url" placeholder="Direct link" value={studentAvatarUrl} onChange={(e) => setStudentAvatarUrl(e.target.value)}
                            className="bg-campus-card border border-campus-border w-full p-2 rounded-xl text-xs text-campus-text placeholder-campus-muted font-medium outline-none focus:ring-1 focus:ring-campus-accent"
                          />
                        </div>
                        <div className="lg:col-span-1 flex gap-1 pt-1.5">
                          <button type="submit" className="bg-campus-accent hover:bg-campus-accent-hover text-white flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer transition">
                            {editingStudentId ? `Update` : `Enroll`}
                          </button>
                          {editingStudentId && (
                            <button 
                              type="button" 
                              onClick={handleCancelEditStudent}
                              className="bg-campus-bg/75 border border-campus-border text-campus-text px-2.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>
                      {studentSaveSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-xl text-[10px] font-bold">
                          ✓ Student record updated successfully. {lastGeneratedPassword && (
                            <span className="block mt-1 font-mono text-[11px] bg-emerald-500/20 px-2 py-1 rounded w-fit select-all">
                              Generated Passcode: {lastGeneratedPassword}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
 
                    {/* Lists Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allStudents
                        .filter(s => (s?.name || '').toLowerCase().includes((userSearchText || '').toLowerCase()) || (s?.studentId || '').toLowerCase().includes((userSearchText || '').toLowerCase()))
                        .map(s => (
                          <div 
                            key={s.studentId} 
                            onClick={() => setInspectorUser({ type: 'student', data: s })}
                            className="cursor-pointer hover:border-campus-accent bg-campus-card p-4 rounded-xl border border-campus-border text-campus-text flex items-center justify-between transition-all duration-150 shadow-xs hover:shadow-campus-glow"
                            title="Click to inspect student bio & performance analytics"
                          >
                            <div className="flex items-center gap-3">
                              <img src={s.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80"} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-100 dark:border-slate-805" />
                              <div>
                                <h5 className="font-bold text-xs text-campus-text">{s.name}</h5>
                                <span className="text-[9px] font-mono text-campus-muted block">{s.studentId} • {s.department} • {s.semester}</span>
                                <span className="text-[10px] font-mono text-campus-accent font-bold block">{s.email}</span>
                                {s.password && (
                                  <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded mt-1.5 inline-block">
                                    Passcode: {s.password}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-black font-mono px-2 py-1 rounded-md border ${
                                s.attendancePct >= 75 
                                  ? 'bg-campus-accent/10 border-campus-accent/20 text-campus-accent' 
                                  : 'bg-red-55 dark:bg-red-955/20 border-red-202 dark:border-red-902 text-red-600 dark:text-red-400'
                              }`}>Atnd: {s.attendancePct}%</span>
                              
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleStartEditStudent(s); }}
                                className="p-2 hover:bg-campus-accent/10 text-campus-accent rounded-lg cursor-pointer transition"
                                title="Edit this profile details"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              
                              <button 
                                onClick={(e) => { e.stopPropagation(); setDeleteConfirmUser({ id: s.studentId, type: 'student', name: s.name }); }}
                                className="text-red-600 p-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer transition"
                                title="Delete this profile"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                      ))}
                    </div>
                  </div>
                )}

                {userSubTab === 'faculty' && (
                  <div className="space-y-6">
                    {/* Department Faculty Count Summary (Theme matching) */}
                    <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-2 border-b border-dashed border-campus-border/50">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <h4 className="text-[10px] font-mono uppercase font-extrabold tracking-widest text-campus-accent flex items-center gap-1.5">
                            Departmental Roster Allocation Strength First
                          </h4>
                          <div className="relative flex items-center">
                            <Search className="w-3 h-3 text-campus-muted absolute left-2.5 pointer-events-none" />
                            <input
                              type="text"
                              placeholder="Filter departments..."
                              value={rosterSearchText}
                              onChange={(e) => setRosterSearchText(e.target.value)}
                              className="bg-campus-bg/40 border border-campus-border rounded-lg pl-7 pr-2.5 py-1 text-[11px] text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none font-medium w-40 sm:w-48 transition-all"
                            />
                            {rosterSearchText && (
                              <button
                                type="button"
                                onClick={() => setRosterSearchText('')}
                                className="absolute right-2 text-campus-muted hover:text-campus-text"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowRosterAddInput(!showRosterAddInput)}
                          className="cursor-pointer bg-campus-accent/10 text-campus-accent hover:bg-campus-accent/20 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition self-start sm:self-center"
                          title="Add Extra Course"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Extra Course</span>
                        </button>
                      </div>

                      {showRosterAddInput && (
                        <div className="mb-4 p-3 bg-campus-card border border-campus-border rounded-xl flex gap-2 items-center shadow-xs">
                          <input
                            type="text"
                            placeholder="Enter Name for Extra Course..."
                            value={rosterCourseInput}
                            onChange={(e) => setRosterCourseInput(e.target.value)}
                            className="bg-campus-bg/40 border border-campus-border px-3 py-1.5 text-xs rounded-xl flex-1 outline-none text-campus-text"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddRosterCourse();
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleAddRosterCourse}
                            className="bg-campus-accent text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-campus-accent-hover transition cursor-pointer"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowRosterAddInput(false);
                              setRosterCourseInput('');
                            }}
                            className="bg-campus-bg/75 border border-campus-border text-campus-text px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-campus-bg transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-h-[220px] overflow-y-auto pr-1">
                        {activeFacultyRegistryDepts
                          .filter(deptName => (deptName || '').toLowerCase().includes((rosterSearchText || '').toLowerCase()))
                          .map(deptName => {
                            const count = allFaculty.filter(f => (f.department || '').toLowerCase() === deptName.toLowerCase()).length;
                            return (
                              <div key={deptName} className="bg-campus-card border border-campus-border p-3 rounded-xl flex items-center justify-between shadow-xs">
                                <div className="truncate pr-1">
                                  <p className="text-[10px] font-bold text-campus-text truncate" title={deptName}>
                                    {deptName}
                                  </p>
                                  <p className="text-[9px] text-campus-muted font-medium">Strength allocation</p>
                                </div>
                                <span className="p-2 py-0.5 bg-campus-accent/10 border border-campus-accent/20 text-campus-accent rounded-lg text-xs font-black font-mono shrink-0">
                                  {count}
                                </span>
                              </div>
                            );
                          })}
                        {activeFacultyRegistryDepts.filter(deptName => (deptName || '').toLowerCase().includes((rosterSearchText || '').toLowerCase())).length === 0 && (
                          <div className="col-span-full py-6 text-center text-campus-muted font-mono text-xs">
                            No matching departments found for "{rosterSearchText}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Add Faculty Profile form - Theme matching */}
                    <div className="bg-campus-card p-6 rounded-3xl border border-campus-border space-y-5 shadow-campus-glow text-campus-text">
                      <div className="flex items-center justify-between border-b border-dashed border-campus-border pb-3">
                        <h4 className="font-bold text-sm text-campus-accent flex items-center gap-2">
                          {editingFacultyId ? <Edit3 className="w-4.5 h-4.5 text-campus-accent animate-pulse" /> : <Plus className="w-4.5 h-4.5 text-campus-accent" />}
                          {editingFacultyId ? `Modify Active Faculty Profile : ${facultyName}` : `Add Faculty Profile`}
                        </h4>
                        {editingFacultyId && (
                          <button 
                            type="button" 
                            onClick={handleCancelEditFaculty}
                            className="text-[10px] bg-campus-bg/75 border border-campus-border hover:bg-campus-bg text-campus-text px-3 py-1 rounded-lg font-bold transition cursor-pointer shadow-xs"
                          >
                            Cancel Modifications
                          </button>
                        )}
                      </div>

                      <form onSubmit={handleSaveFaculty} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Faculty ID Code</label>
                            <input 
                              type="text" 
                              required 
                              disabled={!!editingFacultyId}
                              placeholder="e.g. FAC-221" 
                              value={facultyId} 
                              onChange={(e) => setFacultyId(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-semibold text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Full Faculty Name</label>
                            <input 
                              type="text" 
                              required 
                              placeholder="e.g. Dr. Amanda Ross" 
                              value={facultyName} 
                              onChange={(e) => setFacultyName(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-semibold text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Direct Email Desk</label>
                            <input 
                              type="email" 
                              required 
                              placeholder="e.g. ross@apex.edu" 
                              value={facultyEmail} 
                              onChange={(e) => setFacultyEmail(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-mono text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1.5 flex items-center justify-between">
                              <span>Assigned Department</span>
                              <button
                                type="button"
                                onClick={() => setShowAddDeptInput(!showAddDeptInput)}
                                className="cursor-pointer text-campus-accent hover:text-campus-accent-hover font-extrabold text-[9px] flex items-center gap-1 bg-campus-card hover:bg-campus-bg border border-campus-border px-1.5 py-0.5 rounded transition-all"
                                title="Add custom Course or Specialty"
                              >
                                <Plus className="w-2.5 h-2.5" />
                                <span>Add Custom</span>
                              </button>
                            </label>
                            
                            {showAddDeptInput ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  placeholder="Type custom course (e.g. Bio-Medical)"
                                  value={newCustomDeptInput}
                                  onChange={(e) => setNewCustomDeptInput(e.target.value)}
                                  className="bg-campus-card border border-campus-border p-2.5 text-xs rounded-xl w-full outline-none font-medium text-campus-text focus:ring-1 focus:ring-campus-accent"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      if (newCustomDeptInput.trim()) {
                                        const sanitized = newCustomDeptInput.trim();
                                        if (!activeFacultyRegistryDepts.includes(sanitized)) {
                                          setActiveFacultyRegistryDepts(prev => [...prev, sanitized]);
                                        }
                                        setFacultyDept(sanitized);
                                        setNewCustomDeptInput('');
                                        setShowAddDeptInput(false);
                                      }
                                    }
                                  }}
                                />
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (newCustomDeptInput.trim()) {
                                        const sanitized = newCustomDeptInput.trim();
                                        if (!activeFacultyRegistryDepts.includes(sanitized)) {
                                          setActiveFacultyRegistryDepts(prev => [...prev, sanitized]);
                                        }
                                        setFacultyDept(sanitized);
                                        setNewCustomDeptInput('');
                                        setShowAddDeptInput(false);
                                      }
                                    }}
                                    className="bg-campus-accent hover:bg-campus-accent-hover text-white px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer"
                                    title="Add course"
                                  >
                                    OK
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setShowAddDeptInput(false);
                                      setNewCustomDeptInput('');
                                    }}
                                    className="bg-campus-bg/75 border border-campus-border text-campus-text px-3 py-1.5 rounded-lg text-[11px] font-bold hover:bg-campus-bg transition cursor-pointer"
                                  >
                                    Close
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <select 
                                value={facultyDept} 
                                onChange={(e) => setFacultyDept(e.target.value)}
                                className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-semibold text-campus-text cursor-pointer focus:ring-1 focus:ring-campus-accent outline-none"
                              >
                                {activeFacultyRegistryDepts.map(deptNameOpt => (
                                  <option key={deptNameOpt} value={deptNameOpt} className="bg-campus-card text-campus-text">{deptNameOpt}</option>
                                ))}
                              </select>
                            )}
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Academic Rank</label>
                            <input 
                              type="text" 
                              required 
                              placeholder="e.g. Associate Professor" 
                              value={facultyDesig} 
                              onChange={(e) => setFacultyDesig(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-semibold text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Telephone contact</label>
                            <input 
                              type="text" 
                              required 
                              placeholder="e.g. +1 (555) 777-6666" 
                              value={facultyContact} 
                              onChange={(e) => setFacultyContact(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-semibold text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>

                          <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border text-campus-text md:col-span-2 lg:col-span-3">
                            <label className="text-[10px] font-mono uppercase font-black text-campus-accent block mb-1">Photo/Avatar URL</label>
                            <input 
                              type="url" 
                              placeholder="Direct image link" 
                              value={facultyAvatarUrl} 
                              onChange={(e) => setFacultyAvatarUrl(e.target.value)}
                              className="bg-campus-card border border-campus-border w-full p-2.5 rounded-xl text-xs font-mono text-campus-text placeholder-campus-muted focus:ring-1 focus:ring-campus-accent outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 mt-3 pt-3 border-t border-dashed border-campus-border">
                          <span className="text-[10px] text-campus-muted italic font-medium">All database changes persist dynamically on synchronization.</span>
                          <button 
                            type="submit" 
                            className="bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2.5 px-6 rounded-xl transition cursor-pointer select-none shadow-xs"
                          >
                            {editingFacultyId ? `Modify Faculty Record` : `Commit Faculty Profile`}
                          </button>
                        </div>
                      </form>

                      {facultySaveSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-xl text-[10px] font-bold">
                          ✓ Faculty registrar updated successfully. {lastGeneratedPassword && (
                            <span className="block mt-1 font-mono text-[11px] bg-emerald-500/20 px-2 py-1 rounded w-fit select-all">
                              Generated Passcode: {lastGeneratedPassword}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Faculty list cards */}
                    <div className="space-y-3">
                      <h5 className="text-[10px] font-mono uppercase font-black tracking-normal text-slate-400">
                        Registered Academic Faculty Directory List
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {allFaculty
                          .filter(f => (f?.name || '').toLowerCase().includes((userSearchText || '').toLowerCase()) || (f?.facultyId || '').toLowerCase().includes((userSearchText || '').toLowerCase()))
                          .map(f => (
                            <div 
                              key={f.facultyId} 
                              onClick={() => setInspectorUser({ type: 'faculty', data: f })}
                              className="cursor-pointer hover:border-campus-accent bg-campus-card p-4 rounded-xl border border-campus-border text-campus-text flex items-center justify-between transition-all duration-150 shadow-xs hover:shadow-campus-glow"
                              title="Click to inspect faculty bio & lecturing research details"
                            >
                              <div className="flex items-center gap-3">
                                <img src={f.avatarUrl || "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=112&auto=format&fit=crop&q=80"} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-100 dark:border-slate-805" />
                                <div>
                                  <h5 className="font-bold text-xs text-campus-text">{f.name}</h5>
                                  <span className="text-[9px] font-mono text-campus-muted block">{f.facultyId} • {f.department} • {f.designation}</span>
                                  <span className="text-[10px] font-mono text-campus-accent font-bold block">{f.email}</span>
                                  {f.password && (
                                    <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded mt-1.5 inline-block">
                                      Passcode: {f.password}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleStartEditFaculty(f); }}
                                  className="p-2 hover:bg-campus-accent/10 text-campus-accent rounded-lg cursor-pointer transition"
                                  title="Edit this profile details"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setDeleteConfirmUser({ id: f.facultyId, type: 'faculty', name: f.name }); }}
                                  className="text-red-655 text-red-600 p-2 hover:bg-red-50 rounded-lg cursor-pointer transition"
                                  title="Delete this profile"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {userSubTab === 'leaves' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="bg-campus-bg/40 p-4 rounded-2xl border border-campus-border">
                      <h4 className="text-[10px] font-mono uppercase font-extrabold tracking-widest text-campus-accent flex items-center gap-1.5 mb-1">
                        Faculty Leave Request Approvals (HOD Portal)
                      </h4>
                      <p className="text-xs text-campus-muted">
                        Authorize or decline incoming leave applications submitted by standard academic faculty members.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allLeaves.filter(lv => lv.role === 'faculty').length === 0 ? (
                        <div className="col-span-2 text-center py-12">
                          <p className="text-stone-400 italic text-xs">No faculty leave requests found inside database.</p>
                        </div>
                      ) : (
                        allLeaves.filter(lv => lv.role === 'faculty').map((lv, idx) => (
                          <div key={idx} className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text space-y-3 flex flex-col justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-extrabold text-xs text-campus-accent uppercase tracking-wider font-mono">FACULTY: {lv.applicantName}</span>
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                                  lv.status === 'Approved' 
                                    ? 'bg-emerald-500/10 text-emerald-600 animate-pulse' 
                                    : lv.status === 'Rejected'
                                    ? 'bg-red-500/10 text-red-600 animate-pulse'
                                    : 'bg-amber-500/10 text-amber-600 animate-pulse'
                                }`}>
                                  {lv.status}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <h4 className="font-bold text-xs text-campus-text">{lv.subject}</h4>
                                <p className="text-xs text-campus-muted font-medium">{lv.reason}</p>
                                {lv.attachmentName && (
                                  <div className="flex items-center gap-1.5 text-[10px] text-campus-accent font-bold bg-campus-accent/10 px-2 py-1 rounded-lg w-max mt-1">
                                    <FileText className="w-3.5 h-3.5 text-campus-accent" />
                                    <span>Document: {lv.attachmentName}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-stone-400 font-bold font-mono">
                                <span>DURATION: {lv.startDate} to {lv.endDate}</span>
                                <span>DEPT: {lv.department}</span>
                              </div>
                            </div>

                            {lv.status === 'Pending' && (
                              <div className="flex gap-2 pt-2 border-t border-campus-border">
                                <button
                                  onClick={() => handleUpdateLeaveStatus(lv.id, 'Approved')}
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg transition cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleUpdateLeaveStatus(lv.id, 'Rejected')}
                                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg transition cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'departments' && (
            <motion.div
              key="departments"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {selectedDeptId ? (
                // --- DEPARTMENT DRILLDOWN WORKSPACE ---
                (() => {
                  const dept = allDepartments.find(d => d.id === selectedDeptId);
                  if (!dept) {
                    setSelectedDeptId(null);
                    return null;
                  }

                  // Filter students & faculty for this department
                  const deptStudents = allStudents.filter(s => 
                    (s?.department || '').toLowerCase().includes((dept?.name || '').toLowerCase()) || 
                    (dept?.name || '').toLowerCase().includes((s?.department || '').toLowerCase())
                  );
                  const deptFaculty = allFaculty.filter(f => 
                    (f?.department || '').toLowerCase().includes((dept?.name || '').toLowerCase()) || 
                    (dept?.name || '').toLowerCase().includes((f?.department || '').toLowerCase())
                  );

                  // Filter schedules for this department
                  const deptSchedules = allSchedules.filter(sc => 
                    (sc?.department || '').toLowerCase().includes((dept?.name || '').toLowerCase()) ||
                    (dept?.name || '').toLowerCase().includes((sc?.department || '').toLowerCase())
                  );

                  return (
                    <div className="space-y-6">
                      {/* Top Action Header */}
                      <div className="flex items-center justify-between">
                        <button 
                          type="button"
                          onClick={() => setSelectedDeptId(null)}
                          className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 font-bold hover:underline bg-amber-55 dark:bg-amber-950/20 hover:bg-amber-100/60 transition px-3 py-1.5 rounded-xl cursor-pointer"
                        >
                          ← Back to Departments Hub
                        </button>
                        <span className="text-[10px] font-mono text-slate-400">Department Identifier: {dept.id}</span>
                      </div>

                      {/* Header Card */}
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50/40 dark:from-slate-900 dark:to-slate-950/80 p-6 rounded-2xl border border-amber-200 dark:border-slate-800">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider font-extrabold bg-amber-200 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 py-1 px-3 rounded-full">{dept.code} DIVISION</span>
                            <h3 className="font-extrabold text-2xl text-slate-850 dark:text-slate-100 mt-2">{dept.name}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium flex items-center gap-2">
                              Lead General / Head of Department (HOD): <span className="font-bold text-amber-700 dark:text-amber-405 font-mono">{dept.headOfDept}</span>
                            </p>
                          </div>
                          <div className="flex gap-4 shrink-0 bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-amber-100 dark:border-slate-800 shadow-2xs">
                            <div className="text-center px-4 border-r border-slate-150 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 uppercase block font-medium">Students enrolled</span>
                              <span className="text-xl font-extrabold text-amber-700 dark:text-amber-400">{deptStudents.length}</span>
                            </div>
                            <div className="text-center px-4">
                              <span className="text-[10px] text-slate-405 uppercase block font-medium">Faculty Strength</span>
                              <span className="text-xl font-extrabold text-amber-700 dark:text-amber-400">{deptFaculty.length}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 1: Staff & Students Directory */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Faculty */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b dark:border-slate-850 pb-3 mb-4 flex items-center justify-between">
                            <span>Faculty Members list</span>
                            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 py-0.5 px-2 rounded-full">{deptFaculty.length} Active</span>
                          </h4>
                          {deptFaculty.length === 0 ? (
                            <p className="text-xs text-slate-450 py-6 text-center italic">No faculty records found for this branch.</p>
                          ) : (
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {deptFaculty.map(f => (
                                <div 
                                  key={f.facultyId}
                                  onClick={() => setInspectorUser({ type: 'faculty', data: f })}
                                  className="p-3 bg-slate-50/55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:border-amber-400 dark:hover:border-amber-700/80 rounded-xl flex items-center justify-between cursor-pointer transition shadow-xs"
                                  title="Inspect faculty biodata & academic review"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <img src={f.avatarUrl || "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=112&auto=format&fit=crop&q=80"} className="w-9 h-9 rounded-lg object-cover" alt="" />
                                    <div>
                                      <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100">{f.name}</h5>
                                      <span className="text-[9px] font-mono block text-slate-400">{f.facultyId} • {f.designation}</span>
                                    </div>
                                  </div>
                                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">{f.email}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Students list */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b dark:border-slate-850 pb-3 mb-4 flex items-center justify-between">
                            <span>Active Students directory</span>
                            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 py-0.5 px-2 rounded-full">{deptStudents.length} Profiles</span>
                          </h4>
                          {deptStudents.length === 0 ? (
                            <p className="text-xs text-slate-450 py-6 text-center italic font-medium">No student profiles allocated here.</p>
                          ) : (
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin font-medium">
                              {deptStudents.map(s => (
                                <div 
                                  key={s.studentId}
                                  onClick={() => setInspectorUser({ type: 'student', data: s })}
                                  className="p-3 bg-slate-50/55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:border-amber-400 dark:hover:border-amber-700/80 rounded-xl flex items-center justify-between cursor-pointer transition shadow-xs"
                                  title="Inspect student bio & performance statistics"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <img src={s.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80"} className="w-9 h-9 rounded-lg object-cover" alt="" />
                                    <div>
                                      <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100">{s.name}</h5>
                                      <span className="text-[9px] font-mono block text-slate-450">{s.studentId} • {s.semester}</span>
                                    </div>
                                  </div>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 font-bold">Atnd: {s.attendancePct}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Section 2: Division schedules / Weekly timetables */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* LEFT PANE: Academic Syllabus & Department Planner */}
                        <div className="lg:col-span-1 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 p-5 rounded-2xl shadow-xs self-start">
                          <h4 className="font-extrabold text-sm text-stone-800 dark:text-stone-250 pb-2 border-b border-stone-200/50 dark:border-stone-800/50 mb-4 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-stone-500" />
                            {editingCourseId ? 'Modify Assigned Course' : 'Schedule Custom Course'}
                          </h4>
                          
                          <form onSubmit={(e) => handleSaveCourse(dept.name, e)} className="space-y-4">
                            <div>
                              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-1">Subject / Course Name</label>
                              <input 
                                type="text"
                                required
                                placeholder="e.g. Artificial Intelligence"
                                value={courseSubject}
                                onChange={(e) => setCourseSubject(e.target.value)}
                                className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 w-full text-xs text-stone-800 dark:text-stone-100 outline-none focus:ring-1 focus:ring-stone-400"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="hidden text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-1">Assigned Semester</label>
                                <select
                                  value={courseSemester}
                                  onChange={(e) => setCourseSemester(e.target.value)}
                                  className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 w-full text-xs text-stone-800 dark:text-stone-200 outline-none focus:ring-1 focus:ring-stone-400 cursor-pointer"
                                >
                                  {['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester', '9th Semester', '10th Semester'].map(sem => (
                                    <option key={sem} value={sem}>{sem}</option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-1">Day of Lecture</label>
                                <select
                                  value={courseDay}
                                  onChange={(e) => setCourseDay(e.target.value as any)}
                                  className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 w-full text-xs text-stone-800 dark:text-stone-200 outline-none focus:ring-1 focus:ring-stone-400 cursor-pointer"
                                >
                                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
                                    <option key={day} value={day}>{day}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1 bg-stone-50/50 dark:bg-stone-900/40 p-3 rounded-xl border border-stone-200/60 dark:border-stone-800">
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-1">Lecture Time slot Selection</label>
                                <div className="grid grid-cols-2 gap-2 mb-1.5">
                                  <div>
                                    <span className="text-[8px] text-stone-400 block font-bold uppercase mb-0.5">Start</span>
                                    <select
                                      value={courseTime.split(' - ')[0] || '09:00 AM'}
                                      onChange={(e) => {
                                        const end = courseTime.split(' - ')[1] || '11:00 AM';
                                        setCourseTime(`${e.target.value} - ${end}`);
                                      }}
                                      className="bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-lg p-2 w-full text-xs font-semibold text-stone-800 dark:text-stone-100"
                                    >
                                      {['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM'].map(t => (
                                        <option key={t} value={t}>{t}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <span className="text-[8px] text-stone-400 block font-bold uppercase mb-0.5">End</span>
                                    <select
                                      value={courseTime.split(' - ')[1] || '11:00 AM'}
                                      onChange={(e) => {
                                        const start = courseTime.split(' - ')[0] || '09:00 AM';
                                        setCourseTime(`${start} - ${e.target.value}`);
                                      }}
                                      className="bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-lg p-2 w-full text-xs font-semibold text-stone-800 dark:text-stone-100"
                                    >
                                      {['08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'].map(t => (
                                        <option key={t} value={t}>{t}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                                <div>
                                  <span className="text-[8px] text-stone-400 block font-bold uppercase mb-0.5">Manual Entry / Custom</span>
                                  <input 
                                    type="text"
                                    required
                                    placeholder="e.g. 09:00 AM - 11:00 AM"
                                    value={courseTime}
                                    onChange={(e) => setCourseTime(e.target.value)}
                                    className="bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg p-2 w-full text-xs text-stone-800 dark:text-stone-100 outline-none focus:ring-1 focus:ring-stone-400 font-mono"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-1">Classroom / Lab Room</label>
                                <input 
                                  type="text"
                                  required
                                  placeholder="e.g. Lab 3 (AI Annex)"
                                  value={courseRoom}
                                  onChange={(e) => setCourseRoom(e.target.value)}
                                  className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 w-full text-xs text-stone-800 dark:text-stone-100 outline-none focus:ring-1 focus:ring-stone-400"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-1 flex items-center justify-between">
                                <span>Assigned Instructor</span>
                                <span className="text-[9px] text-stone-400 normal-case lowercase-none italic">Select or type</span>
                              </label>
                              <input 
                                type="text"
                                required
                                list="all-faculty-names"
                                placeholder="e.g. Dr. Sarah Jenkins"
                                value={courseInstructor}
                                onChange={(e) => setCourseInstructor(e.target.value)}
                                className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 w-full text-xs text-stone-800 dark:text-stone-100 outline-none focus:ring-1 focus:ring-stone-400"
                              />
                              <datalist id="all-faculty-names">
                                {allFaculty.map(f => (
                                  <option key={f.facultyId} value={f.name}>{f.name} ({f.department})</option>
                                ))}
                              </datalist>
                            </div>

                            {courseSaveError && (
                              <p className="text-[10px] text-red-500 font-bold bg-red-50 dark:bg-red-955/20 p-2.5 rounded-lg border border-red-200/50">{courseSaveError}</p>
                            )}

                            <div className="flex gap-2">
                              <button 
                                type="submit" 
                                disabled={isSavingCourse}
                                className="flex-1 bg-campus-accent hover:bg-campus-accent-hover text-white font-bold p-2.5 rounded-xl text-xs cursor-pointer transition shadow-sm disabled:opacity-50"
                              >
                                {isSavingCourse ? 'Writing Configuration...' : (editingCourseId ? 'Commit Modifications' : 'Publish Course Slot')}
                              </button>
                              
                              {editingCourseId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCourseId(null);
                                    setCourseSubject('');
                                    setCourseInstructor('');
                                    setCourseRoom('Classroom 4B');
                                    setCourseTime('09:00 AM - 11:00 AM');
                                    setCourseDay('Monday');
                                    setCourseSaveError('');
                                  }}
                                  className="px-3 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-xl text-xs font-bold hover:bg-stone-200 dark:hover:bg-stone-700 cursor-pointer transition"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </form>
                        </div>

                        {/* RIGHT PANE: Timetable Grid Visualizer */}
                        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 p-5 rounded-2xl shadow-sm space-y-4 relative overflow-hidden group/timetable">
                          
                          {/* Tech grid blueprint heartbeat underlay */}
                          <div 
                            className="absolute inset-0 pointer-events-none select-none z-0 animate-radar-grid"
                            style={{
                              backgroundImage: `
                                linear-gradient(to right, currentColor 1px, transparent 1px),
                                linear-gradient(to bottom, currentColor 1px, transparent 1px)
                              `,
                              color: 'oklch(0.62 0.05 140 / 0.15)' // Subtle minimalist tech teal blueprint
                            }}
                          />
                          
                          {/* Moving Scanning Tracer Laser Beam */}
                          <div className="absolute inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-stone-400/30 dark:via-stone-200/40 to-transparent pointer-events-none select-none z-10 animate-tech-scan shadow-[0_0_10px_rgba(115,115,115,0.3)]" />

                          <div className="relative z-10 pb-3 border-b border-stone-100 dark:border-stone-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <h4 className="font-extrabold text-sm text-stone-800 dark:text-stone-200">Institutional Weekly Timetables</h4>
                                <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.2 rounded font-bold uppercase tracking-widest animate-pulse">Telemetry Live</span>
                              </div>
                              <p className="text-[11px] text-stone-500">Synchronized curriculum lectures schedule for {dept.name}</p>
                            </div>
                            
                            {/* Semester Assignment Filter */}
                            <div className="flex items-center gap-1.5 self-start">
                              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase">FILTER SEMESTER:</span>
                              <select
                                value={selectedSemFilter}
                                onChange={(e) => setSelectedSemFilter(e.target.value)}
                                className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 px-2.5 py-1.5 text-xs font-bold rounded-lg text-stone-700 dark:text-stone-200 outline-none focus:ring-1 focus:ring-stone-400 cursor-pointer"
                              >
                                <option value="All Semesters">All Semesters</option>
                                {['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester', '9th Semester', '10th Semester'].map(sem => (
                                  <option key={sem} value={sem}>{sem}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {(() => {
                            const filteredSchedules = selectedSemFilter === 'All Semesters' 
                              ? deptSchedules 
                              : deptSchedules.filter(sc => (sc?.semester || '').toLowerCase() === (selectedSemFilter || '').toLowerCase());

                            if (filteredSchedules.length === 0) {
                              return (
                                <div className="p-10 text-center bg-stone-50/50 dark:bg-stone-950/40 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 flex flex-col items-center justify-center">
                                  <Calendar className="w-8 h-8 text-stone-400 mb-2" />
                                  <p className="text-xs text-stone-550 dark:text-stone-400 font-bold">No course/syllabus slots allocated here.</p>
                                  <p className="text-[10px] text-stone-400 mt-1">Use the planner on the left side to register the first course lecture for {selectedSemFilter}.</p>
                                </div>
                              );
                            }

                            return (
                              <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                                  const dayClasses = filteredSchedules.filter(cls => (cls?.day || '').toLowerCase() === (day || '').toLowerCase());
                                  return (
                                    <div key={day} className="bg-stone-50/75 dark:bg-stone-950/40 p-3 rounded-xl border border-stone-200/40 dark:border-stone-850/80 space-y-3">
                                      <h5 className="font-extrabold text-[10px] text-stone-600 dark:text-stone-400 pb-1.5 border-b border-stone-200 dark:border-stone-800 uppercase tracking-wider font-mono">{day}</h5>
                                      {dayClasses.length === 0 ? (
                                        <p className="text-[10px] text-stone-400 italic py-2">No lectures</p>
                                      ) : (
                                        <div className="space-y-2.5">
                                          {dayClasses.map((cls, idx) => (
                                            <div key={cls.id || idx} className="group relative bg-white dark:bg-stone-950 p-2.5 rounded-lg border border-stone-200 dark:border-stone-800/80 shadow-2xs space-y-1.5 text-left font-sans transition-all hover:ring-1 hover:ring-stone-300 dark:hover:ring-stone-700">
                                              
                                              {/* Hover Quick actions overlay */}
                                              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition bg-white/90 dark:bg-stone-950/90 pl-1 py-0.5 rounded-bl">
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingCourseId(cls.id);
                                                    setCourseSubject(cls.subject);
                                                    setCourseSemester(cls.semester || '6th Semester');
                                                    setCourseDay(cls.day || 'Monday');
                                                    setCourseTime(cls.time || '09:00 AM - 11:00 AM');
                                                    setCourseRoom(cls.classroom || cls.room || '');
                                                    setCourseInstructor(cls.instructor || cls.professorName || '');
                                                  }}
                                                  className="p-1 rounded bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition cursor-pointer"
                                                  title="Edit course details"
                                                >
                                                  <Edit3 className="w-2.5 h-2.5" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => handleDeleteCourse(cls.id)}
                                                  className="p-1 rounded bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 transition cursor-pointer"
                                                  title="Decommission course"
                                                >
                                                  <Trash2 className="w-2.5 h-2.5" />
                                                </button>
                                              </div>

                                              <div className="space-y-0.5 pr-4">
                                                <span className="text-[9px] font-bold text-stone-500 dark:text-amber-500 font-mono block">{cls.time}</span>
                                                <span className="text-[8px] bg-stone-100 dark:bg-stone-850 text-stone-500 border border-stone-200/50 dark:border-stone-800 px-1 py-0.2 rounded font-mono inline-block">{cls.classroom || cls.room}</span>
                                              </div>
                                              
                                              <h6 className="font-extrabold text-[11px] text-stone-800 dark:text-stone-100 leading-tight line-clamp-2">{cls.subject}</h6>
                                              
                                              <div className="text-[9px] text-stone-450 dark:text-stone-400 space-y-0.5 pt-0.5 border-t border-stone-100 dark:border-stone-850">
                                                <span className="block truncate font-medium">Lec: {cls.instructor || cls.professorName}</span>
                                                <span className="block text-[8px] uppercase tracking-wider text-stone-400 dark:text-stone-500 font-mono">{cls.semester}</span>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                // --- ORIGINAL DEPARTMENTS VIEW PANEL ---
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                  <div className="pb-5 border-b border-slate-100 dark:border-slate-850 mb-5">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Establish Campus Division</h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Configure institution branches, HOD heads, and capacity records. Click a division to explore students, staff, and schedules.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Save form */}
                    <div className="md:col-span-1 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-850 space-y-4 self-start shadow-xs">
                      <h4 className="font-bold text-xs text-amber-800 dark:text-amber-300 pb-2 border-b border-dashed border-slate-100 dark:border-slate-800">New Department Code</h4>
                      <form onSubmit={handleSaveDepartment} className="space-y-3">
                        <div>
                          <label className="text-[10px] font-bold block mb-1">Branch Name</label>
                          <input 
                            type="text" required placeholder="e.g. Mechanical Engineering" value={deptName} onChange={(e) => setDeptName(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-250 rounded-xl p-2 w-full text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold block mb-1">Code Tag</label>
                          <input 
                            type="text" required placeholder="e.g. MECH" value={deptCode} onChange={(e) => setDeptCode(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-250 rounded-xl p-2 w-full text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold block mb-1">Division Head (HOD)</label>
                          <input 
                            type="text" required placeholder="e.g. Dr. Robert Vance" value={deptHOD} onChange={(e) => setDeptHOD(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-250 rounded-xl p-2 w-full text-xs"
                          />
                        </div>
                        <button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white font-bold w-full p-2.5 rounded-xl text-xs mt-1 cursor-pointer transition shadow-sm">
                          Deploy Branch Division
                        </button>
                      </form>
                      {deptSaveSuccess && (
                        <div className="text-[10px] bg-amber-50 dark:bg-amber-955/25 text-amber-800 dark:text-amber-300 p-2.5 rounded-lg font-bold border border-amber-100">✓ Saved division config.</div>
                      )}
                    </div>

                    {/* List cards */}
                    <div className="md:col-span-2 space-y-4">
                      {allDepartments.map(d => (
                        <div 
                          key={d.id} 
                          onClick={() => setSelectedDeptId(d.id)}
                          className="cursor-pointer hover:border-amber-400 dark:hover:border-amber-705 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-205 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs hover:shadow-md transition-all duration-150"
                          title="Click to explore students, staff, and schedules"
                        >
                          <div>
                            <span className="text-[9px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 py-0.5 px-2 rounded-md font-mono">{d.code}</span>
                            <h4 className="font-bold text-xs text-slate-850 dark:text-slate-100 mt-1.5 flex items-center gap-1.5 hover:text-amber-600 transition">
                              {d.name} <span className="text-[9px] text-amber-600 dark:text-amber-450 uppercase font-black tracking-widest bg-amber-50 dark:bg-amber-900/10 px-1 py-0.5 rounded">EXPLORE HUB →</span>
                            </h4>
                            <span className="text-[10px] text-slate-450 mt-1 block font-medium">Head of Department: <span className="text-amber-750 font-bold">{d.headOfDept}</span></span>
                          </div>
                          <div className="flex items-center gap-4 font-mono shrink-0">
                            <div className="text-center">
                              <span className="text-[9px] text-slate-400 block uppercase font-bold">Students</span>
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">
                                {allStudents.filter(s => (s?.department || '').toLowerCase().includes((d?.name || '').toLowerCase()) || (d?.name || '').toLowerCase().includes((s?.department || '').toLowerCase())).length || d.studentCount || 120}
                              </span>
                            </div>
                            <div className="text-center">
                              <span className="text-[9px] text-slate-400 block uppercase font-bold">Faculty</span>
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">
                                {allFaculty.filter(f => (f?.department || '').toLowerCase().includes((d?.name || '').toLowerCase()) || (d?.name || '').toLowerCase().includes((f?.department || '').toLowerCase())).length || d.facultyCount || 8}
                              </span>
                            </div>
                            <button
                              id={`delete-dept-btn-${d.id}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirmDept({ id: d.id, name: d.name });
                              }}
                              className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition cursor-pointer"
                              title="Delete Division"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'complaints' && (
            <motion.div
              key="complaints"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="pb-5 border-b border-slate-105 dark:border-slate-850 mb-4">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Facility Logistics Support Tickets</h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">Evaluate complaints submitted by students and provide direct action resolution notes</p>
                </div>

                <div className="p-4 space-y-5">
                  {allComplaints.map(c => (
                    <div 
                      key={c.id} 
                      className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-850 space-y-3.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
                        <div>
                          <span className="text-[9px] uppercase font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-705 border border-amber-200 px-2 py-0.5 rounded-md mr-2">{c.department}</span>
                          <h5 className="font-semibold text-xs text-slate-800 dark:text-slate-200 inline-block mt-1">{c.title}</h5>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400">{c.date}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            c.status === 'Resolved' ? 'bg-emerald-120 text-emerald-800' : 'bg-amber-120 text-amber-800'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 block">Reported by: {c.studentName} ({c.studentId})</span>
                        <p className="text-[11px] text-slate-650 dark:text-slate-400 leading-relaxed font-semibold">{c.description}</p>
                      </div>

                      {c.resolution ? (
                        <div className="bg-emerald-50 dark:bg-emerald-950/15 border-l-3 border-emerald-500 p-3 rounded-r-xl">
                          <span className="text-[9px] font-bold text-emerald-800 block">Active Resolution Reply</span>
                          <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">{c.resolution}</p>
                        </div>
                      ) : (
                        <div className="pt-2">
                          {currentTicketId === c.id ? (
                            <form onSubmit={handleResolveComplaint} className="space-y-3 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 border-dashed dark:border-slate-800">
                              <textarea
                                required
                                rows={2}
                                placeholder="Write administrative action notes (e.g. AC filter cleaned by estate team on Sunday)..."
                                value={resolutionNote}
                                onChange={(e) => setResolutionNote(e.target.value)}
                                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl p-2.5 w-full text-xs focus:ring-1 focus:ring-emerald-500 placeholder-slate-400 outline-none"
                              />
                              <div className="flex gap-2 justify-end">
                                <button 
                                  type="button" 
                                  onClick={() => setCurrentTicketId(null)}
                                  className="text-[10px] uppercase font-bold text-slate-405 px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button 
                                  type="submit" 
                                  disabled={resolvingTicket}
                                  className="text-[10px] uppercase font-bold text-white px-3.5 py-1 bg-emerald-600 hover:bg-emerald-750/90 rounded-lg flex items-center gap-1 cursor-pointer"
                                >
                                  {resolvingTicket ? "Resolving..." : "Submit Dispatch"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              onClick={() => {
                                setCurrentTicketId(c.id);
                                setResolutionNote('');
                              }}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer"
                            >
                              Resolve Ticket & Notify Student
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {allComplaints.length === 0 && (
                    <div className="p-12 text-center text-slate-400">
                      No facility tickets unresolved inside catalog.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-850 mb-6">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Executive Campus Analytics</h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Core roll counts, attendance averages, and ticketing rate calculations</p>
                  </div>
                  <button
                    onClick={handleExportCensusCSV}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 px-4 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap active:scale-95 transition"
                  >
                    <ArrowDownToLine className="w-4 h-4" /> Export Campus Census CSV
                  </button>
                </div>

                {/* Stat cards grids */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Registered Students</span>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{allStudents.length} rolls</h3>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Active Faculty Staff</span>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{allFaculty.length} desk</h3>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Notes Files Published</span>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{allMaterials.length} materials</h3>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Lecture attendance marks</span>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{allAttendance.length} logs</h3>
                  </div>
                </div>

                {/* Recharts widgets columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-850">
                    <h4 className="font-bold text-xs text-slate-400 block mb-4 uppercase tracking-wider px-1">Dept Enrollments & Avg Attendance %</h4>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={deptSummaryData}
                          margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="department" stroke="#94A3B8" fontSize={11} />
                          <YAxis stroke="#94A3B8" fontSize={11} />
                          <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          <Bar dataKey="Enrollments" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Avg Attendance %" fill="#10B981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-850 flex flex-col justify-between">
                    <h4 className="font-bold text-xs text-slate-400 block mb-2 uppercase tracking-wider px-1">Logistics Support Tickets Resolution</h4>
                    <div className="h-48 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPie>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`${value} tickets`]} />
                        </RechartsPie>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex justify-center gap-6 pb-2 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span className="h-3 w-3 rounded-full bg-amber-500" />
                        <span className="text-slate-600 dark:text-slate-300">Pending Esc: {pendingCount}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span className="h-3 w-3 rounded-full bg-emerald-500" />
                        <span className="text-slate-600 dark:text-slate-300">Resolved: {resolvedCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PROFILE INSPECTOR CARD MODAL */}
        <AnimatePresence>
          {inspectorUser && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto"
              onClick={() => setInspectorUser(null)}
            >
              <motion.div 
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-4xl rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 text-left relative max-h-[85vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button */}
                <button 
                  type="button"
                  onClick={() => setInspectorUser(null)}
                  className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-500 rounded-full cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>

                {inspectorUser.type === 'student' ? (
                  // STUDENT VIEW
                  (() => {
                    const s = inspectorUser.data;
                    // Filter schedules for the student's department
                    const studentSchedules = allSchedules.filter(sc => 
                      (sc?.department || '').toLowerCase().includes((s?.department || '').toLowerCase()) ||
                      (s?.department || '').toLowerCase().includes((sc?.department || '').toLowerCase())
                    );

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left: Biodata & Academic Performance */}
                        <div className="space-y-5">
                          <div className="flex items-start gap-4 pb-4 border-b border-dashed border-slate-150 dark:border-slate-800">
                            <img 
                              src={s.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80"} 
                              alt={s.name} 
                              className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-300 shadow-sm" 
                            />
                            <div>
                              <span className="text-[9px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 py-0.5 px-2 rounded-md font-mono">{s.studentId}</span>
                              <h3 className="font-extrabold text-lg text-slate-850 dark:text-slate-150 mt-1">{s.name}</h3>
                              <p className="text-xs text-slate-405 font-semibold">{s.department} • {s.semester}</p>
                              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-450 mt-1 block">{s.email}</span>
                              {s.password && (
                                <span className="text-[10px] font-mono font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 py-0.5 px-2 rounded-md mt-1.5 inline-block">
                                  Default Passcode: {s.password}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Biodata Fields */}
                          <div className="space-y-3 font-medium">
                            <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Biodata & Directory Profile</h4>
                            
                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-855">
                                <span className="text-[9px] text-slate-400 block font-semibold mb-0.5">Date of Birth</span>
                                <span className="font-bold text-slate-750 dark:text-slate-205">{s.biodata?.dob || "October 14, 2004"}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-855">
                                <span className="text-[9px] text-slate-400 block font-semibold mb-0.5">Parent / Emergency Contact</span>
                                <span className="font-bold text-slate-750 dark:text-slate-205">{s.biodata?.parentName || "Mr. Joseph Vance"}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-855">
                                <span className="text-[9px] text-slate-400 block font-semibold mb-0.5">Office Desk Tel</span>
                                <span className="font-bold text-slate-755 dark:text-slate-200 font-mono">{s.contact || "+1 (555) 304-4920"}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-855">
                                <span className="text-[9px] text-slate-400 block font-semibold mb-0.5">Home Address</span>
                                <span className="font-bold text-slate-755 dark:text-slate-200 line-clamp-1">{s.biodata?.address || "720 University Ave, Palo Alto, CA"}</span>
                              </div>
                            </div>
                          </div>

                          {/* Academic Statistics & Subject Grades */}
                          <div className="space-y-3">
                            <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Academic Performance Summary</h4>
                            <div className="grid grid-cols-3 gap-3 text-center">
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block mb-0.5 font-medium">Cumulative GPA</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{s.academic?.gpa || "3.84"}</span>
                              </div>
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block mb-0.5 font-medium">Attendance Rate</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{s.attendancePct}%</span>
                              </div>
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block mb-0.5 font-medium">Assignments Sub</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{s.academic?.projectCount || "12 / 12"}</span>
                              </div>
                            </div>

                            {/* Grades Table */}
                            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl p-3 font-medium">
                              <span className="text-[10px] font-bold text-slate-450 uppercase block mb-2 border-b pb-1 dark:border-slate-850">Semester Subject Grades Ledger</span>
                              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
                                <div className="flex items-center justify-between py-0.5">
                                  <span className="text-slate-500">Mathematics</span>
                                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{s.academic?.gradeMath || "A"}</span>
                                </div>
                                <div className="flex items-center justify-between py-0.5">
                                  <span className="text-slate-500">Physics & Electromagnetism</span>
                                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{s.academic?.gradePhysics || "A-"}</span>
                                </div>
                                <div className="flex items-center justify-between py-0.5">
                                  <span className="text-slate-500">Object Oriented design</span>
                                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{s.academic?.gradeOOP || "A"}</span>
                                </div>
                                <div className="flex items-center justify-between py-0.5">
                                  <span className="text-slate-500">Operating Systems</span>
                                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{s.academic?.gradeSystems || "B+"}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right: Personal Lecture timetable */}
                        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 flex flex-col h-full justify-between">
                          <div>
                            <div className="pb-3 border-b dark:border-slate-850 mb-4 flex items-center justify-between">
                              <div>
                                <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-550 uppercase tracking-wider font-mono">Weekly Timetable Classes</h4>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Assigned to: {s.department}</p>
                              </div>
                              <span className="text-[9px] bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-mono font-bold px-2 py-0.5 rounded">Core Schedule</span>
                            </div>

                            {studentSchedules.length === 0 ? (
                              <p className="text-xs text-slate-400 italic text-center py-12">No classes assigned for this student's department.</p>
                            ) : (
                              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                                  const classes = studentSchedules.filter(sc => (sc?.day || '').toLowerCase() === (day || '').toLowerCase());
                                  if (classes.length === 0) return null;
                                  return (
                                    <div key={day} className="space-y-1.5 font-medium">
                                      <h5 className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-405 tracking-wider flex items-center gap-1 font-mono">
                                        <Calendar className="w-3 h-3" /> {day}
                                      </h5>
                                      <div className="grid grid-cols-1 gap-2 pl-3 border-l border-amber-200/50 dark:border-slate-800">
                                        {classes.map((cls, idx) => (
                                          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-805 p-2 rounded-lg text-xs flex justify-between items-center shadow-2xs">
                                            <div>
                                              <h6 className="font-extrabold text-[11px] text-slate-850 dark:text-slate-100">{cls.subject}</h6>
                                              <span className="text-[9px] text-slate-405 block">Lecturer: {cls.instructor}</span>
                                            </div>
                                            <div className="text-right font-mono text-[9px] shrink-0">
                                              <span className="text-amber-600 block font-bold">{cls.time}</span>
                                              <span className="text-slate-400 font-medium">{cls.classroom}</span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          <p className="text-[9px] text-slate-400 font-mono text-center pt-4 italic border-t dark:border-slate-850 mt-4">Smart Campus Registrar Core - Managed Securely</p>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  // FACULTY / STAFF VIEW
                  (() => {
                    const f = inspectorUser.data;
                    // Filter schedules for classes taught by this faculty member
                    const facultySchedules = allSchedules.filter(sc => 
                      (sc?.instructor || '').toLowerCase().includes((f?.name || '').toLowerCase()) ||
                      (f?.name || '').toLowerCase().includes((sc?.instructor || '').toLowerCase())
                    );

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left: Faculty Biodata, reviews & specializations */}
                        <div className="space-y-5">
                          <div className="flex items-start gap-4 pb-4 border-b border-dashed border-slate-150 dark:border-slate-805 animate-fade-in">
                            <img 
                              src={f.avatarUrl || "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=112&auto=format&fit=crop&q=80"} 
                              alt={f.name} 
                              className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-300 shadow-sm" 
                            />
                            <div>
                              <span className="text-[9px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 py-0.5 px-2 rounded-md font-mono">{f.facultyId}</span>
                              <h3 className="font-extrabold text-lg text-slate-850 dark:text-slate-150 mt-1">{f.name}</h3>
                              <p className="text-xs text-slate-405 font-semibold">{f.designation} • {f.department}</p>
                              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-450 mt-1 block">{f.email}</span>
                              {f.password && (
                                <span className="text-[10px] font-mono font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 py-0.5 px-2 rounded-md mt-1.5 inline-block">
                                  Default Passcode: {f.password}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Biodata fields */}
                          <div className="space-y-3 font-medium">
                            <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Lecturer Biography</h4>
                            <p className="text-xs text-slate-550 dark:text-slate-350 italic">
                              "{f.biodata?.bio || `${f.name} is an esteemed senior researcher, guiding honors modules inside the ${f.department} division. Acts as academic adviser and leads multiple laboratory experiments.`}"
                            </p>

                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
                                <span className="text-[9px] text-slate-400 block mb-0.5">Lecturer Degree Credentials</span>
                                <span className="font-extrabold text-slate-755 dark:text-slate-205">{f.biodata?.degree || "Ph.D. in Computer Engineering, Stanford"}</span>
                              </div>
                              <div className="bg-slate-20 dark:bg-slate-955 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850 font-semibold bg-slate-50">
                                <span className="text-[9px] text-slate-400 block font-normal mb-0.5">Weekly Office Hours</span>
                                <span className="font-extrabold text-slate-755 dark:text-slate-205">{f.biodata?.officeHours || "Mon/Wed 2:00 PM - 4:00 PM"}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
                                <span className="text-[9px] text-slate-400 block mb-0.5">Contact Office Tel</span>
                                <span className="font-extrabold text-slate-755 dark:text-slate-205 font-mono">{f.contact || "+1 (555) 755-6120"}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
                                <span className="text-[9px] text-slate-400 block mb-0.5">Subject Specialization</span>
                                <span className="font-extrabold text-slate-755 dark:text-slate-205 line-clamp-1">{f.biodata?.specialization || "Distributed Compilers & Micro-arrays"}</span>
                              </div>
                            </div>
                          </div>

                          {/* Reviews & Metrics */}
                          <div className="space-y-3 font-semibold">
                            <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Student Reviews & Scholar Indices</h4>
                            <div className="grid grid-cols-3 gap-3 text-center">
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block font-normal mb-0.5">Student Rating</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{f.academic?.studentRating || "4.92 / 5.0"}</span>
                              </div>
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block font-normal mb-0.5">Research Papers</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{f.academic?.publicationsCount || "18 papers"}</span>
                              </div>
                              <div className="bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-slate-800">
                                <span className="text-[9px] text-slate-550 uppercase block font-normal mb-0.5 font-mono">H-Index</span>
                                <span className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">{f.academic?.hindex || "14"}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right: Lectures Classes Taught Schedule */}
                        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 flex flex-col h-full justify-between">
                          <div>
                            <div className="pb-3 border-b dark:border-slate-805 mb-4 flex items-center justify-between">
                              <div>
                                <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-555 uppercase tracking-wider font-mono">Assigned Teaching Timetable</h4>
                                <p className="text-[10px] text-slate-405 font-mono mt-0.5">Faculty Lead and Classrooms</p>
                              </div>
                              <span className="text-[9px] bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-mono font-bold px-2 py-0.5 rounded">Core Lectures</span>
                            </div>

                            {facultySchedules.length === 0 ? (
                              <div className="text-center py-12 text-slate-450 italic font-medium">
                                <Calendar className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                                <p className="text-xs">No teaching assignments recorded in timetables.</p>
                              </div>
                            ) : (
                              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                                  const classes = facultySchedules.filter(sc => (sc?.day || '').toLowerCase() === (day || '').toLowerCase());
                                  if (classes.length === 0) return null;
                                  return (
                                    <div key={day} className="space-y-1.5 font-medium">
                                      <h5 className="text-[10px] font-black uppercase text-amber-805 dark:text-amber-400 tracking-wider flex items-center gap-1 font-mono">
                                        <Calendar className="w-3 h-3" /> {day}
                                      </h5>
                                      <div className="grid grid-cols-1 gap-2 pl-3 border-l border-amber-200/50 dark:border-slate-800">
                                        {classes.map((cls, idx) => (
                                          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-805 p-2.5 rounded-lg text-xs flex justify-between items-center shadow-2xs">
                                            <div>
                                              <h6 className="font-extrabold text-[11px] text-slate-850 dark:text-slate-100">{cls.subject}</h6>
                                              <span className="text-[9px] text-slate-450 block">Dept Course: {cls.department}</span>
                                            </div>
                                            <div className="text-right font-mono text-[9px] shrink-0">
                                              <span className="text-amber-600 block font-bold">{cls.time}</span>
                                              <span className="text-slate-400 font-medium">{cls.classroom}</span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          <p className="text-[9px] text-slate-400 font-mono text-center pt-4 italic border-t dark:border-slate-850 mt-4">Smart Campus Registrar Core - Managed Securely</p>
                        </div>
                      </div>
                    );
                  })()
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {deleteConfirmUser && (
          <div className="fixed inset-0 bg-stone-900/40 dark:bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 max-w-sm w-full p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 animate-pulse" />
                Confirm Profile Deletion
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-350 leading-relaxed font-semibold">
                Are you certain you wish to permanently delete the {deleteConfirmUser.type} profile for <span className="font-extrabold text-stone-900 dark:text-stone-50">{deleteConfirmUser.name}</span> ({deleteConfirmUser.id})? This action cannot be revoked.
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => setDeleteConfirmUser(null)}
                  className="px-4 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-300 rounded-xl text-[11px] font-bold transition cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await handleDeleteUser(deleteConfirmUser.id, deleteConfirmUser.type);
                    setDeleteConfirmUser(null);
                  }}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[11px] font-bold shadow-md transition cursor-pointer select-none"
                >
                  Yes, Delete Permanently
                </button>
              </div>
            </div>
          </div>
        )}
        {deleteConfirmDept && (
          <div className="fixed inset-0 bg-stone-900/40 dark:bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 max-w-sm w-full p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 animate-pulse" />
                Confirm Division Deletion
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-350 leading-relaxed font-semibold">
                Are you certain you wish to permanently delete the campus branch division <span className="font-extrabold text-stone-900 dark:text-stone-50">{deleteConfirmDept.name}</span>? This will remove the branch configuration records.
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => setDeleteConfirmDept(null)}
                  className="px-4 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-300 rounded-xl text-[11px] font-bold transition cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-dept-btn"
                  onClick={async () => {
                    await handleDeleteDepartment(deleteConfirmDept.id);
                    setDeleteConfirmDept(null);
                  }}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[11px] font-bold shadow-md transition cursor-pointer select-none"
                >
                  Yes, Delete Permanently
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
