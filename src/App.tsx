import React, { useState, useEffect } from "react";
import { 
  Terminal as TerminalIcon, 
  Database, 
  FileSpreadsheet, 
  Code, 
  Cpu, 
  RefreshCw, 
  Calendar, 
  Users, 
  DollarSign, 
  MapPin, 
  CheckSquare, 
  Sparkles,
  Award,
  User as UserIcon,
  Settings as SettingsIcon,
  X,
  Shield,
  Download,
  Trash2,
  RotateCcw,
  BookOpen,
  Mail,
  Smartphone,
  Check,
  Info,
  Server
} from "lucide-react";
import TerminalConsole from "./components/TerminalConsole";
import DatabaseViewer from "./components/DatabaseViewer";
import ReportDownloader from "./components/ReportDownloader";
import CodeWorkspace from "./components/CodeWorkspace";
import ArchitectureModel from "./components/ArchitectureModel";
import { SystemStats } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("terminal");
  const [databases, setDatabases] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [performingAction, setPerformingAction] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [showUserGuide, setShowUserGuide] = useState(true);
  const [guideLang, setGuideLang] = useState<"en" | "hi">("en");

  const [stats, setStats] = useState<SystemStats>({
    total_events: 0,
    total_participants: 0,
    total_registrations: 0,
    total_revenue: 0,
    venues_count: 0,
    category_distribution: {}
  });

  // Fetch all JSON DB records from server to compute dynamic metrics
  const fetchDatabases = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/databases");
      const data = await res.json();
      setDatabases(data);

      // Dynamically calculate statistics from the active datasets loaded
      const eventsList = data["events.json"] || [];
      const participantsList = data["participants.json"] || [];
      const registrationsMap = data["registrations.json"] || {};
      const paymentsMap = data["payments.json"] || {};
      const venuesMap = data["venues.json"] || {};

      const totalEvents = eventsList.length;
      const totalParticipants = participantsList.length;
      const totalRegistrations = Object.keys(registrationsMap).length;
      
      let totalRevenue = 0;
      Object.values(paymentsMap).forEach((p: any) => {
        if (p.payment_status === "Processed") {
          totalRevenue += p.amount || 0;
        }
      });

      const venuesCount = Object.keys(venuesMap).length;

      const categoryDistribution: Record<string, number> = {};
      eventsList.forEach((e: any) => {
        categoryDistribution[e.category] = (categoryDistribution[e.category] || 0) + 1;
      });

      setStats({
        total_events: totalEvents,
        total_participants: totalParticipants,
        total_registrations: totalRegistrations,
        total_revenue: totalRevenue,
        venues_count: venuesCount,
        category_distribution: categoryDistribution
      });
    } catch (e) {
      console.error("Failed synchronizing database stats: ", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatabases();
  }, []);

  // DOWNLOAD BACKUP UTILITY
  const downloadBackup = () => {
    try {
      const jsonStr = JSON.stringify(databases, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `event_database_backup_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert("Error generating backup: " + err.message);
    }
  };

  // CLEAR INDIVIDUAL TABLE
  const clearDatabaseTable = async (filename: string) => {
    if (!window.confirm(`Are you absolutely sure you want to clear all active records inside ${filename}?`)) {
      return;
    }
    setPerformingAction(true);
    setStatusMessage("Wiping database entries...");
    try {
      let emptyData: any = [];
      const dictTables = ["venues.json", "registrations.json", "payments.json", "schedules.json", "certificates.json"];
      if (dictTables.includes(filename)) {
        emptyData = {};
      }

      const res = await fetch("/api/databases/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename, data: emptyData })
      });
      const data = await res.json();
      if (data.success) {
        await fetchDatabases();
      } else {
        alert("Server failed to truncate table: " + data.error);
      }
    } catch (err: any) {
      alert("Network error: " + err.message);
    } finally {
      setPerformingAction(false);
      setStatusMessage("");
    }
  };

  // RESET TO FACTORY DEMO SEED DATA
  const resetToFactoryDemoSeeds = async () => {
    if (!window.confirm("This operation will override all database tables with premium seed events, delegates and transactions. Do you wish to continue?")) {
      return;
    }
    setPerformingAction(true);
    setStatusMessage("Restoring factory demo patterns to disk...");
    try {
      const demoData: Record<string, any> = {
        "events.json": [
          {
            "event_id": "EV-101",
            "event_name": "International AI Innovators Summit",
            "category": "Technical",
            "date": "2026-07-20",
            "venue_id": "VN-201",
            "registration_fee": 150.00,
            "capacity": 100,
            "participant_ids": ["PT-301", "PT-302"]
          },
          {
            "event_id": "EV-102",
            "event_name": "Advanced Python OOP Deep Dive",
            "category": "Workshop",
            "date": "2026-07-24",
            "venue_id": "VN-202",
            "registration_fee": 0.00,
            "capacity": 45,
            "participant_ids": ["PT-301"]
          },
          {
            "event_id": "EV-103",
            "event_name": "Corporate Leadership Summit",
            "category": "Corporate",
            "date": "2026-08-02",
            "venue_id": "VN-201",
            "registration_fee": 299.99,
            "capacity": 80,
            "participant_ids": []
          }
        ],
        "participants.json": [
          {
            "participant_id": "PT-301",
            "person_id": "PT-301",
            "name": "Mohit Kumar",
            "email": "mohit@example.com",
            "mobile_number": "+91-9876543210",
            "registered_events": ["EV-101", "EV-102"]
          },
          {
            "participant_id": "PT-302",
            "person_id": "PT-302",
            "name": "Jane Smith Davis",
            "email": "jane@gmail.com",
            "mobile_number": "+1-2025550201",
            "registered_events": ["EV-101"]
          }
        ],
        "organizers.json": [
          {
            "organizer_id": "OG-401",
            "person_id": "OG-401",
            "name": "Prof. Alice Wright",
            "email": "alice.wright@ems-systems.org",
            "mobile_number": "+1-5550155",
            "assigned_events": ["EV-101", "EV-102"]
          }
        ],
        "venues.json": {
          "VN-201": {
            "venue_id": "VN-201",
            "venue_name": "Grand Ballroom Auditorium A",
            "capacity": 200,
            "availability_status": "Available",
            "bookings": {
              "2026-07-20": "EV-101",
              "2026-08-02": "EV-103"
            }
          },
          "VN-202": {
            "venue_id": "VN-202",
            "venue_name": "Micro Innovation Lab B",
            "capacity": 60,
            "availability_status": "Available",
            "bookings": {
              "2026-07-24": "EV-102"
            }
          }
        },
        "registrations.json": {
          "RG-501": {
            "registration_id": "RG-501",
            "participant_id": "PT-301",
            "event_id": "EV-101",
            "registration_date": "2026-06-08"
          },
          "RG-502": {
            "registration_id": "RG-502",
            "participant_id": "PT-301",
            "event_id": "EV-102",
            "registration_date": "2026-06-09"
          },
          "RG-503": {
            "registration_id": "RG-503",
            "participant_id": "PT-302",
            "event_id": "EV-101",
            "registration_date": "2026-06-09"
          }
        },
        "payments.json": {
          "PY-601": {
            "payment_id": "PY-601",
            "registration_id": "RG-501",
            "amount": 150.00,
            "payment_status": "Processed",
            "payment_date": "2026-06-08"
          },
          "PY-602": {
            "payment_id": "PY-602",
            "registration_id": "RG-502",
            "amount": 0.00,
            "payment_status": "Processed",
            "payment_date": "2026-06-09"
          },
          "PY-603": {
            "payment_id": "PY-603",
            "registration_id": "RG-503",
            "amount": 150.00,
            "payment_status": "Processed",
            "payment_date": "2026-06-10"
          }
        },
        "schedules.json": {
          "SC-701": {
            "schedule_id": "SC-701",
            "event_id": "EV-101",
            "event_sessions": [
              { "time": "09:00 AM", "title": "Opening Keynote: Next-gen AI Trends", "speaker": "Google DeepMind Lead" },
              { "time": "11:30 AM", "title": "Interactive Panel: Building Agentic UI", "speaker": "Antigravity Team" }
            ]
          },
          "SC-702": {
            "schedule_id": "SC-702",
            "event_id": "EV-102",
            "event_sessions": [
              { "time": "10:00 AM", "title": "Hands-on Python Magic Methods", "speaker": "Alice Wright" }
            ]
          }
        },
        "certificates.json": {
          "CT-801": {
            "certificate_id": "CT-801",
            "participant_name": "Mohit Kumar",
            "event_name": "International AI Innovators Summit",
            "issue_date": "2026-07-21"
          }
        }
      };

      for (const [filename, data] of Object.entries(demoData)) {
        const res = await fetch("/api/databases/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename, data })
        });
        await res.json();
      }

      await fetchDatabases();
      alert("Success! All tables successfully rebuilt with original system seed data.");
      setIsSettingsOpen(false);
    } catch (err: any) {
      alert("Error resetting database seeds: " + err.message);
    } finally {
      setPerformingAction(false);
      setStatusMessage("");
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Bento Grid Dynamic Header */}
      <header className="bg-slate-950 border-b border-slate-900 py-6 shrink-0 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/20">
                E
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 font-sans">
                  EMS-PRO <span className="text-indigo-400 font-mono text-sm px-2 py-0.5 bg-indigo-950 border border-indigo-900 rounded-md">v4.5</span>
                </h1>
                <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-medium">
                  Event Management System Core Architecture
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-sans font-medium text-emerald-400 flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>SYSTEM READY</span>
              </div>
              <div className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-sans font-medium text-indigo-400 shadow-sm">
                ENV: PRODUCTION
              </div>
              
              {/* Profile Trigger button */}
              <button
                onClick={() => setIsProfileOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 font-sans font-medium transition cursor-pointer active:scale-95"
                title="View Operator Profile"
              >
                <UserIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Profile</span>
              </button>

              {/* Settings Trigger button */}
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 font-sans font-medium transition cursor-pointer active:scale-95 animate-pulse"
                title="Database Tuning Settings"
              >
                <SettingsIcon className="w-3.5 h-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Bento Grid Numerical Metrics Section */}
      <section className="bg-slate-950 border-b border-slate-900 shrink-0 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between shadow-md transition-all hover:border-slate-700/80">
              <span className="text-[10px] uppercase font-sans tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>Events Active</span>
              </span>
              <span className="block text-2xl font-bold text-white mt-1.5 font-sans">{stats.total_events}</span>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between shadow-md transition-all hover:border-slate-700/80">
              <span className="text-[10px] uppercase font-sans tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>Participants</span>
              </span>
              <span className="block text-2xl font-bold text-white mt-1.5 font-sans">{stats.total_participants}</span>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between shadow-md transition-all hover:border-slate-700/80">
              <span className="text-[10px] uppercase font-sans tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-teal-400" />
                <span>Enrollments</span>
              </span>
              <span className="block text-2xl font-bold text-white mt-1.5 font-sans">{stats.total_registrations}</span>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between shadow-md transition-all hover:border-slate-700/80">
              <span className="text-[10px] uppercase font-sans tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>Revenue Pools</span>
              </span>
              <span className="block text-2xl font-bold text-emerald-400 mt-1.5 font-sans">${stats.total_revenue.toFixed(2)}</span>
            </div>

            <div className="col-span-2 md:col-span-1 p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between shadow-md transition-all hover:border-slate-700/80">
              <span className="text-[10px] uppercase font-sans tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Active Venues</span>
              </span>
              <span className="block text-2xl font-bold text-white mt-1.5 font-sans">{stats.venues_count}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container tabs */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col min-h-0 font-sans">
        {/* Onboarding Workflow Tour Wizard Card */}
        {showUserGuide && (
          <div className="mb-6 p-5 bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-slate-900 border border-indigo-500/30 rounded-2xl shadow-xl relative overflow-hidden transition-all duration-300">
            {/* Ambient Background Glow elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 border-b border-indigo-500/20 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-400/30 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                    {guideLang === "en" ? "🚀 Operator Onboarding Guide" : "🚀 ऑपरेटर यूजर गाइड और रोडमैप"}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {guideLang === "en" ? "Master the complete Event Management ecosystem in 4 steps" : "इवेंट मैनेजमेंट इकोसिस्टम को आसानी से उपयोग करने के 4 तरीके"}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {/* Language Select Switch */}
                <span className="text-[10px] text-slate-400 font-mono hidden md:inline font-bold">LANGUAGE:</span>
                <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shrink-0">
                  <button
                    onClick={() => setGuideLang("en")}
                    className={`px-3 py-1 text-[10px] rounded-lg transition font-bold cursor-pointer uppercase ${
                      guideLang === "en" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-250"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setGuideLang("hi")}
                    className={`px-3 py-1 text-[10px] rounded-lg transition font-bold cursor-pointer ${
                      guideLang === "hi" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-250"
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>

                <button 
                  onClick={() => setShowUserGuide(false)}
                  className="p-1 px-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white transition text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  title="Dismiss guide"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{guideLang === "en" ? "Dismiss" : "छुपाएं"}</span>
                </button>
              </div>
            </div>

            {/* Checklist Flow */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10 text-xs">
              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl hover:border-indigo-500/20 transition group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center">1</span>
                  <span className="font-bold text-indigo-400">
                    {guideLang === "en" ? "Start Terminal Engine" : "टर्मिनल इंजन शुरू करें"}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  {guideLang === "en" 
                    ? "Go to the Interactive Console tab and click 'Restart Interpreter'. This starts the Python process."
                    : "Interactive Console टैब पर जाएं और 'Restart Interpreter' दबाएं। यह बैकएंड प्रोग्राम को लोड करता है।"}
                </p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl hover:border-indigo-500/20 transition group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center">2</span>
                  <span className="font-bold text-amber-400">
                    {guideLang === "en" ? "Trigger One-Click Run" : "वन-क्लिक से चलाएं"}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  {guideLang === "en" 
                    ? "Instead of typing, click the 'Run Option / चलाएं' buttons in the Command Guide to feed menu choices automatically!"
                    : "कीबोर्ड पर टाइप करने के बजाय, दाईं ओर दी गाइड में हरे बटन 'चलाएं (Run)' पर क्लिक करके कमांड को ऑटो-फीड करें!"}
                </p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl hover:border-indigo-500/20 transition group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center">3</span>
                  <span className="font-bold text-emerald-400">
                    {guideLang === "en" ? "Keep Database Synced (10)" : "डेटा को डिस्क में सुरक्षित करें"}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  {guideLang === "en" 
                    ? "Remember to call Option 10 to write state back to physical JSON files. It connects RAM changes to browser views!"
                    : "कंसोल में 10 चुनकर 'Save DB' चलाएं ताकि रैम के बद्लावों को फाइलों में सुरक्षित किया जा सके। इसके बाद ही बदलाव ब्राउज़र में दिखेंगे!"}
                </p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl hover:border-indigo-500/20 transition group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center">4</span>
                  <span className="font-bold text-purple-400">
                    {guideLang === "en" ? "Use Live Action Grids" : "लाइव डेटाबेस ग्रिड"}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  {guideLang === "en" 
                    ? "Switch to the 'Persistent Databases' tab. Filter records, edit amounts, or rapidly approve/refund payments with one click!"
                    : "Persistent Databases टैब में जाएं। जानकारी फिल्टर करें, और 'Approve Paid' या 'Refund' पर क्लिक कर तेजी से बिल अपडेट करें!"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Module tabs select navigation bar */}
        <div className="flex bg-slate-900 p-1.5 border border-slate-800 rounded-2xl space-x-1 sm:space-x-2 mb-6 overflow-x-auto shrink-0 scrollbar-none">
          {[
            { id: "terminal", label: "Interactive Console", icon: TerminalIcon },
            { id: "database", label: "Persistent Databases", icon: Database },
            { id: "reports", label: "CSV Analytics Center", icon: FileSpreadsheet },
            { id: "workspace", label: "Python Source IDE", icon: Code },
            { id: "architecture", label: "Architectural Blueprint", icon: Cpu }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-4 rounded-xl font-medium font-sans text-xs sm:text-sm transition cursor-pointer whitespace-nowrap focus:outline-none ${
                  isSelected
                    ? "bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/15"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content screens */}
        <div className="flex-1 min-h-0 bg-slate-900 rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
          {activeTab === "terminal" && (
            <TerminalConsole onDatabaseUpdate={fetchDatabases} />
          )}

          {activeTab === "database" && (
            <DatabaseViewer 
              databases={databases} 
              loading={loading} 
              onRefresh={fetchDatabases} 
            />
          )}

          {activeTab === "reports" && (
            <ReportDownloader />
          )}

          {activeTab === "workspace" && (
            <CodeWorkspace />
          )}

          {activeTab === "architecture" && (
            <div className="p-6 h-full overflow-hidden">
              <ArchitectureModel />
            </div>
          )}
        </div>
      </main>

      {/* Humid Footer Credits */}
      <footer className="text-center py-4 text-[10px] text-slate-500 font-sans border-t border-slate-900 bg-slate-950 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 Clean Architecture Event Systems. Build: modular-oop-python-3.11</p>
          <div className="flex gap-4 font-mono">
            <span>CLASSES: 15</span>
            <span>DATA_SOURCES: JSON, CSV</span>
            <span>LINTER: PEP8 COMPLIANT</span>
          </div>
        </div>
      </footer>

      {/* Operator Profile Modal */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans animate-in zoom-in-95 duration-150">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-indigo-700 to-purple-800 p-5 pt-8 text-center relative">
              <button 
                onClick={() => setIsProfileOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-black/20 text-indigo-100 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
              
              {/* Photo Avatar circle with letters */}
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-900 border-2 border-white flex items-center justify-center font-bold text-white text-xl shadow-lg">
                AP
              </div>
              <h2 className="text-base font-bold text-white mt-3 font-sans">Ashish Purvey</h2>
              <p className="text-xs text-indigo-200 font-medium tracking-wide">Principal Director & DB Controller</p>
            </div>

            {/* Profile Attributes Layout */}
            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Email Address</span>
                  </div>
                  <span className="font-semibold text-slate-200">purveyashish766742@gmail.com</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Security Tier</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                    Root Admin
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    <span>System Runtime</span>
                  </div>
                  <span className="font-mono text-slate-200 text-[11px]">Python Subprocess API</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Server className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Active Session</span>
                  </div>
                  <span className="font-mono text-indigo-400 font-bold text-[11px] animate-pulse">SANDBOX-SYNC-OK</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 flex items-center justify-end">
                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="px-4.5 py-2 hover:bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-xl transition font-medium cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center space-x-2">
                <SettingsIcon className="w-4 h-4 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
                <h3 className="text-sm font-bold text-white font-sans">Database Tuning & Settings Control</h3>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actions panel */}
            <div className="p-6 space-y-5 text-xs">
              {performingAction && (
                <div className="bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 p-3 rounded-xl flex items-center gap-2 justify-center font-bold">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {/* SECTION: Backup */}
              <div className="space-y-2">
                <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[10px]">Backup & Export Operations</h4>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex items-center justify-between gap-4">
                  <div>
                    <span className="block font-semibold text-slate-200">Export Entire Database Vault</span>
                    <span className="block text-[11px] text-slate-400 mt-1">Downloads a beautifully formatted unified JSON schema of all 8 system directories.</span>
                  </div>
                  <button 
                    onClick={downloadBackup}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition active:scale-95 shrink-0 cursor-pointer text-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* SECTION: Seeding & Restores */}
              <div className="space-y-2">
                <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[10px]">Restoratives & Diagnostics</h4>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex items-center justify-between gap-4">
                  <div>
                    <span className="block font-semibold text-slate-200">Reset Database Store to Seeds</span>
                    <span className="block text-[11px] text-slate-400 mt-1 text-amber-500 font-medium">⚠️ Overrides current active layouts and updates disk files with factory defaults.</span>
                  </div>
                  <button 
                    onClick={resetToFactoryDemoSeeds}
                    disabled={performingAction}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-300 rounded-xl font-bold transition active:scale-95 shrink-0 disabled:opacity-40 cursor-pointer text-xs"
                  >
                    <RotateCcw className="w-4 h-4 text-indigo-400" />
                    <span>Reset Database</span>
                  </button>
                </div>
              </div>

              {/* SECTION: Purge Specific Pools */}
              <div className="space-y-2">
                <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[10px]">Purge Tables / Table Deletes</h4>
                <p className="text-[11px] text-slate-400">Instantly truncate records within chosen database files to restart isolated workflows:</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "events.json", label: "Purge Events Table" },
                    { id: "participants.json", label: "Purge Participants Table" },
                    { id: "registrations.json", label: "Purge Registrations Table" },
                    { id: "payments.json", label: "Purge Ledger Payments" }
                  ].map((table) => (
                    <button
                      key={table.id}
                      disabled={performingAction}
                      onClick={() => clearDatabaseTable(table.id)}
                      className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/30 text-start text-slate-300 hover:text-rose-400 font-medium transition cursor-pointer flex items-center justify-between text-xs"
                    >
                      <span>{table.label}</span>
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Close Footer */}
              <div className="pt-4 border-t border-slate-850 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4.5 py-2 hover:bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-xl transition font-medium cursor-pointer"
                >
                  Close Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
