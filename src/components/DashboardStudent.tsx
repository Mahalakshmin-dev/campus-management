import React, { useState, useEffect } from 'react';
import { 
  User, CheckCircle, XCircle, Calendar, FileText, Download, 
  MapPin, Clock, PlusCircle, AlertCircle, FileSpreadsheet,
  QrCode, Mail, RefreshCw, Smartphone, Check, Sparkles, Palette, Upload, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, CourseMaterial, CampusEvent, Complaint, MailNotification, AttendanceRecord, ScheduleEntry, LeaveRequest } from '../types';
import AiAssistant from './AiAssistant';

interface DashboardStudentProps {
  currentStudent: Student;
  allMaterials: CourseMaterial[];
  allEvents: CampusEvent[];
  allComplaints: Complaint[];
  allMails: MailNotification[];
  allAttendance: AttendanceRecord[];
  allSchedules: ScheduleEntry[];
  allLeaves?: LeaveRequest[];
  onRefreshData: () => void;
}

export default function DashboardStudent({
  currentStudent,
  allMaterials,
  allEvents,
  allComplaints,
  allMails,
  allAttendance,
  allSchedules = [],
  allLeaves = [],
  onRefreshData
}: DashboardStudentProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'timetable' | 'attendance' | 'materials' | 'complaints' | 'qr' | 'leaves'>('overview');
  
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
  
  // Profile editing inputs
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(currentStudent.name);
  const [profileContact, setProfileContact] = useState(currentStudent.contact);
  const [profileDepartment, setProfileDepartment] = useState(currentStudent.department);
  const [profileSemester, setProfileSemester] = useState(currentStudent.semester);
  const [profileDob, setProfileDob] = useState(currentStudent.dob || 'October 14, 2004');
  const [profileAddress, setProfileAddress] = useState(currentStudent.address || '720 University Ave, Palo Alto, CA');
  const [profileBio, setProfileBio] = useState(currentStudent.bio || 'Honors computer engineering lead, focused on compilers and modular state trees');
  const [profileGuardian, setProfileGuardian] = useState(currentStudent.guardianName || 'Mr. Joseph Vance');
  const [profileBloodGroup, setProfileBloodGroup] = useState(currentStudent.bloodGroup || 'A+');
  const [profileGender, setProfileGender] = useState(currentStudent.gender || 'Female');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState(currentStudent.avatarUrl || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Daily attendance filter query
  const [attendanceSubjectQuery, setAttendanceSubjectQuery] = useState('');

  // Sync state variables if currentStudent changes
  useEffect(() => {
    setProfileName(currentStudent.name);
    setProfileContact(currentStudent.contact);
    setProfileDepartment(currentStudent.department);
    setProfileSemester(currentStudent.semester);
    setProfileDob(currentStudent.dob || 'October 14, 2004');
    setProfileAddress(currentStudent.address || '720 University Ave, Palo Alto, CA');
    setProfileBio(currentStudent.bio || 'Honors computer engineering lead, focused on compilers and modular state trees');
    setProfileGuardian(currentStudent.guardianName || 'Mr. Joseph Vance');
    setProfileBloodGroup(currentStudent.bloodGroup || 'A+');
    setProfileGender(currentStudent.gender || 'Female');
    setProfileAvatarUrl(currentStudent.avatarUrl || '');
  }, [currentStudent]);

  // Complaints inputs
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDept, setComplaintDept] = useState('Computer Science');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmittingComp, setIsSubmittingComp] = useState(false);

  // Student leave states
  const [stuLeaveSubject, setStuLeaveSubject] = useState('');
  const [stuLeaveReason, setStuLeaveReason] = useState('');
  const [stuLeaveStart, setStuLeaveStart] = useState('');
  const [stuLeaveEnd, setStuLeaveEnd] = useState('');
  const [stuLeaveAttachmentName, setStuLeaveAttachmentName] = useState('');
  const [stuLeaveSuccess, setStuLeaveSuccess] = useState(false);
  const [isStuSubmittingLeave, setIsStuSubmittingLeave] = useState(false);

  // Student material upload states
  const [stuUploadTitle, setStuUploadTitle] = useState('');
  const [stuUploadSubject, setStuUploadSubject] = useState('Artificial Intelligence');
  const [stuUploadFileName, setStuUploadFileName] = useState('');
  const [stuUploadSize, setStuUploadSize] = useState('2.4 MB');
  const [isStuUploading, setIsStuUploading] = useState(false);
  const [stuUploadSuccess, setStuUploadSuccess] = useState(false);
  const [showStuUploadForm, setShowStuUploadForm] = useState(false);

  // Student leave request handler
  const handleStuSendLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsStuSubmittingLeave(true);
    try {
      const res = await fetch('/api/campus/leaves/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId: currentStudent.studentId,
          applicantName: currentStudent.name,
          role: 'student',
          subject: stuLeaveSubject,
          reason: stuLeaveReason,
          startDate: stuLeaveStart || new Date().toISOString().split('T')[0],
          endDate: stuLeaveEnd || new Date(Date.now() + 86400000).toISOString().split('T')[0],
          department: currentStudent.department,
          attachmentName: stuLeaveAttachmentName || null
        })
      });
      if (res.ok) {
        setStuLeaveSubject('');
        setStuLeaveReason('');
        setStuLeaveStart('');
        setStuLeaveEnd('');
        setStuLeaveAttachmentName('');
        setStuLeaveSuccess(true);
        setTimeout(() => setStuLeaveSuccess(false), 4000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsStuSubmittingLeave(false);
    }
  };

  // Student upload course materials handler
  const handleStudentUploadNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuUploadTitle.trim() || !stuUploadFileName.trim()) return;
    setIsStuUploading(true);
    setStuUploadSuccess(false);

    try {
      const res = await fetch('/api/campus/materials/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: stuUploadTitle,
          subject: stuUploadSubject,
          department: currentStudent.department,
          uploadedBy: `${currentStudent.name} (Student)`,
          fileName: stuUploadFileName.endsWith('.pdf') || stuUploadFileName.endsWith('.docx') ? stuUploadFileName : `${stuUploadFileName}.pdf`,
          fileSize: stuUploadSize
        })
      });

      if (res.ok) {
        setStuUploadSuccess(true);
        setStuUploadTitle('');
        setStuUploadFileName('');
        setTimeout(() => setStuUploadSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsStuUploading(false);
    }
  };

  // QR Scanning Simulation States
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanSubject, setScanSubject] = useState('Artificial Intelligence');

  // Search and filters
  const [materialSearch, setMaterialSearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('All');

  // Download simulation alert
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Filter student-specific records
  const myAttendance = allAttendance.filter(a => a.studentId === currentStudent.studentId);
  const myComplaints = allComplaints.filter(c => c.studentId === currentStudent.studentId);
  const myMails = allMails.filter(m => (m?.recipientEmail || '').toLowerCase() === (currentStudent?.email || '').toLowerCase());

  // Count attendance stats
  const totalClasses = myAttendance.length;
  const presentCount = myAttendance.filter(a => a.status === 'Present').length;
  const computedAttendancePct = totalClasses ? Math.round((presentCount / totalClasses) * 100) : currentStudent.attendancePct;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campus/student/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentStudent.studentId,
          name: profileName,
          contact: profileContact,
          department: profileDepartment,
          semester: profileSemester,
          dob: profileDob,
          address: profileAddress,
          bio: profileBio,
          guardianName: profileGuardian,
          bloodGroup: profileBloodGroup,
          gender: profileGender,
          avatarUrl: profileAvatarUrl.trim()
        })
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        setIsEditingProfile(false);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle.trim() || !complaintDesc.trim()) return;
    setIsSubmittingComp(true);
    try {
      const res = await fetch('/api/campus/complaints/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentStudent.studentId,
          studentName: currentStudent.name,
          title: complaintTitle,
          description: complaintDesc,
          department: complaintDept
        })
      });
      if (res.ok) {
        setSubmitSuccess(true);
        setComplaintTitle('');
        setComplaintDesc('');
        setTimeout(() => setSubmitSuccess(false), 3000);
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComp(false);
    }
  };

  const handleDownloadMaterial = async (matId: string, fileName: string) => {
    setDownloadingId(matId);
    try {
      await fetch('/api/campus/materials/download-increment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: matId })
      });
      
      // Simulate real browser download wait state
      setTimeout(() => {
        setDownloadingId(null);
        // Trigger dummy safe data blob download representation
        const element = document.createElement("a");
        const file = new Blob(["Simulated educational notes for Apex Core: " + fileName], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = fileName;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        onRefreshData();
      }, 1000);
    } catch (err) {
      console.error(err);
      setDownloadingId(null);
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

  const handleRegisterEvent = async (eventId: string, title: string) => {
    try {
      const res = await fetch('/api/campus/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          studentId: currentStudent.studentId,
          studentName: currentStudent.name
        })
      });
      if (res.ok) {
        onRefreshData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to register.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateQrScan = async () => {
    setIsScanning(true);
    setScanResult(null);
    
    // Simulate camera lock-on and scanner grid lock
    setTimeout(async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        
        const res = await fetch('/api/campus/attendance/mark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: todayStr,
            subject: scanSubject,
            facultyName: "Dr. Sarah Jenkins",
            records: [
              {
                studentId: currentStudent.studentId,
                studentName: currentStudent.name,
                status: 'Present'
              }
            ]
          })
        });

        if (res.ok) {
          setIsScanning(false);
          setScanResult(`Attendance Verified & Recorded for course ${scanSubject}!`);
          onRefreshData();
        } else {
          setIsScanning(false);
          setScanResult("Scanning error: System validation credentials expired.");
        }
      } catch (err) {
        setIsScanning(false);
        setScanResult("Network Error while uploading attendance logs.");
      }
    }, 2200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-1">
      {/* Sidebar Navigation: Guardian theme */}
      <div className="lg:col-span-1 bg-campus-card border border-campus-border text-campus-text rounded-3xl p-6 shadow-campus-glow space-y-6 relative overflow-hidden group/dynamic-sidebar">
        
        {/* Soft atmospheric pastel gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-campus-accent/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-24 h-24 bg-campus-accent/5 rounded-full blur-xl pointer-events-none" />

            <div className="flex flex-col items-center text-center space-y-3 pb-5 border-b border-campus-border relative z-10">
          <div className="relative">
            <div className="absolute -inset-1.5 bg-campus-accent/20 rounded-3xl blur opacity-75 group-hover/dynamic-sidebar:opacity-100 transition duration-300 pointer-events-none" />
            <img 
              src={currentStudent.avatarUrl || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80"} 
              alt={currentStudent.name} 
              className="relative w-20 h-20 rounded-2xl object-cover ring-2 ring-campus-border shadow-md"
            />
            <div className="absolute -bottom-1.5 -right-1.5 bg-campus-accent text-white rounded-lg p-1.5 shadow-md">
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
          </div>
          <div className="pt-1.5">
            <h3 className="font-extrabold text-campus-text text-base tracking-tight">{currentStudent.name}</h3>
            <div className="flex flex-col items-center gap-1.5 mt-2">
              <span className="text-[10px] font-mono text-campus-accent bg-campus-bg/75 border border-campus-border px-3 py-0.5 rounded-full font-black tracking-wide">
                {currentStudent.studentId}
              </span>
            </div>
          </div>
         </div>

        <nav className="flex flex-col gap-2 font-medium relative z-10">
          {[
            { id: 'overview', label: 'Overview', icon: User },
            { id: 'timetable', label: 'My Timetable', icon: Calendar },
            { id: 'attendance', label: 'Attendance Logs', icon: CheckCircle },
            { id: 'materials', label: 'My Materials', icon: FileText },
            { id: 'leaves', label: 'Academics Leave', icon: Calendar },
            { id: 'qr', label: 'Smart QR Pass', icon: QrCode }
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
                <span className="flex-1 truncate">{tab.label}</span>
                {tab.id === 'inbox' && myMails.length > 0 && (
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-white text-campus-accent' : 'bg-campus-accent text-white font-mono'}`}>
                    {myMails.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Tab Board content */}
      <div className="lg:col-span-3">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Top highlights cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="bg-campus-card border border-campus-border p-4.5 rounded-2xl shadow-campus-glow flex items-center gap-4 text-campus-text animate-fade-in">
                  <div className="p-3 bg-campus-bg text-campus-accent rounded-xl">
                    <CheckCircle className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-campus-muted block tracking-wide">Class Attendance</span>
                    <h2 className="text-xl font-bold font-mono text-campus-text">{computedAttendancePct}%</h2>
                    <span className="text-[10px] text-campus-muted font-medium">{presentCount}/{totalClasses} classes</span>
                  </div>
                </div>

                <div className="bg-campus-card border border-campus-border p-4.5 rounded-2xl shadow-campus-glow flex items-center gap-4 text-campus-text">
                  <div className="p-3 bg-campus-bg text-campus-accent rounded-xl">
                    <Sparkles className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-campus-muted block tracking-wide">Academic GPA</span>
                    <h2 className="text-xl font-bold font-mono text-campus-text">{currentStudent.gpa || "3.84"} GPA</h2>
                    <span className="text-[10px] text-campus-muted font-semibold">Syllabus Grade ledger</span>
                  </div>
                </div>

                <div className="bg-campus-card border border-campus-border p-4.5 rounded-2xl shadow-campus-glow flex items-center gap-4 text-campus-text">
                  <div className="p-3 bg-campus-bg text-campus-accent rounded-xl">
                    <Calendar className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-campus-muted block tracking-wide">Seminars Joined</span>
                    <h2 className="text-xl font-semibold font-mono text-campus-text">
                      {allEvents.filter(e => e.registeredStudents.includes(currentStudent.studentId)).length} slots
                    </h2>
                    <span className="text-[10px] text-campus-muted font-medium">{allEvents.length} webinars lists</span>
                  </div>
                </div>
              </div>

              {/* Profile Details section card */}
              <div className="bg-campus-card border border-campus-border rounded-2xl shadow-campus-glow overflow-hidden text-campus-text">
                <div className="border-b border-campus-border p-5 flex justify-between items-center bg-campus-bg/40">
                  <h3 className="font-semibold text-campus-text flex items-center gap-2">
                    <User className="w-5 h-5 text-campus-accent" />
                    Personal Student Information Profile
                  </h3>
                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="text-xs bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition select-none"
                  >
                    {isEditingProfile ? 'Close Editor' : 'Edit Contact & Biodata'}
                  </button>
                </div>

                <div className="p-6">
                  {isEditingProfile ? (
                    <form onSubmit={handleUpdateProfile} className="space-y-5 font-semibold text-slate-700">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-dashed dark:border-slate-805">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Full Legal Name</label>
                          <input 
                            type="text" 
                            value={profileName} 
                            onChange={(e) => setProfileName(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-medium"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Mobile / WhatsApp</label>
                          <input 
                            type="text" 
                            value={profileContact} 
                            onChange={(e) => setProfileContact(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-mono"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Subsidized Division</label>
                          <input 
                            type="text" 
                            value={profileDepartment} 
                            disabled
                            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-400 dark:text-slate-500 font-medium cursor-not-allowed"
                            required
                          />
                          <span className="text-[9px] text-amber-600 font-bold block mt-1">(Only edited by Faculty)</span>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Active Semester Term</label>
                          <input 
                            type="text" 
                            value={profileSemester} 
                            disabled
                            className="bg-slate-150 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-400 dark:text-slate-500 font-medium cursor-not-allowed"
                            required
                          />
                          <span className="text-[9px] text-amber-600 font-bold block mt-1">(Only edited by Faculty)</span>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">Date of Birth</label>
                          <input 
                            type="text" 
                            value={profileDob} 
                            onChange={(e) => setProfileDob(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-bold"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">Parent / Guardian Name</label>
                          <input 
                            type="text" 
                            value={profileGuardian} 
                            onChange={(e) => setProfileGuardian(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-medium"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">Blood Group</label>
                          <input 
                            type="text" 
                            value={profileBloodGroup} 
                            onChange={(e) => setProfileBloodGroup(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">Gender</label>
                          <input 
                            type="text" 
                            value={profileGender} 
                            onChange={(e) => setProfileGender(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-medium"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-4 block">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">Resident Home Address</label>
                          <input 
                            type="text" 
                            value={profileAddress} 
                            onChange={(e) => setProfileAddress(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-800 dark:text-slate-100 font-medium"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button 
                          type="submit"
                          className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl cursor-pointer transition select-none"
                        >
                          Save Profile & Sync DB
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-6">
                      {/* Flex side directories columns */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-medium">
                        {/* Column Left: Registration directory */}
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 border-b pb-1">Institutional Identification Card</h4>
                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Institution Registrar Name</span>
                              <p className="text-sm font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.name}</p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Active Division Spec</span>
                              <p className="text-sm font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.department}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Academic Roll ID</span>
                                <p className="text-sm font-mono font-bold text-amber-600 dark:text-amber-400 mt-1">{currentStudent.studentId}</p>
                              </div>
                              <div>
                               <span className="hidden">Assigned Semester</span>
                                <p className="text-sm font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.semester}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Institutional E-Mail</span>
                                <p className="text-sm font-mono text-slate-850 dark:text-slate-200 mt-1 truncate">{currentStudent.email}</p>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Contact Number</span>
                                <p className="text-sm font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.contact}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Column Right: Custom Biodata Profiles */}
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 border-b pb-1">Student Biodata Profile</h4>
                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Resident Home Address</span>
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-205 mt-1">{currentStudent.address || "720 University Ave, Palo Alto, CA"}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Date of Birth</span>
                                <p className="text-xs font-bold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.dob || "October 14, 2004"}</p>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Parent / Guardian</span>
                                <p className="text-xs font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.guardianName || "Mr. Joseph Vance"}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Blood Group</span>
                                <p className="text-xs font-black text-red-600 dark:text-red-400 mt-1">{currentStudent.bloodGroup || "A+"}</p>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Gender</span>
                                <p className="text-xs font-semibold text-slate-850 dark:text-slate-200 mt-1">{currentStudent.gender || "Female"}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Box: Grades Ledger removed */}
                    </div>
                  )}

                  {saveSuccess && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border border-amber-250 dark:border-amber-900/50 rounded-xl mt-4 text-xs font-bold leading-relaxed shadow-sm animate-pulse">
                      ✓ Student record and advanced biodata properties synchronized in the secure campus registry successfully!
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'timetable' && (
            <motion.div
              key="timetable"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-amber-500" />
                      Academic Lecture Timetable Track
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Dynamic class schedule matched with your active division</p>
                  </div>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-200/40 font-mono">
                    Dept: {currentStudent.department} — Semester {currentStudent.semester}
                  </span>
                </div>

                {/* Day/Date Selector */}
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Quick Filter as per Day / Date:</span>
                    {selectedTimetableDay !== 'All' && (
                      <button 
                        type="button" 
                        onClick={() => setSelectedTimetableDay('All')} 
                        className="text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
                      >
                        Reset to Weekly View
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2 p-1.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850">
                    {['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(d => {
                      const isSelected = selectedTimetableDay === d;
                      
                      // Compute date string for the week
                      const getDayDateString = (dayName: string) => {
                        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                        const targetIdx = daysOfWeek.indexOf(dayName);
                        if (targetIdx === -1) return '';
                        
                        const today = new Date();
                        const todayIdx = today.getDay();
                        
                        // Relative offset calculation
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
                          className={`flex-1 min-w-[85px] py-2 px-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer select-none text-center flex flex-col items-center justify-center ${
                            isSelected 
                              ? 'bg-amber-500 text-white shadow-xs' 
                              : 'bg-white dark:bg-slate-900 text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800'
                          }`}
                        >
                          <span className="font-sans text-[11px] font-bold">{d === 'All' ? 'All Week' : d}</span>
                          {dateStr && <span className={`text-[9px] font-mono mt-0.5 ${isSelected ? 'text-amber-100' : 'text-slate-400'}`}>{dateStr}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-1 mt-6 space-y-6">
                  {/* Calendar Days timelines */}
                  <div className="grid grid-cols-1 gap-6">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
                      .filter(day => selectedTimetableDay === 'All' || selectedTimetableDay === day)
                      .map(day => {
                        const dayLessons = allSchedules.filter(s => 
                          s.day === day && 
                          (s?.department || '').toLowerCase().trim() === (currentStudent?.department || '').toLowerCase().trim() &&
                          (s?.semester || '').toLowerCase().trim() === (currentStudent?.semester || '').toLowerCase().trim()
                        );

                      return (
                        <div key={day} className="bg-slate-50/50 dark:bg-slate-950/25 p-4 rounded-xl border border-slate-150 dark:border-slate-850/70">
                          <h4 className="text-sm font-extrabold text-amber-600 dark:text-amber-400 border-b dark:border-slate-800 pb-2 mb-3 flex items-center gap-2 uppercase tracking-wide">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            {day}
                          </h4>
                          
                          {dayLessons.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {dayLessons.map((lesson, idx) => (
                                <div key={lesson.id || idx} className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-3.5 rounded-xl shadow-sm hover:border-amber-500/20 dark:hover:border-amber-500/10 transition">
                                  <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200 line-clamp-1">{lesson.subject}</span>
                                    <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-mono font-bold shrink-0">{lesson.room}</span>
                                  </div>
                                  <div className="space-y-1.5 text-[11px] text-slate-500">
                                    <p className="flex items-center gap-1.5 font-medium">
                                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                      <span className="font-mono text-slate-600 dark:text-slate-350">{lesson.time}</span>
                                    </p>
                                    <p className="flex items-center gap-1.5 font-medium">
                                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                      <span>Lecturer: {lesson.professorName}</span>
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-450 italic py-2">No lecture modules slotted. Ideal window for guided library work, research portfolios, or asynchronous laboratories.</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'attendance' && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-campus-border">
                  <div>
                    <h3 className="font-semibold text-campus-text">Live Attendance Audit</h3>
                    <p className="text-xs text-campus-muted mt-0.5">Calculated tracking of lecture completions against registration calendars</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-slate-55 text-slate-850 dark:text-slate-100 bg-stone-150/50 dark:bg-stone-900 py-1 px-3 rounded-xl font-bold font-mono">
                      Calculated Attendance: {computedAttendancePct}%
                    </span>
                    <span className={`text-[11px] font-bold py-1 px-2.5 rounded-lg ${
                      computedAttendancePct >= 75 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {computedAttendancePct >= 75 ? 'Excellent' : 'Risk (Mandatory Threshold 75%)'}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Dynamic Weekly/Monthly Calculations and Summary Cards */}
                  {(() => {
                    const sortedAttendance = [...myAttendance].sort((a, b) => b.date.localeCompare(a.date));
                    const latestRecDateStr = sortedAttendance[0]?.date;
                    const latestRecDate = latestRecDateStr ? new Date(latestRecDateStr) : new Date();

                    // Last 7 days rollup
                    const weekAgoLimit = new Date(latestRecDate.getTime() - 7 * 24 * 60 * 60 * 1000);
                    const weeklyRecs = myAttendance.filter(r => new Date(r.date) >= weekAgoLimit);
                    const finalWeeklyRecs = weeklyRecs.length > 0 ? weeklyRecs : sortedAttendance.slice(0, 5);
                    const totalWeeklyClassesEffective = finalWeeklyRecs.length;
                    const presentWeeklyClassesEffective = finalWeeklyRecs.filter(r => r.status === 'Present').length;
                    const weeklyAttendancePct = totalWeeklyClassesEffective > 0 
                      ? Math.round((presentWeeklyClassesEffective / totalWeeklyClassesEffective) * 100) 
                      : 100;

                    // Last 30 days rollup
                    const monthAgoLimit = new Date(latestRecDate.getTime() - 30 * 24 * 60 * 60 * 1000);
                    const monthlyRecs = myAttendance.filter(r => new Date(r.date) >= monthAgoLimit);
                    const finalMonthlyRecs = monthlyRecs.length > 0 ? monthlyRecs : sortedAttendance.slice(0, 20);
                    const totalMonthlyClassesEffective = finalMonthlyRecs.length;
                    const presentMonthlyClassesEffective = finalMonthlyRecs.filter(r => r.status === 'Present').length;
                    const monthlyAttendancePct = totalMonthlyClassesEffective > 0 
                      ? Math.round((presentMonthlyClassesEffective / totalMonthlyClassesEffective) * 100) 
                      : 100;

                    const filteredAttendance = myAttendance.filter(r => 
                      !attendanceSubjectQuery || r.subject.toLowerCase().includes(attendanceSubjectQuery.toLowerCase())
                    );

                    return (
                      <>
                        {/* 3-Column KPI summary card widgets */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          {/* Weekly Summary Card */}
                          <div className="bg-campus-bg/40 border border-campus-border/60 p-4.5 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase text-campus-muted tracking-wider">Weekly Period Rollup</span>
                              <Calendar className="w-4.5 h-4.5 text-campus-accent opacity-80" />
                            </div>
                            <div className="mt-2.5">
                              <h3 className="text-2xl font-bold font-mono text-campus-text tracking-tight">
                                {weeklyAttendancePct}%
                              </h3>
                              <p className="text-xs text-campus-muted mt-0.5">
                                Total Days: <span className="font-extrabold font-mono text-campus-text">{presentWeeklyClassesEffective}</span> / {totalWeeklyClassesEffective} days
                              </p>
                            </div>
                            {/* Small mini progress bar */}
                            <div className="w-full bg-slate-200 dark:bg-stone-800 h-1 rounded-full mt-3 overflow-hidden">
                              <div 
                                className="bg-campus-accent h-full transition-all duration-500" 
                                style={{ width: `${weeklyAttendancePct}%` }}
                              />
                            </div>
                          </div>

                          {/* Monthly Summary Card */}
                          <div className="bg-campus-bg/40 border border-campus-border/60 p-4.5 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase text-campus-muted tracking-wider">Monthly Period Rollup</span>
                              <FileSpreadsheet className="w-4.5 h-4.5 text-campus-accent opacity-80" />
                            </div>
                            <div className="mt-2.5">
                              <h3 className="text-2xl font-bold font-mono text-campus-text tracking-tight">
                                {monthlyAttendancePct}%
                              </h3>
                              <p className="text-xs text-campus-muted mt-0.5">
                                Total Days: <span className="font-extrabold font-mono text-campus-text">{presentMonthlyClassesEffective}</span> / {totalMonthlyClassesEffective} days
                              </p>
                            </div>
                            {/* Small mini progress bar */}
                            <div className="w-full bg-slate-200 dark:bg-stone-800 h-1 rounded-full mt-3 overflow-hidden">
                              <div 
                                className="bg-campus-accent h-full transition-all duration-500" 
                                style={{ width: `${monthlyAttendancePct}%` }}
                              />
                            </div>
                          </div>

                          {/* Semester Aggregate Average Card */}
                          <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 p-4.5 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">Current Term Total</span>
                              <CheckCircle className="w-4.5 h-4.5 text-campus-accent" />
                            </div>
                            <div className="mt-2.5">
                              <h3 className="text-2xl font-bold font-mono text-campus-text tracking-tight">
                                {computedAttendancePct}%
                              </h3>
                              <p className="text-xs text-campus-muted mt-0.5">
                                Total Days: <span className="font-extrabold font-mono text-campus-text">{presentCount}</span> / {totalClasses} days
                              </p>
                            </div>
                            {/* Small mini progress bar */}
                            <div className="w-full bg-slate-200 dark:bg-stone-800 h-1 rounded-full mt-3 overflow-hidden">
                              <div 
                                className="bg-campus-accent h-full transition-all duration-500" 
                                style={{ width: `${computedAttendancePct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Daily Attendance Ledger Rows and Columns space saving Table */}
                        <div className="border border-campus-border/60 rounded-xl overflow-hidden bg-campus-bg/20">
                          <div className="p-4 border-b border-campus-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-campus-bg/40">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-campus-accent animate-pulse" />
                              <span className="text-xs font-extrabold font-mono uppercase tracking-wider text-campus-text">Daily Class-by-Class Attendance Ledger</span>
                            </div>
                            
                            {/* Filter input */}
                            <div className="relative w-full sm:w-64">
                              <input
                                type="text"
                                placeholder="Filter by subject..."
                                value={attendanceSubjectQuery}
                                onChange={(e) => setAttendanceSubjectQuery(e.target.value)}
                                className="w-full text-xs px-3 py-1.5 pl-8 bg-campus-card border border-campus-border rounded-lg text-campus-text placeholder-campus-muted focus:outline-none focus:ring-1 focus:ring-campus-accent focus:border-campus-accent"
                              />
                              <svg className="w-3.5 h-3.5 text-campus-muted absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                              </svg>
                            </div>
                          </div>

                          <div className="p-4 bg-campus-bg/20">
                            {(() => {
                              // Define past month status limit (30 Days)
                              const isWithinLastMonth = (dateStr: string) => {
                                const recDate = new Date(dateStr);
                                const diffTime = latestRecDate.getTime() - recDate.getTime();
                                const diffDays = diffTime / (1000 * 60 * 60 * 24);
                                return diffDays <= 30;
                              };

                              const recentAttendance = filteredAttendance.filter(r => isWithinLastMonth(r.date));
                              const olderAttendance = filteredAttendance.filter(r => !isWithinLastMonth(r.date));

                              return (
                                <div className="space-y-6">
                                  {/* Section 1: Recent Daily Attendance Table */}
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-3 px-1">
                                      <span className="w-2 h-2 rounded-full bg-campus-accent animate-pulse" />
                                      <h4 className="font-bold text-xs uppercase tracking-wider text-campus-text">Recent Monthly Attendance (Daily Table View)</h4>
                                      <span className="text-[10px] text-campus-muted font-medium ml-1">(Past 30 Days Logs)</span>
                                    </div>
                                    
                                    {recentAttendance.length > 0 ? (
                                      <div className="overflow-x-auto border border-campus-border rounded-xl bg-campus-card shadow-xs">
                                        <table className="w-full text-left border-collapse text-xs">
                                          <thead>
                                            <tr className="border-b border-campus-border bg-campus-bg/40 text-campus-accent font-black uppercase tracking-wider text-[10px]">
                                              <th className="p-3 pl-4">Date</th>
                                              <th className="p-3">Subject</th>
                                              <th className="p-3">Instructor</th>
                                              <th className="p-3 pr-4 text-right">Status</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-campus-border">
                                            {recentAttendance.map((record, index) => {
                                              const isPresent = record.status === 'Present';
                                              return (
                                                <tr key={record.id || index} className="hover:bg-campus-bg/25 transition-colors">
                                                  <td className="p-3 pl-4 font-mono font-bold text-campus-muted">{record.date}</td>
                                                  <td className="p-3 font-extrabold text-campus-text">{record.subject}</td>
                                                  <td className="p-3 text-campus-text/80 font-medium">{record.facultyName || "Apex Faculty Member"}</td>
                                                  <td className="p-3 pr-4 text-right">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono font-black text-[9px] uppercase tracking-wide ${
                                                      isPresent 
                                                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500' 
                                                        : 'bg-rose-500/10 border border-rose-500/20 text-rose-500'
                                                    }`}>
                                                      ● {record.status}
                                                    </span>
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    ) : (
                                      <div className="p-6 text-center text-campus-muted font-mono bg-campus-card rounded-xl border border-campus-border">
                                        No active daily logs registered within the past 30 days.
                                      </div>
                                    )}
                                  </div>

                                  {/* Section 2: Historical Archives Log (Grouped Percentages) */}
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-3 px-1">
                                      <span className="w-2 h-2 rounded-full bg-campus-muted" />
                                      <h4 className="font-bold text-xs uppercase tracking-wider text-campus-text font-mono">Historical Archive Logs (% Breakdown)</h4>
                                      <span className="text-[10px] text-campus-muted font-medium ml-1">(Older than 30 Days)</span>
                                    </div>

                                    {olderAttendance.length > 0 ? (
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                        {(() => {
                                          const groups: { [subject: string]: typeof olderAttendance } = {};
                                          olderAttendance.forEach(r => {
                                            if (!groups[r.subject]) {
                                              groups[r.subject] = [];
                                            }
                                            groups[r.subject].push(r);
                                          });

                                          return Object.entries(groups).map(([subj, recs]) => {
                                            const total = recs.length;
                                            const present = recs.filter(r => r.status === 'Present').length;
                                            const pct = Math.round((present / total) * 100);

                                            return (
                                              <div 
                                                key={subj}
                                                className="bg-campus-card border border-campus-border/60 hover:border-campus-accent rounded-xl p-3.5 flex items-center justify-between transition-all duration-150 shadow-xs"
                                              >
                                                <div className="truncate pr-4 flex-1">
                                                  <h5 className="font-extrabold text-xs text-campus-text truncate">{subj}</h5>
                                                  <p className="text-[10px] text-campus-muted mt-0.5">
                                                    Aggregated older runs: <span className="font-mono font-bold">{present}</span> / {total} days
                                                  </p>
                                                </div>
                                                <div className="flex flex-col items-end gap-0.5 shrink-0">
                                                  <span className={`text-[10px] font-black font-mono px-2 py-0.5 rounded border ${
                                                    pct >= 75 
                                                      ? 'bg-campus-accent/10 border-campus-accent/20 text-campus-accent' 
                                                      : 'bg-red-500/10 border border-red-500/20 text-red-400'
                                                  }`}>
                                                    {pct}%
                                                  </span>
                                                  <span className="text-[8px] font-mono text-campus-muted uppercase font-bold">attendance</span>
                                                </div>
                                              </div>
                                            );
                                          });
                                        })()}
                                      </div>
                                    ) : (
                                      <div className="p-6 text-center text-campus-muted font-mono bg-campus-card rounded-xl border border-campus-border">
                                        No legacy attendance registers exist inside directory logs.
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </>
                    );
                  })()}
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
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-campus-border">
                  <div>
                    <h3 className="font-semibold text-campus-text">Course Materials & Downloads</h3>
                    <p className="text-xs text-campus-muted mt-0.5">Faculty shared research slides, manuals, and homework worksheets</p>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Search material titles..."
                      value={materialSearch}
                      onChange={(e) => setMaterialSearch(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-250"
                    />
                    <select
                      value={selectedDeptFilter}
                      onChange={(e) => setSelectedDeptFilter(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-250"
                    >
                      <option value="All">All Departments</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Electronics Engineering">Electronics Engineering</option>
                      <option value="Applied Mathematics">Applied Mathematics</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowStuUploadForm(!showStuUploadForm)}
                      className="bg-campus-accent hover:bg-campus-accent-hover text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition shadow-xs cursor-pointer select-none"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      {showStuUploadForm ? "Close Uploader" : "Share Material"}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {showStuUploadForm && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-b border-campus-border"
                    >
                      <form onSubmit={handleStudentUploadNotes} className="p-4 space-y-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl m-4 border border-campus-border">
                        <div className="pb-2 border-b border-campus-border/60">
                          <h4 className="text-xs font-bold text-campus-text flex items-center gap-1.5">
                            <Upload className="w-4 h-4 text-campus-accent" />
                            Share Learning Material / Notes
                          </h4>
                          <p className="text-[10px] text-campus-muted mt-0.5">Contribute documents, cheatsheets, or previous exam solutions for your peer directory</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">Resource Title</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Midterm Cheat Sheet - Calculus III"
                              value={stuUploadTitle}
                              onChange={(e) => setStuUploadTitle(e.target.value)}
                              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">Subject Category</label>
                            <select
                              value={stuUploadSubject}
                              onChange={(e) => setStuUploadSubject(e.target.value)}
                              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 w-full text-xs text-slate-850 dark:text-slate-100 focus:outline-none font-bold"
                            >
                              <option value="Artificial Intelligence">Artificial Intelligence</option>
                              <option value="Advanced Databases">Advanced Databases</option>
                              <option value="Compiler Design">Compiler Design</option>
                              <option value="Digital Signals">Digital Signals</option>
                              <option value="Applied Mathematics">Applied Mathematics</option>
                            </select>
                          </div>
                        </div>

                        {/* File Upload drag-and-drop Area */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">Upload File Attachment</label>
                          <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-campus-accent/55 rounded-xl p-5 bg-white dark:bg-slate-950/40 text-center transition">
                            <Upload className="w-6 h-6 text-slate-400 mb-2 animate-bounce" />
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                              {stuUploadFileName ? `Selected: ${stuUploadFileName}` : "Drag & drop your files here, or click to browse"}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">Supports PDF, DOCX, PPTX (Max 25MB)</p>
                            
                            <label className="mt-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition select-none">
                              Select File
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setStuUploadFileName(file.name);
                                    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
                                    setStuUploadSize(`${sizeMB} MB`);
                                    if (!stuUploadTitle) {
                                      // Pre-fill clean title from file name
                                      const cleanName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                                      setStuUploadTitle(cleanName.replace(/[-_]/g, ' '));
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        {stuUploadFileName && (
                          <div className="grid grid-cols-2 gap-2 text-xs font-mono text-campus-muted">
                            <div>
                              <span className="font-sans block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Detected File Name</span>
                              <input
                                type="text"
                                required
                                value={stuUploadFileName}
                                onChange={(e) => setStuUploadFileName(e.target.value)}
                                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                              />
                            </div>
                            <div>
                              <span className="font-sans block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Estimated Size</span>
                              <input
                                type="text"
                                required
                                value={stuUploadSize}
                                onChange={(e) => setStuUploadSize(e.target.value)}
                                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end pt-1">
                          <button
                            type="submit"
                            disabled={isStuUploading}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-5 rounded-xl transition cursor-pointer"
                          >
                            {isStuUploading ? "Sharing with peers..." : "Publish to Library"}
                          </button>
                        </div>

                        {stuUploadSuccess && (
                          <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl text-xs font-semibold">
                            ✓ E-Learning material published successfully! Your fellow students will see it in their directory.
                          </div>
                        )}
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="p-4 space-y-4">
                  {allMaterials
                    .filter(m => {
                      const matchesSearch = (m?.title || '').toLowerCase().includes((materialSearch || '').toLowerCase()) || (m?.subject || '').toLowerCase().includes((materialSearch || '').toLowerCase());
                      const matchesDept = selectedDeptFilter === 'All' || m.department === selectedDeptFilter;
                      return matchesSearch && matchesDept;
                    })
                    .map((m) => (
                      <div 
                        key={m.id}
                        className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:shadow-xs transition"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-xl shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{m.title}</h4>
                            <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-450 mt-1 font-medium">
                              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-400 font-bold">{m.subject}</span>
                              <span className="text-slate-400">•</span>
                              <span>Uploaded by {m.uploadedBy.toLowerCase().includes('student') ? m.uploadedBy : (m.uploadedBy.startsWith('Prof') ? m.uploadedBy : `Prof. ${m.uploadedBy}`)}</span>
                              <span className="text-slate-405">•</span>
                              <span>Size: {m.fileSize}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-auto sm:ml-0 shrink-0">
                          <button
                            onClick={() => handleDownloadMaterial(m.id, m.fileName)}
                            disabled={downloadingId === m.id}
                            className="bg-amber-600 hover:bg-amber-700 disabled:bg-amber-800 text-white rounded-xl px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                          >
                            {downloadingId === m.id ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <Download className="w-3.5 h-3.5" />
                                Get File ({m.downloadCount} pulls)
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteMaterial(m.id)}
                            className="p-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl transition cursor-pointer"
                            title="Delete Material"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                  {allMaterials.length === 0 && (
                    <div className="p-12 text-center text-slate-400">
                      No materials online yet for your selection.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'qr' && (
            <motion.div
              key="qr"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text text-center max-w-xl mx-auto">
                <div className="space-y-2 mb-6">
                  <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center mx-auto">
                    <QrCode className="w-5 h-5 animate-pulse" />
                  </div>
                  <h3 className="font-semibold text-campus-text">Smart QR Attendance Validation</h3>
                  <p className="text-xs text-campus-muted max-w-sm mx-auto">Skip traditional check-ins. Launch active QR code scanner and check-in to today lectures in one-click.</p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center space-y-4">
                  <div className="relative w-48 h-48 bg-slate-900 rounded-2xl border-2 border-amber-500 flex items-center justify-center overflow-hidden shadow-inner font-bold">
                    {/* Camera view simulation or scanning bar animation */}
                    {isScanning ? (
                      <>
                        <div className="absolute inset-0 bg-amber-500/10" />
                        <div className="absolute left-0 right-0 w-full bg-amber-400 h-1.5 top-0 animate-[bounce_2s_infinite]" />
                        <QrCode className="w-24 h-24 text-amber-400 opacity-60 animate-pulse" />
                      </>
                    ) : (
                      <QrCode className="w-24 h-24 text-amber-500" />
                    )}
                  </div>

                  <div className="w-full">
                    <label className="text-[10px] text-slate-450 uppercase font-black tracking-widest block mb-1">Target Check-In Course</label>
                    <select
                      value={scanSubject}
                      onChange={(e) => setScanSubject(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 dark:text-slate-350 focus:outline-none w-full shadow-xs"
                    >
                      <option value="Artificial Intelligence">Artificial Intelligence (Lab 3)</option>
                      <option value="Advanced Databases">Advanced Databases (Classroom 4B)</option>
                      <option value="Compiler Design">Compiler Design (Main Aud-2)</option>
                    </select>
                  </div>

                  <button
                    onClick={handleSimulateQrScan}
                    disabled={isScanning}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer w-full select-none"
                  >
                    {isScanning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Focusing Lens & Scan Check-In...
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4 h-4" />
                        Simulate Scan Broadcaster QR
                      </>
                    )}
                  </button>
                </div>

                {scanResult && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-5 p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border border-amber-200 relative overflow-hidden rounded-2xl font-bold"
                  >
                    <div className="flex gap-2.5 items-center justify-center font-bold text-xs">
                      <Check className="w-4 h-4 text-amber-600" />
                      {scanResult}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}



          {activeTab === 'leaves' && (
            <motion.div
              key="student-leaves"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Leave form */}
                <div className="md:col-span-1 bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text self-start">
                  <h3 className="font-bold text-campus-text flex items-center gap-2 pb-3 border-b border-campus-border mb-4">
                    <Calendar className="w-5 h-5 text-campus-accent" />
                    Submit Leave Request
                  </h3>

                  <form onSubmit={handleStuSendLeave} className="space-y-3">
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Reason Category / Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Family Emergency / Medical Sick Leave"
                        value={stuLeaveSubject}
                        onChange={(e) => setStuLeaveSubject(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 w-full text-xs font-semibold text-slate-855"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Start Date</label>
                        <input
                          type="date"
                          required
                          value={stuLeaveStart}
                          onChange={(e) => setStuLeaveStart(e.target.value)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-205 rounded-xl p-1.5 w-full text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">End Date</label>
                        <input
                          type="date"
                          required
                          value={stuLeaveEnd}
                          onChange={(e) => setStuLeaveEnd(e.target.value)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-205 rounded-xl p-1.5 w-full text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Detailed Explanation</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Explain reason for missing lectures & lab tests..."
                        value={stuLeaveReason}
                        onChange={(e) => setStuLeaveReason(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2.5 w-full text-xs"
                      ></textarea>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Supporting Document / Proof File</label>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-slate-250 hover:border-campus-accent/55 dark:border-slate-800 rounded-xl cursor-pointer text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition">
                          <Upload className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-[11px] font-bold">
                            {stuLeaveAttachmentName ? "Change Document" : "Attach File"}
                          </span>
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setStuLeaveAttachmentName(file.name);
                              }
                            }}
                          />
                        </label>
                        {stuLeaveAttachmentName && (
                          <button
                            type="button"
                            onClick={() => setStuLeaveAttachmentName('')}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition cursor-pointer"
                            title="Remove attachment"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      {stuLeaveAttachmentName && (
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 truncate">
                          ✓ Attached: {stuLeaveAttachmentName}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isStuSubmittingLeave}
                      className="bg-campus-accent hover:bg-campus-accent-hover text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer w-full transition shadow-sm"
                    >
                      {isStuSubmittingLeave ? "Submitting Request..." : "File Leave Application"}
                    </button>

                    {stuLeaveSuccess && (
                      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl text-xs font-semibold mt-2">
                        ✓ Leave filed successfully! Sent to Department Faculty for review.
                      </div>
                    )}
                  </form>
                </div>

                {/* Patient status logs */}
                <div className="md:col-span-2 bg-campus-card border border-campus-border p-5 rounded-2xl shadow-campus-glow text-campus-text">
                  <h3 className="font-bold text-campus-text block pb-3 border-b border-campus-border mb-4">
                    Your Leave Applications
                  </h3>

                  <div className="space-y-3">
                    {allLeaves.filter(lv => lv.applicantId === currentStudent.studentId).length === 0 ? (
                      <p className="text-stone-400 italic text-xs text-center py-10">No leaves submitted under current profile.</p>
                    ) : (
                      allLeaves.filter(lv => lv.applicantId === currentStudent.studentId).map((lv, idx) => (
                        <div key={idx} className="border border-slate-150 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-950 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-xs text-slate-800 dark:text-slate-205">{lv.subject}</h4>
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              lv.status === 'Approved' 
                                ? 'bg-emerald-50 text-emerald-700 font-bold' 
                                : lv.status === 'Rejected'
                                ? 'bg-red-50 text-red-700 font-bold'
                                : 'bg-amber-50 text-amber-700 animate-pulse font-bold'
                            }`}>
                              {lv.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-550 dark:text-slate-400 font-medium">{lv.reason}</p>
                          <div className="flex items-center justify-between text-[10px] text-stone-400 font-bold font-mono">
                            <span>DURATION: {lv.startDate} to {lv.endDate}</span>
                            <span>DIVISION: {lv.department}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}


        </AnimatePresence>
      </div>
    </div>
  );
}
