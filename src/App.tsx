import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Sun, Moon, RefreshCw, Volume2, UserCheck, 
  Sparkles, CheckCircle, HelpCircle, LayoutDashboard, Database, AlertTriangle, Shield, Lock,
  Palette, Search, Check, Eye, EyeOff, LogOut, User, Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DashboardAdmin from './components/DashboardAdmin';
import DashboardStudent from './components/DashboardStudent';
import DashboardFaculty from './components/DashboardFaculty';
import { Student, Faculty, Department, Complaint, Announcement, CourseMaterial, MailNotification, AttendanceRecord, CampusEvent, LeaveRequest } from './types';
import StationeryBackground from './components/StationeryBackground';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currentTheme, setCurrentTheme] = useState<'ivory' | 'lavender' | 'mint' | 'rose' | 'apricot' | 'charcoal' | 'sapphire' | 'emerald' | 'ruby' | 'amethyst'>(() => {
    return (localStorage.getItem('campus_theme') as any) || 'ivory';
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  // Authentication & Session management
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'faculty' | 'student'>('student');
  const [activeUserEmail, setActiveUserEmail] = useState('sophia.patel@apex.edu');

  // Login credentials states
  const [loginRole, setLoginRole] = useState<'admin' | 'faculty' | 'student'>('student');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Persist session across loads
  useEffect(() => {
    const savedSession = sessionStorage.getItem('campus_session');
    if (savedSession) {
      try {
        const { role, email } = JSON.parse(savedSession);
        setCurrentUserRole(role);
        setActiveUserEmail(email);
        setIsLoggedIn(true);
      } catch (err) {
        console.error("Session restoration failed:", err);
      }
    }
  }, []);

  // Quick impersonator search states
  const [showStudentSearch, setShowStudentSearch] = useState(false);
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [showFacultySearch, setShowFacultySearch] = useState(false);
  const [facultySearchQuery, setFacultySearchQuery] = useState('');

  // Synchronized databases datasets
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [allFaculty, setAllFaculty] = useState<Faculty[]>([]);
  const [allDepartments, setAllDepartments] = useState<Department[]>([]);
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [allAnnouncements, setAllAnnouncements] = useState<Announcement[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceRecord[]>([]);
  const [allMaterials, setAllMaterials] = useState<CourseMaterial[]>([]);
  const [allMails, setAllMails] = useState<MailNotification[]>([]);
  const [allEvents, setAllEvents] = useState<CampusEvent[]>([]);
  const [allSchedules, setAllSchedules] = useState<any[]>([]);
  const [allLeaves, setAllLeaves] = useState<LeaveRequest[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);

  // Auto-set first emails when roles or datasets change
  useEffect(() => {
    if (loginRole === 'student' && allStudents.length > 0) {
      setLoginEmail(allStudents[0].email);
    } else if (loginRole === 'faculty' && allFaculty.length > 0) {
      setLoginEmail(allFaculty[0].email);
    } else if (loginRole === 'admin') {
      setLoginEmail('admin@apex.edu');
    }
    setLoginError('');
  }, [loginRole, allStudents, allFaculty]);

  // Unified authentication submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    setTimeout(() => {
      let isValid = false;
      let errorMsg = '';
      const sanitizedPass = loginPassword.trim();

      if (loginRole === 'admin') {
        if (sanitizedPass === 'admin') {
          isValid = true;
        } else {
          errorMsg = 'Access Denied: Invalid HOD passcode.';
        }
      } else if (loginRole === 'faculty') {
        const foundFaculty = allFaculty.find((f: any) => (f?.email || '').toLowerCase() === loginEmail.toLowerCase());
        const facultyCustomPass = foundFaculty?.password;
        if (
          sanitizedPass.toLowerCase() === 'faculty' || 
          (facultyCustomPass && sanitizedPass.toLowerCase() === facultyCustomPass.toLowerCase())
        ) {
          isValid = true;
        } else {
          errorMsg = 'Access Denied: Invalid Faculty passcode.';
        }
      } else if (loginRole === 'student') {
        const foundStudent = allStudents.find((s: any) => (s?.email || '').toLowerCase() === loginEmail.toLowerCase());
        const studentCustomPass = foundStudent?.password;
        if (
          sanitizedPass.toLowerCase() === 'student' || 
          (studentCustomPass && sanitizedPass.toLowerCase() === studentCustomPass.toLowerCase())
        ) {
          isValid = true;
        } else {
          errorMsg = 'Access Denied: Invalid Student passcode.';
        }
      }

      if (isValid) {
        const emailToUse = loginRole === 'admin' ? 'admin@apex.edu' : loginEmail;
        setCurrentUserRole(loginRole);
        setActiveUserEmail(emailToUse);
        setIsLoggedIn(true);
        sessionStorage.setItem('campus_session', JSON.stringify({ role: loginRole, email: emailToUse }));
        setLoginPassword('');
      } else {
        setLoginError(errorMsg);
      }
      setIsLoggingIn(false);
    }, 450); // Fluid, natural security check timer
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('campus_session');
    setLoginPassword('');
  };

  // Sync state from server REST API
  const refreshCampusData = async () => {
    try {
      const res = await fetch('/api/campus/overview');
      if (!res.ok) {
        throw new Error('Database server connectivity suspended.');
      }
      const data = await res.json();
      
      const students = data.students || [];
      const faculty = data.faculty || [];
      setAllStudents(students);
      setAllFaculty(faculty);
      
      if (students.length > 0 && !loginEmail) {
        setLoginEmail(students[0].email);
      }
      
      setAllDepartments(data.departments || []);
      setAllComplaints(data.complaints || []);
      setAllAnnouncements(data.announcements || []);
      setAllAttendance(data.attendance || []);
      setAllMaterials(data.materials || []);
      setAllMails(data.mails || []);
      setAllEvents(data.events || []);
      setAllSchedules(data.schedules || []);
      setAllLeaves(data.leaves || []);
      setErrorState(null);
    } catch (err: any) {
      console.error(err);
      setErrorState(err.message || 'Connecting to full-stack Express API failed.');
    } finally {
      setLoading(false);
    }
  };
  // Synchronize on load and interval rules
  useEffect(() => {
    refreshCampusData();
    const interval = setInterval(refreshCampusData, 60000); // 1 min sync interval
    return () => clearInterval(interval);
  }, []);

  // Synchronically connect selected theme to document's state attributes & local persistence
  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme', currentTheme);
    localStorage.setItem('campus_theme', currentTheme);
    
    if (currentTheme === 'charcoal' || currentTheme === 'sapphire' || currentTheme === 'emerald' || currentTheme === 'ruby' || currentTheme === 'amethyst') {
      root.classList.add('dark');
      setTheme('dark');
    } else {
      root.classList.remove('dark');
      setTheme('light');
    }
  }, [currentTheme]);

  // Find currently impersonated Student or Faculty profile details safely
  const findCurrentStudentProfile = (): Student => {
    return allStudents.find(s => (s?.email || '').toLowerCase() === (activeUserEmail || '').toLowerCase()) || {
      userId: 'u-std-default',
      studentId: 'APEX2026-042',
      rollNo: 'APEX2026-042',
      name: 'Sophia Patel',
      email: 'sophia.patel@apex.edu',
      department: 'Computer Science',
      semester: '6th Semester',
      contact: '+1 (555) 321-4567',
      attendancePct: 88,
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80"
    };
  };

  const findCurrentFacultyProfile = (): Faculty => {
    return allFaculty.find(f => (f?.email || '').toLowerCase() === (activeUserEmail || '').toLowerCase()) || {
      userId: 'u-fac',
      facultyId: 'FAC-102',
      name: 'Dr. Sarah Jenkins',
      email: 'sarah.jenkins@apex.edu',
      department: 'Computer Science',
      designation: 'Professor',
      contact: '+1 (555) 234-5678',
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80"
    };
  };

  return (
    <div className="min-h-screen bg-campus-bg text-campus-text flex flex-col font-sans transition-all duration-300 relative">
      {/* Stationery floating academic animation backdrop */}
      <StationeryBackground />

      {/* Global Security status / Active Session Bar */}
      {isLoggedIn && (
        <div className="bg-campus-card border-b border-campus-border px-4 py-3 relative z-50 select-none backdrop-blur-md shadow-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            
            {/* Logged in User Badge Card */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[10px] font-bold text-stone-500 dark:text-stone-450 font-mono tracking-wider uppercase">Active Session:</span>
              <div className="flex items-center gap-2 bg-campus-bg/80 border border-campus-border px-3 py-1 rounded-xl">
                {currentUserRole === 'admin' ? (
                  <div className="w-6 h-6 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                    <Shield className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                ) : (
                  <img
                    src={currentUserRole === 'student' ? findCurrentStudentProfile().avatarUrl : findCurrentFacultyProfile().avatarUrl}
                    alt=""
                    className="w-6 h-6 rounded-lg object-cover ring-1 ring-campus-border"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="text-left">
                  <div className="text-[11px] font-black leading-none text-campus-text">
                    {currentUserRole === 'admin' ? 'Head of Department (HOD)' : currentUserRole === 'student' ? findCurrentStudentProfile().name : findCurrentFacultyProfile().name}
                  </div>
                  <div className="text-[8px] font-mono text-campus-muted leading-none mt-0.5">
                    {currentUserRole === 'admin' ? 'hod@gmail.com' : activeUserEmail}
                  </div>
                </div>
              </div>
              <span className="text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full bg-campus-accent/10 text-campus-accent font-mono tracking-wide">
                {currentUserRole === 'admin' ? 'HOD' : currentUserRole}
              </span>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 hover:border-red-300 dark:border-red-950/40 dark:hover:border-red-900 text-red-650 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/10 text-[11px] font-bold transition cursor-pointer shadow-2xs"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Campus header bar */}
      <header className="bg-campus-card border-b border-campus-border px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 shadow-xs relative z-30 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-campus-accent rounded-full text-white shadow-md shrink-0 transition-all duration-300">
            <GraduationCap className="w-6 h-6 animate-pulse text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl text-stone-900 dark:text-stone-50 tracking-tight">
              Smart Campus Hub
            </h1>
            <p className="text-[10px] text-campus-muted font-mono leading-none mt-0.5">SCMS System Gateway</p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto relative z-50">
          <span className="text-[9px] font-mono text-stone-400 font-bold hidden lg:inline animate-pulse">
            System Synchronized • UTC live
          </span>

          <button
            onClick={refreshCampusData}
            title="Force metrics database synchronization"
            className="p-2 hover:bg-stone-100 dark:hover:bg-stone-850 text-stone-800 dark:text-[#a8a29e] rounded-xl cursor-pointer active:scale-95 transition select-none border border-stone-200 dark:border-stone-800 shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Theme Selector */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-campus-card hover:bg-stone-100 dark:hover:bg-stone-850 text-campus-accent border border-campus-border rounded-xl text-xs font-bold transition-all duration-300 select-none cursor-pointer shadow-xs active:scale-95 shrink-0"
            >
              <Palette className="w-4 h-4 text-campus-accent animate-bounce shrink-0" style={{ animationDuration: '3s' }} />
              <span className="capitalize">{currentTheme} Theme</span>
            </button>

            <AnimatePresence>
              {showThemeMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowThemeMenu(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-64 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl shadow-xl z-50 p-3.5 text-left"
                  >
                    <h4 className="text-[9px] font-mono tracking-wider text-stone-400 dark:text-stone-500 uppercase font-black mb-2.5 pb-1 border-b border-stone-100 dark:border-stone-900">
                      Light Pastel Palettes
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-1.5 mb-3.5">
                      {[
                        { id: 'ivory', name: 'Classic Ivory', colorBg: '#faf3ea', colorDot: '#8f5a1a', desc: 'Soft cream & gold accents' },
                        { id: 'lavender', name: 'Pastel Lavender', colorBg: '#f5f0fb', colorDot: '#7c3aed', desc: 'Elegant lilac & violet hues' },
                        { id: 'mint', name: 'Pastel Mint', colorBg: '#eff7f2', colorDot: '#059669', desc: 'Fresh morning tea & emerald' },
                        { id: 'rose', name: 'Pastel Rose', colorBg: '#fcf1f3', colorDot: '#db2777', desc: 'Romantic strawberry cream' },
                        { id: 'apricot', name: 'Pastel Apricot', colorBg: '#f9f2eb', colorDot: '#d95d16', desc: 'Warm sunset peach & orange' },
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => {
                            setCurrentTheme(t.id as any);
                            setShowThemeMenu(false);
                          }}
                          className={`w-full flex items-center gap-2 p-1.5 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-900 text-left transition cursor-pointer text-xs ${
                            currentTheme === t.id ? 'bg-stone-100 dark:bg-stone-900 border-l-2 border-campus-accent font-extrabold text-stone-950 dark:text-stone-50' : 'text-stone-700 dark:text-stone-300'
                          }`}
                        >
                          <span 
                            className="w-5 h-5 rounded-lg border border-stone-200 dark:border-stone-800 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: t.colorBg }}
                          >
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.colorDot }} />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-extrabold flex items-center justify-between text-[11px]">
                              <span className="truncate">{t.name}</span>
                              {currentTheme === t.id && <Check className="w-3 h-3 text-campus-accent" />}
                            </div>
                            <span className="text-[8px] text-stone-400 dark:text-stone-500 block truncate leading-none mt-0.5">{t.desc}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <h4 className="text-[9px] font-mono tracking-wider text-stone-400 dark:text-stone-500 uppercase font-black mb-2.5 pb-1 border-b border-stone-100 dark:border-stone-900">
                      Midnight Study Presets
                    </h4>
                    <div className="grid grid-cols-1 gap-1.5">
                      {[
                        { id: 'charcoal', name: 'Dark Charcoal', colorBg: '#0f0e0d', colorDot: '#f59e0b', desc: 'Deep scholastic nighttime study' },
                        { id: 'sapphire', name: 'Midnight Sapphire', colorBg: '#090d16', colorDot: '#3b82f6', desc: 'Sleek high-tech dark blue' },
                        { id: 'emerald', name: 'Forest Emerald', colorBg: '#06100c', colorDot: '#10b981', desc: 'Organic nighttime garden teal' },
                        { id: 'ruby', name: 'Crimson Ruby', colorBg: '#140b0d', colorDot: '#f43f5e', desc: 'Warm ambient scholastic burgundy' },
                        { id: 'amethyst', name: 'Amethyst Evening', colorBg: '#11091a', colorDot: '#a855f7', desc: 'Sensory twilight plum purple' },
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => {
                            setCurrentTheme(t.id as any);
                            setShowThemeMenu(false);
                          }}
                          className={`w-full flex items-center gap-2 p-1.5 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-900 text-left transition cursor-pointer text-xs ${
                            currentTheme === t.id ? 'bg-stone-100 dark:bg-stone-900 border-l-2 border-campus-accent font-extrabold text-stone-950 dark:text-stone-50' : 'text-stone-700 dark:text-stone-300'
                          }`}
                        >
                          <span 
                            className="w-5 h-5 rounded-lg border border-stone-200 dark:border-stone-800 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: t.colorBg }}
                          >
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.colorDot }} />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-extrabold flex items-center justify-between text-[11px]">
                              <span className="truncate">{t.name}</span>
                              {currentTheme === t.id && <Check className="w-3 h-3 text-campus-accent" />}
                            </div>
                            <span className="text-[8px] text-stone-400 dark:text-stone-500 block truncate leading-none mt-0.5">{t.desc}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 overflow-y-auto p-6 max-w-7xl w-full mx-auto relative z-10">
        {errorState && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-2xl flex items-start gap-3 text-sm text-red-800 dark:text-red-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
            <div>
              <h4 className="font-bold">Database Sync Warning</h4>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errorState}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
            <RefreshCw className="w-10 h-10 text-campus-accent animate-spin" />
            <span className="text-sm text-campus-muted font-bold tracking-tight">Establishing credentials network handshake...</span>
          </div>
        ) : !isLoggedIn ? (
          // --- STUNNING HIGH-SECURITY GATEWAY LOGIN CARD ---
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto my-12"
          >
            <div className="bg-campus-card border border-campus-border p-8 rounded-3xl shadow-xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-campus-accent to-amber-500" />
              
              <div className="text-center space-y-3">
                <div className="p-4 bg-campus-accent/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center border border-campus-accent/20 shadow-inner">
                  <Shield className="w-10 h-10 text-campus-accent" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-stone-900 dark:text-stone-50 uppercase tracking-tight">Institutional Access Gateway</h3>
                  <p className="text-xs text-campus-muted mt-1 leading-relaxed font-semibold">
                    Please select your identity role and verify security passcode.
                  </p>
                </div>
              </div>

              {/* Secure Role Selector Tabs */}
              <div className="grid grid-cols-3 gap-1 bg-campus-bg/80 border border-campus-border p-1 rounded-xl">
                {[
                  { id: 'student', label: '🎓 Student' },
                  { id: 'faculty', label: '👨‍🏫 Faculty' },
                  { id: 'admin', label: '🔐 HOD' }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setLoginRole(r.id as any)}
                    className={`cursor-pointer py-2 text-[10px] font-black rounded-lg text-center transition-all duration-300 ${
                      loginRole === r.id 
                        ? 'bg-campus-accent text-white shadow-md font-extrabold' 
                        : 'text-campus-muted hover:text-campus-text hover:bg-campus-bg/30'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Secure Credentials Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Profile selection dropdown depending on role */}
                {loginRole === 'student' && allStudents.length > 0 && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-campus-muted block uppercase font-mono tracking-wider">Select Student Profile</label>
                    <div className="relative">
                      <div className="flex gap-1.5 items-center">
                        <select
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="bg-campus-bg border border-campus-border rounded-xl p-3 flex-1 text-xs text-campus-text outline-none focus:ring-1 focus:ring-campus-accent font-bold"
                        >
                          {allStudents
                            .filter(s => 
                              !studentSearchQuery ||
                              s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                              s.studentId.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                              s.department.toLowerCase().includes(studentSearchQuery.toLowerCase())
                            )
                            .map(s => (
                              <option key={s.studentId} value={s.email}>
                                {s.name} ({s.studentId} • {s.department})
                              </option>
                            ))
                          }
                        </select>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setShowStudentSearch(!showStudentSearch);
                            setStudentSearchQuery('');
                          }}
                          className="p-3 bg-campus-bg border border-campus-border hover:bg-stone-50 dark:hover:bg-stone-900 rounded-xl text-campus-accent transition cursor-pointer flex items-center justify-center shrink-0 shadow-2xs"
                          title="Search student profiles"
                        >
                          <Search className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Popover with Live Search Results */}
                      <AnimatePresence>
                        {showStudentSearch && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowStudentSearch(false)} />
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute right-0 left-0 mt-2 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl shadow-xl z-50 p-3 text-left max-h-72 flex flex-col"
                            >
                              <div className="flex items-center gap-1.5 bg-stone-50 dark:bg-stone-900 px-2.5 py-2 rounded-xl border border-stone-150 dark:border-stone-800 mb-2.5">
                                <Search className="w-4 h-4 text-stone-400 shrink-0" />
                                <input
                                  type="text"
                                  placeholder="Type to search students..."
                                  value={studentSearchQuery}
                                  onChange={(e) => setStudentSearchQuery(e.target.value)}
                                  className="bg-transparent border-none text-xs w-full focus:outline-none focus:ring-0 text-stone-800 dark:text-stone-100 placeholder-stone-400 font-semibold"
                                  autoFocus
                                />
                              </div>

                              <div className="overflow-y-auto space-y-1.5 flex-1 max-h-48 scrollbar-thin">
                                {allStudents
                                  .filter(s =>
                                    s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                                    s.studentId.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                                    s.department.toLowerCase().includes(studentSearchQuery.toLowerCase())
                                  )
                                  .map(s => (
                                    <button
                                      key={s.studentId}
                                      type="button"
                                      onClick={() => {
                                        setLoginEmail(s.email);
                                        setShowStudentSearch(false);
                                      }}
                                      className={`w-full text-left p-2 rounded-xl hover:bg-campus-bg/40 flex items-center gap-2 transition cursor-pointer text-xs ${
                                        loginEmail === s.email ? 'bg-campus-accent/10 text-campus-text border-l-2 border-campus-accent font-extrabold' : 'text-campus-text'
                                      }`}
                                    >
                                      <img
                                        src={s.avatarUrl || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&fit=crop"}
                                        alt=""
                                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-stone-200 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="truncate flex-1">
                                        <div className="font-extrabold truncate text-campus-text">{s.name}</div>
                                        <div className="text-[10px] text-campus-muted truncate font-mono">{s.studentId} • {s.department}</div>
                                      </div>
                                    </button>
                                  ))}
                                {allStudents.filter(s =>
                                  s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                                  s.studentId.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                                  s.department.toLowerCase().includes(studentSearchQuery.toLowerCase())
                                ).length === 0 && (
                                  <div className="text-[11px] text-center py-4 text-stone-400 dark:text-stone-500 italic">No students match your search</div>
                                )}
                              </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {loginRole === 'faculty' && allFaculty.length > 0 && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-campus-muted block uppercase font-mono tracking-wider">Select Faculty Profile</label>
                    <div className="relative">
                      <div className="flex gap-1.5 items-center">
                        <select
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="bg-campus-bg border border-campus-border rounded-xl p-3 flex-1 text-xs text-campus-text outline-none focus:ring-1 focus:ring-campus-accent font-bold"
                        >
                          {allFaculty
                            .filter(f => 
                              !facultySearchQuery ||
                              f.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                              f.facultyId.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                              f.department.toLowerCase().includes(facultySearchQuery.toLowerCase())
                            )
                            .map(f => (
                              <option key={f.facultyId} value={f.email}>
                                {f.name} ({f.facultyId} • {f.department})
                              </option>
                            ))
                          }
                        </select>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setShowFacultySearch(!showFacultySearch);
                            setFacultySearchQuery('');
                          }}
                          className="p-3 bg-campus-bg border border-campus-border hover:bg-stone-50 dark:hover:bg-stone-900 rounded-xl text-campus-accent transition cursor-pointer flex items-center justify-center shrink-0 shadow-2xs"
                          title="Search faculty profiles"
                        >
                          <Search className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Popover with Live Search Results */}
                      <AnimatePresence>
                        {showFacultySearch && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowFacultySearch(false)} />
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute right-0 left-0 mt-2 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl shadow-xl z-50 p-3 text-left max-h-72 flex flex-col"
                            >
                              <div className="flex items-center gap-1.5 bg-stone-50 dark:bg-stone-900 px-2.5 py-2 rounded-xl border border-stone-150 dark:border-stone-800 mb-2.5">
                                <Search className="w-4 h-4 text-stone-400 shrink-0" />
                                <input
                                  type="text"
                                  placeholder="Type to search faculty..."
                                  value={facultySearchQuery}
                                  onChange={(e) => setFacultySearchQuery(e.target.value)}
                                  className="bg-transparent border-none text-xs w-full focus:outline-none focus:ring-0 text-stone-800 dark:text-stone-100 placeholder-stone-400 font-semibold"
                                  autoFocus
                                />
                              </div>

                              <div className="overflow-y-auto space-y-1.5 flex-1 max-h-48 scrollbar-thin">
                                {allFaculty
                                  .filter(f =>
                                    f.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                                    f.facultyId.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                                    f.department.toLowerCase().includes(facultySearchQuery.toLowerCase())
                                  )
                                  .map(f => (
                                    <button
                                      key={f.facultyId}
                                      type="button"
                                      onClick={() => {
                                        setLoginEmail(f.email);
                                        setShowFacultySearch(false);
                                      }}
                                      className={`w-full text-left p-2 rounded-xl hover:bg-campus-bg/40 flex items-center gap-2 transition cursor-pointer text-xs ${
                                        loginEmail === f.email ? 'bg-campus-accent/10 text-campus-text border-l-2 border-campus-accent font-extrabold' : 'text-campus-text'
                                      }`}
                                    >
                                      <img
                                        src={f.avatarUrl || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&fit=crop"}
                                        alt=""
                                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-stone-200 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="truncate flex-1">
                                        <div className="font-extrabold truncate text-campus-text">{f.name}</div>
                                        <div className="text-[10px] text-campus-muted truncate font-mono">{f.facultyId} • {f.department}</div>
                                      </div>
                                    </button>
                                  ))}
                                {allFaculty.filter(f =>
                                  f.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                                  f.facultyId.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
                                  f.department.toLowerCase().includes(facultySearchQuery.toLowerCase())
                                ).length === 0 && (
                                  <div className="text-[11px] text-center py-4 text-stone-400 dark:text-stone-500 italic">No faculty match your search</div>
                                )}
                              </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {loginRole === 'admin' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-campus-muted block uppercase font-mono tracking-wider">Head of Department (HOD) Email</label>
                    <input
                      type="email"
                      disabled
                      value="hod@gmail.com"
                      className="bg-campus-bg/50 border border-campus-border rounded-xl p-3 w-full text-xs text-campus-muted font-bold font-mono outline-none cursor-not-allowed"
                    />
                  </div>
                )}

                {/* Password input block */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-campus-muted block uppercase font-mono tracking-wider">Security Passcode</label>
                  <div className="relative">
                    <input 
                      type={showLoginPassword ? "text" : "password"}
                      placeholder={`Enter passcode`}
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      className="bg-campus-bg border border-campus-border rounded-xl p-3 pr-10 w-full text-xs text-campus-text font-mono tracking-widest focus:ring-1 focus:ring-campus-accent outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 focus:outline-none cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[11px] text-red-650 font-black bg-red-50/70 dark:bg-red-950/20 p-2.5 rounded-xl border border-red-200/50 flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    {loginError}
                  </motion.p>
                )}

                <button 
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3 bg-stone-900 dark:bg-campus-accent text-white hover:bg-stone-850 dark:hover:bg-opacity-90 rounded-xl text-xs font-black tracking-wide uppercase transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoggingIn ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Establishing Session...
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Verify & Establish Session
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        ) : (
          // --- SIGNED-IN DASHBOARD INTERFACES ---
          <AnimatePresence mode="wait">
            {currentUserRole === 'admin' && (
              <motion.div
                key="admin-portal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <LayoutDashboard className="w-5.5 h-5.5 text-amber-500" />
                      HOD Services Console
                    </h2>
                    <p className="text-xs text-slate-500">Department workflows, student records management, and academic configuration</p>
                  </div>
                </div>
                
                <DashboardAdmin 
                  allStudents={allStudents}
                  allFaculty={allFaculty}
                  allDepartments={allDepartments}
                  allComplaints={allComplaints}
                  allAnnouncements={allAnnouncements}
                  allAttendance={allAttendance}
                  allMaterials={allMaterials}
                  allSchedules={allSchedules}
                  allLeaves={allLeaves}
                  onRefreshData={refreshCampusData}
                />
              </motion.div>
            )}

            {currentUserRole === 'faculty' && (
              <motion.div
                key="faculty-portal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <LayoutDashboard className="w-5.5 h-5.5 text-amber-500" />
                      Faculty Academics Portal
                    </h2>
                    <p className="text-xs text-slate-500">Record attendance checklist sheet, distribute research guides files, and launch lecturing scan QR codes</p>
                  </div>
                </div>
                
                <DashboardFaculty 
                  currentFaculty={findCurrentFacultyProfile()}
                  allStudents={allStudents}
                  allMaterials={allMaterials}
                  allAttendance={allAttendance}
                  allLeaves={allLeaves}
                  onRefreshData={refreshCampusData}
                />
              </motion.div>
            )}

            {currentUserRole === 'student' && (
              <motion.div
                key="student-portal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <LayoutDashboard className="w-5.5 h-5.5 text-amber-500" />
                      Student Services Dashboard
                    </h2>
                    <p className="text-xs text-slate-500">Audit overall attendance logs, submit facilities maintenance tickets, registers events, and chat AI helpers</p>
                  </div>
                </div>
                
                <DashboardStudent 
                  currentStudent={findCurrentStudentProfile()}
                  allMaterials={allMaterials}
                  allEvents={allEvents}
                  allComplaints={allComplaints}
                  allMails={allMails}
                  allAttendance={allAttendance}
                  allSchedules={allSchedules}
                  allLeaves={allLeaves}
                  onRefreshData={refreshCampusData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Styled Campus Footer */}
      <footer className="bg-campus-card border-t border-campus-border px-6 py-4.5 text-center text-[11px] text-campus-muted shrink-0 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© 1715-2026 Smart Campus. All rights reserved.</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <Database className="w-4 h-4 text-campus-accent" /> Secure file-based JSON DB active
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-campus-accent" /> Gemini-3.5 LLM Enabled
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
