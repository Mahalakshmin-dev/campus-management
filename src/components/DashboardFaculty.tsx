import React, { useState, useEffect } from 'react';
import { 
  Check, CheckSquare, Users, BookOpen, Upload, Calendar, 
  Sparkles, RefreshCw, AlertCircle, FileText, Smartphone, QrCode, Mail,
  Plus, Edit3, Search, Clock, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Faculty, Student, CourseMaterial, AttendanceRecord, LeaveRequest, ScheduleEntry } from '../types';

interface DashboardFacultyProps {
  currentFaculty: Faculty;
  allStudents: Student[];
  allMaterials: CourseMaterial[];
  allAttendance: AttendanceRecord[];
  allLeaves?: LeaveRequest[];
  allSchedules?: ScheduleEntry[];
  onRefreshData: () => void;
}

export default function DashboardFaculty({
  currentFaculty,
  allStudents,
  allMaterials,
  allAttendance,
  allLeaves = [],
  allSchedules = [],
  onRefreshData
}: DashboardFacultyProps) {
  const [activeTab, setActiveTab] = useState<'attendance' | 'students' | 'materials' | 'statistics' | 'leaves' | 'timetable' | 'settings'>('attendance');

  // Dynamic timetable initial day filter
  const getInitialDay = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[new Date().getDay()];
    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(currentDay)) {
      return currentDay;
    }
    return 'All';
  };
  const [selectedTimetableDay, setSelectedTimetableDay] = useState<string>(getInitialDay());

  // Student form states
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentDept, setStudentDept] = useState('Computer Science');
  const [studentSem, setStudentSem] = useState('1st Semester');
  const [studentContact, setStudentContact] = useState('');
  const [studentAvatarUrl, setStudentAvatarUrl] = useState('');
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentSaveSuccess, setStudentSaveSuccess] = useState(false);
  const [studentSearchText, setStudentSearchText] = useState('');
  const [metricsSearchText, setMetricsSearchText] = useState('');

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
        setStudentSaveSuccess(true);
        // Reset inputs
        setStudentId('');
        setStudentName('');
        setStudentEmail('');
        setStudentContact('');
        setStudentAvatarUrl('');
        setEditingStudentId(null);
        setTimeout(() => setStudentSaveSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartEditStudent = (s: Student) => {
    setEditingStudentId(s.studentId);
    setStudentId(s.studentId);
    setStudentName(s.name);
    setStudentEmail(s.email);
    setStudentDept(s.department);
    setStudentSem(s.semester || '1st Semester');
    setStudentContact(s.contact || '');
    setStudentAvatarUrl(s.avatarUrl || '');
  };

  const handleCancelEditStudent = () => {
    setEditingStudentId(null);
    setStudentId('');
    setStudentName('');
    setStudentEmail('');
    setStudentContact('');
    setStudentAvatarUrl('');
  };

  // Attendance states
  const [selectedSubject, setSelectedSubject] = useState('Artificial Intelligence');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentsStatus, setStudentsStatus] = useState<{[studentId: string]: 'Present' | 'Absent'}>({});
  const [attendanceSuccess, setAttendanceSuccess] = useState(false);
  const [isSubmittingAttendance, setIsSubmittingAttendance] = useState(false);

  // Upload states
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('Artificial Intelligence');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadSize, setUploadSize] = useState('2.4 MB');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAllMaterialsInLog, setShowAllMaterialsInLog] = useState(false);

  // Settings states
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [profName, setProfName] = useState(currentFaculty.name);
  const [profContact, setProfContact] = useState(currentFaculty.contact);
  const [profDept, setProfDept] = useState(currentFaculty.department);
  const [profDesig, setProfDesig] = useState(currentFaculty.designation);
  const [profAvatarUrl, setProfAvatarUrl] = useState(currentFaculty.avatarUrl || '');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Email dispatcher states
  const [emailTarget, setEmailTarget] = useState('All');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailTopic, setEmailTopic] = useState('Academics');
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Leave states
  const [leaveSubject, setLeaveSubject] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveAttachmentName, setLeaveAttachmentName] = useState('');
  const [leaveSuccess, setLeaveSuccess] = useState(false);
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  // Timetable state variables
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [scheduleSubject, setScheduleSubject] = useState('');
  const [scheduleRoom, setScheduleRoom] = useState('');
  const [scheduleDay, setScheduleDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [scheduleTime, setScheduleTime] = useState('09:00 AM - 11:00 AM');
  const [scheduleDept, setScheduleDept] = useState(currentFaculty.department || 'Computer Science');
  const [scheduleSem, setScheduleSem] = useState('1st Semester');
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  // Email dispatcher function
  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingEmail(true);
    try {
      const recipients = emailTarget === 'All' 
        ? allStudents.map(s => s.email) 
        : [emailTarget];

      for (const email of recipients) {
        await fetch('/api/campus/mails/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recipientEmail: email,
            subject: emailSubject,
            body: emailBody,
            topic: emailTopic
          })
        });
      }

      setEmailSubject('');
      setEmailBody('');
      setEmailSuccess(true);
      setTimeout(() => setEmailSuccess(false), 4000);
      onRefreshData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Leave submit function
  const handleSendLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingLeave(true);
    try {
      const res = await fetch('/api/campus/leaves/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId: currentFaculty.facultyId,
          applicantName: currentFaculty.name,
          role: 'faculty',
          subject: leaveSubject,
          reason: leaveReason,
          startDate: leaveStart || new Date().toISOString().split('T')[0],
          endDate: leaveEnd || new Date(Date.now() + 86400000).toISOString().split('T')[0],
          department: currentFaculty.department,
          attachmentName: leaveAttachmentName || null
        })
      });
      if (res.ok) {
        setLeaveSubject('');
        setLeaveReason('');
        setLeaveStart('');
        setLeaveEnd('');
        setLeaveAttachmentName('');
        setLeaveSuccess(true);
        setTimeout(() => setLeaveSuccess(false), 4000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingLeave(false);
    }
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

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSchedule(true);
    try {
      const res = await fetch('/api/campus/schedules/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingScheduleId || undefined,
          department: scheduleDept,
          semester: scheduleSem,
          day: scheduleDay,
          time: scheduleTime,
          subject: scheduleSubject,
          room: scheduleRoom,
          professorName: currentFaculty.name
        })
      });
      if (res.ok) {
        setEditingScheduleId(null);
        setScheduleSubject('');
        setScheduleRoom('');
        setScheduleTime('09:00 AM - 11:00 AM');
        setScheduleSuccess(true);
        setTimeout(() => setScheduleSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this timetable slot?")) return;
    try {
      const res = await fetch('/api/campus/schedules/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: scheduleId })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Excel and PDF State and Export handlers
  const [isPdfPrintableOpen, setIsPdfPrintableOpen] = useState(false);

  const downloadExcelAttendance = () => {
    const rows = [
      ["Student Roll ID", "Student Name", "Department", "Subject", "Date", "Status"]
    ];
    
    allStudents.forEach(s => {
      const status = studentsStatus[s.studentId] || "Present";
      rows.push([s.studentId, s.name, s.department, selectedSubject, attendanceDate, status]);
    });
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_${selectedSubject.replace(/\s+/g, '_')}_${attendanceDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sync state variables if currentFaculty changes
  useEffect(() => {
    setProfName(currentFaculty.name);
    setProfContact(currentFaculty.contact);
    setProfDept(currentFaculty.department);
    setProfDesig(currentFaculty.designation);
    setProfAvatarUrl(currentFaculty.avatarUrl || '');
  }, [currentFaculty]);

  // Rotate QR states
  const [qrToken, setQrToken] = useState('AI-101-SEC-A-563b');
  const [isRefreshingToken, setIsRefreshingToken] = useState(false);

  // Initialize student status list
  useEffect(() => {
    const initialStatus: {[id: string]: 'Present' | 'Absent'} = {};
    allStudents.forEach(stu => {
      initialStatus[stu.studentId] = 'Present'; // default present
    });
    setStudentsStatus(initialStatus);
  }, [allStudents]);

  const toggleStudentStatus = (studentId: string) => {
    setStudentsStatus(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  const handleMarkAllPresent = () => {
    const updated: {[id: string]: 'Present' | 'Absent'} = {};
    allStudents.forEach(stu => {
      updated[stu.studentId] = 'Present';
    });
    setStudentsStatus(updated);
  };

  const handleSubmitAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingAttendance(true);
    setAttendanceSuccess(false);

    const matchRecords = allStudents.map(stu => ({
      studentId: stu.studentId,
      studentName: stu.name,
      status: studentsStatus[stu.studentId] || 'Present'
    }));

    try {
      const res = await fetch('/api/campus/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: attendanceDate,
          subject: selectedSubject,
          facultyName: currentFaculty.name,
          records: matchRecords
        })
      });

      if (res.ok) {
        setAttendanceSuccess(true);
        setTimeout(() => setAttendanceSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingAttendance(false);
    }
  };

  const handleUploadNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadFileName.trim()) return;
    setIsUploading(true);
    setUploadSuccess(false);

    try {
      const res = await fetch('/api/campus/materials/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadTitle,
          subject: uploadSubject,
          department: currentFaculty.department,
          uploadedBy: currentFaculty.name,
          fileName: uploadFileName.endsWith('.pdf') || uploadFileName.endsWith('.docx') ? uploadFileName : `${uploadFileName}.pdf`,
          fileSize: uploadSize
        })
      });

      if (res.ok) {
        setUploadSuccess(true);
        setUploadTitle('');
        setUploadFileName('');
        setTimeout(() => setUploadSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    try {
      const res = await fetch('/api/campus/materials/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: materialId })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateFacultySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campus/faculty/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId: currentFaculty.facultyId,
          name: profName,
          contact: profContact,
          department: profDept,
          designation: profDesig,
          avatarUrl: profAvatarUrl.trim()
        })
      });

      if (res.ok) {
        setSettingsSuccess(true);
        setTimeout(() => setSettingsSuccess(false), 3000);
        setIsEditingSettings(false);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const rotateQrToken = () => {
    setIsRefreshingToken(true);
    setTimeout(() => {
      setQrToken(`AI-101-SEC-A-${Math.floor(1000 + Math.random() * 9000).toString(16)}`);
      setIsRefreshingToken(false);
    }, 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-1">
      {/* Sidebar Navigation: Guardian theme */}
      <div className="lg:col-span-1 bg-campus-card border border-campus-border text-campus-text rounded-3xl p-6 shadow-campus-glow space-y-6 relative overflow-hidden group/dynamic-sidebar">
        
        {/* Soft atmospheric pastel gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-campus-accent/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-24 h-24 bg-campus-accent/5 rounded-full blur-xl pointer-events-none" />

        <div className="flex flex-col items-center text-center space-y-3 pb-5 border-b border-campus-border relative z-10">
          <img 
            src={currentFaculty.avatarUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80"} 
            alt={currentFaculty.name} 
            className="w-20 h-20 rounded-3xl object-cover ring-2 ring-campus-border shadow-md"
          />
          <div>
            <h3 className="font-extrabold text-campus-text text-base tracking-tight">{currentFaculty.name}</h3>
            <span className="text-xs text-campus-accent font-semibold font-sans mt-0.5 block">{currentFaculty.designation}</span>
            
            <div className="flex flex-col items-center gap-1.5 mt-3">
              <span className="text-[10px] font-mono text-campus-accent bg-campus-bg/75 border border-campus-border px-2.5 py-0.5 rounded-full font-bold">
                {currentFaculty.facultyId} • {currentFaculty.department}
              </span>
            </div>
          </div>
        </div>



        <nav className="flex flex-col gap-1.5 relative z-10">
          {[
            { id: 'attendance', label: 'Mark Lectures Attendance', icon: CheckSquare },
            { id: 'students', label: 'Manage Student Roster', icon: Users },
            { id: 'materials', label: 'Upload Materials', icon: Upload },
            { id: 'statistics', label: 'Student Roll Metrics', icon: FileText },
            { id: 'leaves', label: 'Academics Leave Desk', icon: Calendar },
            { id: 'timetable', label: 'Lecturer Timetable', icon: Clock },
            { id: 'settings', label: 'Faculty Profile', icon: BookOpen }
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
          {activeTab === 'attendance' && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-campus-border">
                  <div>
                    <h3 className="font-semibold text-campus-text">Lectures Attendance Sheet</h3>
                    <p className="text-xs text-campus-muted mt-0.5">Toggle student present states for active catalogued roll numbers</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleMarkAllPresent}
                    className="text-xs bg-campus-accent hover:bg-campus-accent-hover text-white px-3 py-1.5 rounded-xl font-bold cursor-pointer transition"
                  >
                    Reset All to Present
                  </button>
                </div>

                <form onSubmit={handleSubmitAttendance} className="p-4 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-campus-bg/40 p-4 rounded-xl border border-campus-border">
                    <div>
                      <label className="text-[10px] uppercase font-black text-campus-accent block mb-1">Lecture Course Code</label>
                      <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="bg-campus-card border border-campus-border rounded-xl py-2 px-3 text-xs text-campus-text font-bold focus:outline-none w-full"
                      >
                        <option value="Artificial Intelligence" className="bg-campus-card text-campus-text">Artificial Intelligence (AI-201)</option>
                        <option value="Advanced Databases" className="bg-campus-card text-campus-text">Advanced Databases (CS-311)</option>
                        <option value="Compiler Design" className="bg-campus-card text-campus-text">Compiler Design (CS-315)</option>
                        <option value="Digital Signals" className="bg-campus-card text-campus-text">Digital Signals (ECE-204)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-black text-campus-accent block mb-1">Calendar Audit Date</label>
                      <input
                        type="date"
                        required
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="bg-campus-card border border-campus-border rounded-xl py-1.5 px-3 text-xs text-campus-text font-bold focus:outline-none w-full"
                      />
                    </div>
                  </div>

                  {/* Student list grid */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-xs text-campus-muted px-1">Registered Student Roll</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {allStudents.map((std) => {
                        const isPresent = studentsStatus[std.studentId] === 'Present';
                        return (
                          <div 
                            key={std.studentId}
                            onClick={() => toggleStudentStatus(std.studentId)}
                            className={`p-3.5 rounded-xl border flex items-center justify-between transition duration-150 cursor-pointer select-none ${
                              isPresent 
                                ? 'bg-emerald-50/40 border-emerald-150 dark:bg-emerald-950/20 dark:border-emerald-900/40' 
                                : 'bg-red-50/40 border-red-150 dark:bg-red-950/20 dark:border-red-900/40'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <img 
                                src={std.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"} 
                                alt={std.name} 
                                className="w-9 h-9 rounded-xl object-cover shadow-sm bg-slate-300"
                              />
                              <div>
                                <h5 className="font-bold text-xs text-slate-850 dark:text-slate-100">{std.name}</h5>
                                <span className="text-[10px] font-mono text-slate-450">{std.studentId} • {std.department}</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className={`py-1.5 px-3 rounded-lg text-[10px] font-bold ${
                                isPresent ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                              }`}
                            >
                              {isPresent ? 'Present' : 'Absent'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-150 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={downloadExcelAttendance}
                        className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold text-xs py-2 px-4 rounded-xl cursor-pointer transition flex items-center gap-1.5"
                        title="Download Attendance Sheet as Excel CSV file"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        Download CSV (Excel)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPdfPrintableOpen(true)}
                        className="bg-amber-50 hover:bg-amber-150 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold text-xs py-2 px-4 rounded-xl cursor-pointer transition flex items-center gap-1.5"
                        title="Launch Interactive Printable PDF Report"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                        Generate PDF Report
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingAttendance}
                      className="bg-emerald-600 hover:bg-emerald-700 font-semibold text-xs text-white py-2.5 px-6 rounded-xl flex items-center gap-1.5 shadow-sm transition"
                    >
                      {isSubmittingAttendance ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Submitting Logs...
                        </>
                      ) : "Dispatch Sheet Logs"}
                    </button>
                  </div>

                  {attendanceSuccess && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 text-emerald-800 dark:text-emerald-300 p-3.5 rounded-xl text-xs font-semibold">
                      ✓ Lecture attendance marked and percentages synchronized on the central server.
                    </div>
                  )}
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'students' && (
            <motion.div
              key="students"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-campus-border mb-5">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Student Roster Management</h3>
                    <p className="text-xs text-slate-500 mt-0.5 animate-pulse">Faculty-level authorization to enroll new students and edit active student bio records</p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search names or Roll IDs..."
                      value={studentSearchText}
                      onChange={(e) => setStudentSearchText(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                   {/* Add / Edit Form - Horizontal Layout */}
                   <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-850 space-y-4 shadow-xs">
                     <h4 className="font-bold text-xs text-amber-800 dark:text-amber-300 flex items-center gap-1.5 pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
                       {editingStudentId ? <Edit3 className="w-4 h-4 text-emerald-600" /> : <Plus className="w-4 h-4 text-emerald-600" />}
                       {editingStudentId ? `Update Student Info` : `Enroll New Student`}
                     </h4>
                     <form onSubmit={handleSaveStudent} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4 items-end">
                       <div className="lg:col-span-1">
                         <label className="text-[10px] font-bold text-slate-450 block mb-1">Academic Roll ID</label>
                         <input 
                           type="text" 
                           required 
                           disabled={!!editingStudentId}
                           placeholder="e.g. APEX2026-105" 
                           value={studentId} 
                           onChange={(e) => setStudentId(e.target.value)}
                           className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs disabled:opacity-50 disabled:bg-slate-100/50"
                         />
                       </div>
                       <div className="lg:col-span-1">
                         <label className="text-[10px] font-bold text-slate-450 block mb-1">Full Student Name</label>
                         <input 
                           type="text" required placeholder="e.g. Richard Hendricks" value={studentName} onChange={(e) => setStudentName(e.target.value)}
                           className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs"
                         />
                       </div>
                       <div className="lg:col-span-1">
                         <label className="text-[10px] font-bold text-slate-450 block mb-1">Institutional Email</label>
                         <input 
                           type="email" required placeholder="e.g. richard@apex.edu" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)}
                           className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs"
                         />
                       </div>
                       <div className="lg:col-span-1">
                         <label className="hidden text-[10px] font-bold text-slate-455 items-center gap-1 mb-1"><Plus className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />Target Department</label>
                         <input 
                            type="text"
                            list="faculty-student-depts"
                            value={studentDept} onChange={(e) => setStudentDept(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs font-semibold text-slate-800 dark:text-emerald-300 outline-none"
                            placeholder="Type or select Dept"
                          />
                          <datalist id="faculty-student-depts">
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
                         <label className="hidden text-[10px] font-bold text-slate-455 items-center gap-1 mb-1"><Plus className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />Assigned Semester</label>
                         <input 
                            type="text"
                            list="faculty-student-sems"
                            value={studentSem} onChange={(e) => setStudentSem(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs font-semibold text-slate-800 dark:text-emerald-300 outline-none"
                            placeholder="Type or select Semester"
                          />
                          <datalist id="faculty-student-sems">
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
                         <label className="text-[10px] font-bold text-slate-450 block mb-1">Contact Office Desk</label>
                         <input 
                           type="text" required placeholder="e.g. +1 (555) 012-3456" value={studentContact} onChange={(e) => setStudentContact(e.target.value)}
                           className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs"
                         />
                       </div>
                       <div className="lg:col-span-1">
                         <label className="text-[10px] font-bold text-slate-450 block mb-1">Photo URL</label>
                         <input 
                           type="url" placeholder="Paste image link" value={studentAvatarUrl} onChange={(e) => setStudentAvatarUrl(e.target.value)}
                           className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full p-2 rounded-xl text-xs"
                         />
                       </div>
                       <div className="lg:col-span-1 flex gap-1 pt-1.5">
                         <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 py-2 rounded-xl text-xs font-bold mt-2 cursor-pointer transition">
                           {editingStudentId ? `Update` : `Enroll`}
                         </button>
                         {editingStudentId && (
                           <button 
                             type="button" 
                             onClick={handleCancelEditStudent}
                             className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-2 rounded-xl text-xs font-bold mt-1 transition cursor-pointer"
                           >
                             Cancel
                           </button>
                         )}
                       </div>
                     </form>
                     {studentSaveSuccess && (
                       <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 text-emerald-800 dark:text-emerald-300 p-2.5 rounded-xl text-[10px] font-bold">
                         ✓ Roster index updated successfully.
                       </div>
                     )}
                   </div>

                   {/* Student Lists Grid */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {allStudents
                       .filter(s => (s?.name || '').toLowerCase().includes(studentSearchText.toLowerCase()) || (s?.studentId || '').toLowerCase().includes(studentSearchText.toLowerCase()))
                       .map(s => (
                         <div 
                           key={s.studentId} 
                           className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-850 flex items-center justify-between transition-all duration-155 shadow-xs"
                         >
                           <div className="flex items-center gap-3">
                             <img src={s.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80"} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-100 dark:border-slate-800 font-bold" />
                             <div>
                               <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100">{s.name}</h5>
                               <span className="text-[9px] font-mono text-slate-450 block">{s.studentId} • {s.department} • {s.semester}</span>
                               <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold block">{s.email}</span>
                             </div>
                           </div>
                           <div className="flex items-center gap-2">
                             <button 
                               onClick={() => handleStartEditStudent(s)}
                               className="p-2 hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-600 dark:text-emerald-400 rounded-lg cursor-pointer transition"
                               title="Edit Student Info"
                             >
                               <Edit3 className="w-4 h-4" />
                             </button>
                           </div>
                         </div>
                     ))}
                   </div>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'materials' && (
            <motion.div
              key="materials"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="pb-5 border-b border-slate-100 dark:border-slate-850">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Upload E-Learning Material</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Publish research slides or templates. Students of target division receive automatic notification alerts.</p>
                </div>

                <form onSubmit={handleUploadNotes} className="p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Resource Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Backpropagation Math Foundations"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Subject Category</label>
                      <select
                        value={uploadSubject}
                        onChange={(e) => setUploadSubject(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none font-semibold"
                      >
                        <option value="Artificial Intelligence">Artificial Intelligence (AI-201)</option>
                        <option value="Advanced Databases">Advanced Databases (CS-311)</option>
                        <option value="Compiler Design">Compiler Design (CS-315)</option>
                        <option value="Digital Signals">Digital Signals (ECE-204)</option>
                      </select>
                    </div>
                  </div>

                  {/* Interactive Drag & Drop File Upload Area */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Attach Reference Document</label>
                    <div 
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          const file = e.dataTransfer.files[0];
                          setUploadFileName(file.name);
                          const sizeInMb = file.size / (1024 * 1024);
                          setUploadSize(`${sizeInMb.toFixed(1)} MB`);
                          if (!uploadTitle.trim()) {
                            const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                            const capName = nameWithoutExt.split(/[-_]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                            setUploadTitle(capName);
                          }
                        }
                      }}
                      onClick={() => {
                        const fileInput = document.getElementById('material-file-uploader-hidden');
                        if (fileInput) fileInput.click();
                      }}
                      className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-6 text-center cursor-pointer transition bg-slate-50/40 dark:bg-slate-950/20 group flex flex-col items-center justify-center space-y-2"
                    >
                      <input 
                        type="file" 
                        id="material-file-uploader-hidden" 
                        className="hidden" 
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            setUploadFileName(file.name);
                            const sizeInMb = file.size / (1024 * 1024);
                            setUploadSize(`${sizeInMb.toFixed(1)} MB`);
                            if (!uploadTitle.trim()) {
                              const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                              const capName = nameWithoutExt.split(/[-_]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                              setUploadTitle(capName);
                            }
                          }
                        }}
                      />
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full group-hover:scale-105 transition-all">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Drag & drop reference file here, or <span className="text-emerald-600 dark:text-emerald-400 underline animate-pulse">browse computer</span>
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Supports PDF, DOCX, XLS, PPT or Images (Max 10MB)</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Simulated File Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. lecture_2_backpropagation.pdf"
                        value={uploadFileName}
                        onChange={(e) => setUploadFileName(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Estimated Size Indicator</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 3.4 MB"
                        value={uploadSize}
                        onChange={(e) => setUploadSize(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isUploading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      {isUploading ? "Uploading..." : "Publish to Library"}
                    </button>
                  </div>

                  {uploadSuccess && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 p-3.5 rounded-xl border border-emerald-250 text-xs font-bold">
                      ✓ Material online! Students within "{currentFaculty.department}" have been sent notifications.
                    </div>
                  )}
                </form>
              </div>

              {/* Uploaded History logs */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-850 mb-3 gap-2">
                  <h4 className="font-semibold text-xs text-slate-400 block px-1">Lecture File Registry Log</h4>
                  <div className="flex gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowAllMaterialsInLog(false)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        !showAllMaterialsInLog
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      My Uploads
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAllMaterialsInLog(true)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        showAllMaterialsInLog
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      All Shared Files ({allMaterials.length})
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {allMaterials
                    .filter(m => showAllMaterialsInLog || m.uploadedBy === currentFaculty.name)
                    .map(m => (
                      <div 
                        key={m.id}
                        className="p-3 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-850 rounded-xl flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-5 h-5 text-emerald-500 shrink-0" />
                          <div>
                            <h5 className="font-bold text-xs text-slate-850 dark:text-slate-100">{m.title}</h5>
                            <span className="text-[10px] text-slate-450 tracking-wide font-mono block">
                              {m.fileName} • {m.fileSize} • By {m.uploadedBy === currentFaculty.name ? 'You' : m.uploadedBy} on {m.uploadDate}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2.5 py-1 rounded-lg font-mono font-bold">
                            {m.downloadCount} downloads
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteMaterial(m.id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-650 dark:text-red-400 rounded-lg transition cursor-pointer"
                            title="Delete Material"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  {allMaterials.filter(m => showAllMaterialsInLog || m.uploadedBy === currentFaculty.name).length === 0 && (
                    <div className="p-8 text-center text-xs text-slate-400 italic">No materials to show</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'statistics' && (
            <motion.div
              key="statistics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="pb-5 border-b border-slate-100 dark:border-slate-850 mb-4">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Student Roll Metrics Inquire</h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">Overview of student profiles, enrollments, and overall syllabus score metrics</p>
                </div>

                {/* Metrics Search Bar and Button */}
                <div className="mb-5 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search students by name, Roll ID, or department..."
                      value={metricsSearchText}
                      onChange={(e) => setMetricsSearchText(e.target.value)}
                      className="pl-9 pr-4 py-2 w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:ring-1 focus:ring-amber-500 outline-none text-slate-800 dark:text-slate-100 font-medium"
                    />
                  </div>
                  <button
                    onClick={() => {}} // Local instant search updated via state
                    className="bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2 px-5 rounded-xl cursor-pointer transition flex items-center gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Search
                  </button>
                  {metricsSearchText && (
                    <button
                      onClick={() => setMetricsSearchText('')}
                      className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs py-2 px-3.5 rounded-xl transition cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {allStudents
                    .filter(std => {
                      if (!metricsSearchText) return true;
                      const q = metricsSearchText.toLowerCase();
                      return (
                        (std?.name || '').toLowerCase().includes(q) ||
                        (std?.studentId || '').toLowerCase().includes(q) ||
                        (std?.department || '').toLowerCase().includes(q)
                      );
                    })
                    .map(std => {
                    // Extract subject-wise attendance logs for this student
                    const stdAttendance = allAttendance.filter(a => a.studentId === std.studentId);
                    const present = stdAttendance.filter(a => a.status === 'Present').length;
                    const absenteeism = stdAttendance.length - present;
                    
                    return (
                      <div 
                        key={std.studentId}
                        className="bg-slate-50 dark:bg-slate-950/65 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
                      >
                        <div className="flex items-center gap-3">
                          <img 
                            src={std.avatarUrl || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=112&auto=format&fit=crop&q=80"} 
                            alt={std.name} 
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100">{std.name}</h4>
                            <span className="text-[10px] font-mono text-slate-450">{std.studentId} • {std.semester}</span>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-slate-400">Marked Lectures</span>
                            <span className="text-xs font-bold block text-slate-700 dark:text-slate-350">{stdAttendance.length} slots</span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-bold text-slate-400">Total Absences</span>
                            <span className="text-xs font-bold block text-red-600">{absenteeism} sessions</span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-bold text-slate-400">Contact Desk</span>
                            <span className="text-[11px] block font-mono text-slate-500 truncate">{std.contact}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 justify-between md:justify-end">
                          <div>
                            <span className="text-[10px] text-slate-450 block truncate text-right">Avg Attendance</span>
                            <span className={`text-sm font-black font-mono block ${
                              std.attendancePct >= 75 ? 'text-emerald-600' : 'text-red-600'
                            }`}>
                              {std.attendancePct}%
                            </span>
                          </div>
                          <div className={`h-8 w-2 bg-slate-200 dark:bg-slate-850 rounded-full overflow-hidden shrink-0`}>
                            <div 
                              className={`h-full rounded-full ${std.attendancePct >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
                              style={{ height: `${std.attendancePct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}



          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="border-b border-slate-100 dark:border-slate-850 p-4 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                    Faculty Registrar Settings
                  </h3>
                  <button
                    onClick={() => setIsEditingSettings(!isEditingSettings)}
                    className="text-xs bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 px-3.5 py-1.5 rounded-xl hover:bg-slate-200 font-bold cursor-pointer"
                  >
                    {isEditingSettings ? 'Close' : 'Modify Record'}
                  </button>
                </div>

                <div className="p-5">
                  {isEditingSettings ? (
                    <form onSubmit={handleUpdateFacultySettings} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Display Academic Name</label>
                          <input 
                            type="text" 
                            value={profName} 
                            onChange={(e) => setProfName(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Contact Office number</label>
                          <input 
                            type="text" 
                            value={profContact} 
                            onChange={(e) => setProfContact(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Department Assigned</label>
                          <input 
                            type="text" 
                            value={profDept} 
                            disabled
                            className="bg-slate-150 border border-slate-200 rounded-xl p-2.5 w-full text-xs text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Academic Title designation</label>
                          <input 
                            type="text" 
                            value={profDesig} 
                            onChange={(e) => setProfDesig(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        <button 
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
                        >
                          Commit Modifications
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 gap-y-6">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Faculty Name</span>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.name}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Designation Title</span>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.designation}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Academic Registrar ID</span>
                        <p className="text-sm font-mono text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.facultyId}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Assigned Department</span>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.department}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Direct Office Email</span>
                        <p className="text-sm font-mono text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.email}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Telephone extension</span>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{currentFaculty.contact}</p>
                      </div>
                    </div>
                  )}

                  {settingsSuccess && (
                    <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl mt-4 text-xs font-semibold">
                      Faculty configurations successfully synchronized.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}



          {activeTab === 'leaves' && (
            <motion.div
              key="leaves-desk"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Leave Application Form */}
                <div className="md:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm self-start">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-850 mb-4">
                    <Calendar className="w-5 h-5 text-[#a17c22]" />
                    Apply Leave
                  </h3>

                  <form onSubmit={handleSendLeave} className="space-y-3">
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Subject / Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Medical check-up / Sabbatical"
                        value={leaveSubject}
                        onChange={(e) => setLeaveSubject(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Start Date</label>
                        <input
                          type="date"
                          required
                          value={leaveStart}
                          onChange={(e) => setLeaveStart(e.target.value)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-205 rounded-xl p-1.5 w-full text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">End Date</label>
                        <input
                          type="date"
                          required
                          value={leaveEnd}
                          onChange={(e) => setLeaveEnd(e.target.value)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-205 rounded-xl p-1.5 w-full text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Reasons & Details</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="State academic coverage arrangements and reason..."
                        value={leaveReason}
                        onChange={(e) => setLeaveReason(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2.5 w-full text-xs"
                      ></textarea>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Supporting Document / Proof File</label>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-slate-200 hover:border-slate-350 dark:border-slate-800 dark:hover:border-slate-700 rounded-xl cursor-pointer text-slate-500 hover:text-slate-700 transition">
                          <Upload className="w-3.5 h-3.5 text-stone-400" />
                          <span className="text-[11px] font-bold">
                            {leaveAttachmentName ? "Change Document" : "Attach File"}
                          </span>
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setLeaveAttachmentName(file.name);
                              }
                            }}
                          />
                        </label>
                        {leaveAttachmentName && (
                          <button
                            type="button"
                            onClick={() => setLeaveAttachmentName('')}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                            title="Remove attachment"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      {leaveAttachmentName && (
                        <p className="text-[10px] text-emerald-600 font-bold mt-1 truncate">
                          ✓ Attached: {leaveAttachmentName}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingLeave}
                      className="bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer w-full transition shadow-sm"
                    >
                      {isSubmittingLeave ? "Submitting Application..." : "Submit Application"}
                    </button>

                    {leaveSuccess && (
                      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl text-xs font-semibold mt-2">
                        ✓ Leave filed successfully! Sent to Admin Desk for review.
                      </div>
                    )}
                  </form>
                </div>

                {/* Leaves Log */}
                <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 block pb-3 border-b border-slate-100 dark:border-slate-850 mb-4">
                    Your Application history
                  </h3>

                  <div className="space-y-3">
                    {allLeaves.filter(lv => lv.applicantId === currentFaculty.facultyId).length === 0 ? (
                      <p className="text-stone-400 italic text-xs text-center py-10">No leaves submitted under current profile.</p>
                    ) : (
                      allLeaves.filter(lv => lv.applicantId === currentFaculty.facultyId).map((lv, idx) => (
                        <div key={idx} className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-950 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">{lv.subject}</h4>
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              lv.status === 'Approved' 
                                ? 'bg-emerald-50 text-emerald-700' 
                                : lv.status === 'Rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700 animate-pulse'
                            }`}>
                              {lv.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-550 dark:text-slate-400 font-medium">{lv.reason}</p>
                          {lv.attachmentName && (
                            <div className="flex items-center gap-1.5 text-[10px] text-emerald-750 dark:text-emerald-400 font-bold bg-emerald-50/55 dark:bg-emerald-950/20 py-1 px-2.5 rounded-lg w-max">
                              <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Attached: {lv.attachmentName}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-[10px] text-stone-400 font-bold font-mono">
                            <span>DURATION: {lv.startDate} to {lv.endDate}</span>
                            <span>DEPT: {lv.department}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Student Leaves Review Section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="border-b border-slate-105 dark:border-slate-850 pb-3">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Users className="w-5 h-5 text-amber-500" />
                    Student Leave Applications ({currentFaculty.department})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Review and authorize or decline incoming leave requests from students in your department.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allLeaves.filter(lv => lv.role === 'student' && lv.department === currentFaculty.department).length === 0 ? (
                    <div className="col-span-2 text-center py-10">
                      <p className="text-stone-400 italic text-xs">No pending student leave requests for your department.</p>
                    </div>
                  ) : (
                    allLeaves.filter(lv => lv.role === 'student' && lv.department === currentFaculty.department).map((lv, idx) => (
                      <div key={idx} className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/30 dark:bg-slate-950/40 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-[#a17c22] dark:text-amber-400">{lv.applicantName}</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              lv.status === 'Approved' 
                                ? 'bg-emerald-50 text-emerald-700' 
                                : lv.status === 'Rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700 animate-pulse'
                            }`}>
                              {lv.status}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200">{lv.subject}</h4>
                            <p className="text-xs text-slate-500 font-medium">{lv.reason}</p>
                            {lv.attachmentName && (
                              <div className="flex items-center gap-1 text-[10px] text-stone-600 dark:text-stone-300 font-bold bg-slate-105 dark:bg-slate-900 px-2 py-0.5 rounded w-max mt-1">
                                <FileText className="w-3 h-3 text-[#a17c22]" />
                                <span>File: {lv.attachmentName}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-[10px] text-stone-400 font-bold font-mono">
                            DURATION: {lv.startDate} to {lv.endDate}
                          </div>
                        </div>

                        {lv.status === 'Pending' && (
                          <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-850">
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

            </motion.div>
          )}


          {activeTab === 'timetable' && (
            <motion.div
              key="timetable-desk"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Timetable Editing Form (Left Side) */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm self-start space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-slate-855">
                      <Clock className="w-5 h-5 text-campus-accent" />
                      {editingScheduleId ? "Modify Class Slot" : "Schedule Class Slot"}
                    </h3>
                    <p className="text-[11px] text-campus-muted mt-1.5">
                      {editingScheduleId 
                        ? "Update the details for this scheduled lecture slot." 
                        : "Add a new class lecture to your weekly personal schedule."}
                    </p>
                  </div>

                  <form onSubmit={handleSaveSchedule} className="space-y-3 font-medium">
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Lecture Subject</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Advanced Operating Systems"
                        value={scheduleSubject}
                        onChange={(e) => setScheduleSubject(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Classroom / Room</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. L-301 or Seminar Hall 1"
                        value={scheduleRoom}
                        onChange={(e) => setScheduleRoom(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Day of the Week</label>
                        <select
                          value={scheduleDay}
                          onChange={(e) => setScheduleDay(e.target.value as any)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs text-campus-text font-bold"
                        >
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Time Range Selection</label>
                        <div className="grid grid-cols-2 gap-2 mb-1.5">
                          <div>
                            <span className="text-[8px] text-slate-400 block font-bold uppercase mb-0.5">Start</span>
                            <select
                              value={scheduleTime.split(' - ')[0] || '09:00 AM'}
                              onChange={(e) => {
                                const end = scheduleTime.split(' - ')[1] || '11:00 AM';
                                setScheduleTime(`${e.target.value} - ${end}`);
                              }}
                              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                            >
                              {['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM'].map(t => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 block font-bold uppercase mb-0.5">End</span>
                            <select
                              value={scheduleTime.split(' - ')[1] || '11:00 AM'}
                              onChange={(e) => {
                                const start = scheduleTime.split(' - ')[0] || '09:00 AM';
                                setScheduleTime(`${start} - ${e.target.value}`);
                              }}
                              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                            >
                              {['08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'].map(t => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                      </div>
                    </div>

                    <div>
                      <label className="hidden text-[10px] font-black uppercase text-slate-400 mb-1">Target Department</label>
                      <input 
                        type="text"
                        list="faculty-schedule-depts"
                        value={scheduleDept} 
                        onChange={(e) => setScheduleDept(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold outline-none focus:ring-1 focus:ring-campus-accent text-campus-text"
                        placeholder="Type or select Dept"
                      />
                      <datalist id="faculty-schedule-depts">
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

                    <div>
                      <label className="hidden text-[10px] font-black uppercase text-slate-400 mb-1">Assigned Semester</label>
                      <input 
                        type="text"
                        list="faculty-schedule-sems"
                        value={scheduleSem} 
                        onChange={(e) => setScheduleSem(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold outline-none focus:ring-1 focus:ring-campus-accent text-campus-text"
                        placeholder="Type or select Semester"
                      />
                      <datalist id="faculty-schedule-sems">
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

                    <div className="flex gap-2 pt-2">
                      {editingScheduleId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingScheduleId(null);
                            setScheduleSubject('');
                            setScheduleRoom('');
                            setScheduleTime('');
                          }}
                          className="flex-1 px-3 py-2 border border-slate-250 dark:border-slate-800 text-stone-650 dark:text-stone-300 rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingSchedule}
                        className="flex-1 bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer transition shadow-sm"
                      >
                        {isSavingSchedule ? "Saving Slot..." : editingScheduleId ? "Update Slot" : "Publish Slot"}
                      </button>
                    </div>

                    {scheduleSuccess && (
                      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl text-xs font-semibold mt-2">
                        ✓ Timetable updated successfully!
                      </div>
                    )}
                  </form>
                </div>

                {/* Personal Timetable Display Grid (Right Side) */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between flex-wrap gap-2">
                      <span>Weekly Teaching Schedule</span>
                      <span className="text-[10px] font-mono text-campus-accent bg-campus-bg border border-campus-border px-2 py-0.5 rounded">
                        PROFESSOR: {currentFaculty.name}
                      </span>
                    </h3>
                    <p className="text-xs text-campus-muted mt-0.5 font-medium">Your scheduled lecture classes sorted by weekdays. Only you can modify or delete your slots.</p>
                  </div>

                  {/* Day/Date Selector */}
                  <div className="p-1 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850 space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Quick Filter as per Day / Date:</span>
                      {selectedTimetableDay !== 'All' && (
                        <button 
                          type="button" 
                          onClick={() => setSelectedTimetableDay('All')} 
                          className="text-[9px] text-campus-accent font-bold hover:underline cursor-pointer"
                        >
                          Reset to Weekly View
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 md:flex md:flex-wrap gap-1.5">
                      {['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(d => {
                        const isSelected = selectedTimetableDay === d;
                        
                        // Compute date string for the week
                        const getDayDateString = (dayName: string) => {
                          const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                          const targetIdx = daysOfWeek.indexOf(dayName);
                          if (targetIdx === -1) return '';
                          
                          const today = new Date();
                          const todayIdx = today.getDay();
                          
                          let diff = targetIdx - todayIdx;
                          const targetDate = new Date();
                          targetDate.setDate(today.getDate() + diff);
                          
                          return targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        };

                        const dateStr = d === 'All' ? '' : getDayDateString(d);
                        
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setSelectedTimetableDay(d)}
                            className={`flex-1 min-w-[70px] py-1.5 px-2 rounded-lg text-[10px] font-bold transition duration-200 cursor-pointer select-none text-center flex flex-col items-center justify-center ${
                              isSelected 
                                ? 'bg-campus-accent text-white shadow-xs' 
                                : 'bg-white dark:bg-slate-900 text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800'
                            }`}
                          >
                            <span className="font-sans font-bold">{d === 'All' ? 'All Week' : d}</span>
                            {dateStr && <span className={`text-[8px] font-mono mt-0.5 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>{dateStr}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {(() => {
                    const mySchedules = allSchedules.filter(sc => (sc?.professorName || '').toLowerCase() === (currentFaculty.name || '').toLowerCase());
                    if (mySchedules.length === 0) {
                      return (
                        <div className="text-center py-16 text-slate-400 italic font-semibold">
                          <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2 animate-bounce" />
                          <p className="text-xs">No classes currently assigned to your profile.</p>
                          <p className="text-[10px] text-stone-400 font-mono mt-1">Use the form on the left to schedule your first class slot.</p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-5 max-h-[500px] overflow-y-auto pr-1">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
                          .filter(day => selectedTimetableDay === 'All' || selectedTimetableDay === day)
                          .map(day => {
                            const dayClasses = mySchedules.filter(sc => (sc?.day || '').toLowerCase() === (day || '').toLowerCase());
                            if (dayClasses.length === 0) {
                              if (selectedTimetableDay !== 'All') {
                                return (
                                  <div key={day} className="text-center py-8 text-slate-400 italic font-medium">
                                    <p className="text-xs">No lecture slots scheduled for {day}.</p>
                                  </div>
                                );
                              }
                              return null;
                            }

                          return (
                            <div key={day} className="space-y-2">
                              <h4 className="text-[10px] font-black uppercase text-campus-accent tracking-wider flex items-center gap-1 font-mono">
                                <Calendar className="w-3.5 h-3.5" />
                                {day}
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3 border-l-2 border-campus-border">
                                {dayClasses.map((cls, idx) => (
                                  <div key={idx} className="bg-slate-50/50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3.5 rounded-xl text-xs flex justify-between items-start group shadow-2xs hover:shadow-xs transition-all duration-250">
                                    <div className="space-y-1.5 flex-1 min-w-0 pr-2">
                                      <div>
                                        <h5 className="font-extrabold text-[12px] text-slate-850 dark:text-slate-100 truncate">{cls.subject}</h5>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                          <span className="text-[9px] bg-campus-bg text-campus-accent font-mono font-bold px-1.5 py-0.2 rounded">
                                            {cls.room}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="text-[10px] text-stone-450 dark:text-stone-400 font-medium space-y-0.5 font-mono">
                                        <p>Dept: {cls.department}</p>
                                        <p>Sem: {cls.semester}</p>
                                      </div>
                                    </div>
                                    <div className="flex flex-col items-end justify-between h-full space-y-3 shrink-0">
                                      <span className="text-campus-accent font-bold font-mono text-[10px]">{cls.time}</span>
                                      <div className="flex items-center gap-1">
                                        <button
                                          onClick={() => {
                                            setEditingScheduleId(cls.id);
                                            setScheduleSubject(cls.subject || '');
                                            setScheduleRoom(cls.room || '');
                                            setScheduleDay(cls.day || 'Monday');
                                            setScheduleTime(cls.time || '');
                                            setScheduleDept(cls.department || currentFaculty.department || 'Computer Science');
                                            setScheduleSem(cls.semester || '1st Semester');
                                          }}
                                          title="Edit Slot"
                                          className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-stone-500 hover:text-campus-accent rounded-lg transition cursor-pointer"
                                        >
                                          <Edit3 className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteSchedule(cls.id)}
                                          title="Delete Slot"
                                          className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-stone-500 hover:text-red-650 rounded-lg transition cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Printable High-Fidelity PDF modal overlay */}
      {isPdfPrintableOpen && (
        <div className="fixed inset-0 bg-stone-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999] overflow-y-auto">
          <div className="bg-white text-stone-950 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border-4 border-[#ebd076] animate-in fade-in-50 zoom-in-95 duration-250">
            {/* Header branding */}
            <div className="bg-[#FAF9F6] border-b border-[#ebd076]/40 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-stone-900 rounded-xl text-white">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#111111] tracking-tight font-sans text-sm">APEX ACADEMIC REPORT SERVICE</h3>
                  <span className="text-[10px] text-amber-800 uppercase tracking-widest font-bold block">Institutional Registry Certificate</span>
                </div>
              </div>
              <button 
                onClick={() => setIsPdfPrintableOpen(false)}
                className="text-stone-500 hover:text-stone-700 font-bold text-xs bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
              >
                Close Gateway
              </button>
            </div>

            {/* Document Content */}
            <div className="p-8 space-y-6 bg-[#FCFBF9]">
              {/* Report Header information block */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold py-4 border-y border-dashed border-stone-200">
                <div>
                  <span className="text-stone-400 font-mono text-[10px] block uppercase">LECTURE COURSE:</span>
                  <span className="text-stone-850">{selectedSubject}</span>
                </div>
                <div>
                  <span className="text-stone-400 font-mono text-[10px] block uppercase">INSTRUCTOR IN CHARGE:</span>
                  <span className="text-stone-850">{currentFaculty.name} ({currentFaculty.department})</span>
                </div>
                <div>
                  <span className="text-stone-400 font-mono text-[10px] block uppercase">AUDIT STAMP DATE:</span>
                  <span className="text-stone-850 font-mono">{attendanceDate}</span>
                </div>
                <div>
                  <span className="text-stone-400 font-mono text-[10px] block uppercase">REGISTRATION CLASSIFICATION:</span>
                  <span className="text-stone-850">Class Attendance Summary Status</span>
                </div>
              </div>

              {/* Attendance metrics counts */}
              <div className="grid grid-cols-3 gap-4 text-center py-4 bg-[#FAF9F6] rounded-2xl border border-[#ebd076]/30">
                <div>
                  <span className="text-[10px] text-stone-400 font-mono uppercase block">Total Roster</span>
                  <h4 className="text-2xl font-bold text-stone-900 font-mono">{allStudents.length}</h4>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 font-mono uppercase block">Present Count</span>
                  <h4 className="text-2xl font-semibold text-emerald-700 font-mono">
                    {allStudents.filter(s => (studentsStatus[s.studentId] || 'Present') === 'Present').length}
                  </h4>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 font-mono uppercase block">Attendance Rate</span>
                  <h4 className="text-2xl font-extrabold text-[#a17c22] font-mono">
                    {Math.round((allStudents.filter(s => (studentsStatus[s.studentId] || 'Present') === 'Present').length / allStudents.length) * 100)}%
                  </h4>
                </div>
              </div>

              {/* Students details list table */}
              <div className="space-y-2 max-h-56 overflow-y-auto">
                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest font-mono block">Audited Student Roster List</span>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 uppercase font-mono text-[9px]">
                      <th className="py-2">Student Roll ID</th>
                      <th className="py-2">Name</th>
                      <th className="py-2">Subsidized Division</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allStudents.map(s => {
                      const isPresent = (studentsStatus[s.studentId] || 'Present') === 'Present';
                      return (
                        <tr key={s.studentId} className="border-b border-stone-100 text-stone-800">
                          <td className="py-2 font-mono">{s.studentId}</td>
                          <td className="py-2 font-bold">{s.name}</td>
                          <td className="py-2">{s.department}</td>
                          <td className="py-2 text-right">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold ${
                              isPresent ? 'bg-emerald-50 text-emerald-750 border border-emerald-150' : 'bg-red-50 text-red-750 border border-red-150'
                            }`}>
                              {isPresent ? 'PRESENT' : 'ABSENT'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-dashed border-stone-200 pt-4 text-center">
                <p className="text-[11px] text-stone-400 italic">This is an active academic census document. Changes are synced securely via Firebase authentication.</p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="bg-[#FAF9F6] border-t border-[#ebd076]/40 p-5 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-amber-800">STAMP_UUID: APEX_REF_PDF_GEN</span>
              <button
                onClick={() => window.print()}
                className="bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition cursor-pointer select-none"
              >
                <Sparkles className="w-4 h-4 text-[#ebd076] animate-pulse" />
                Print Report Sheet / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
