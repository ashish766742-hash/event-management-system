import React, { useState } from "react";
import { 
  Database, 
  User, 
  Calendar, 
  MapPin, 
  DollarSign, 
  RefreshCw, 
  Layers, 
  Award, 
  Clock, 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  ArrowUpDown, 
  Check, 
  Info,
  Download,
  Printer,
  Eye,
  FileText
} from "lucide-react";
import { 
  EventData, 
  ParticipantData, 
  VenueData, 
  RegistrationData, 
  PaymentData, 
  ScheduleData, 
  CertificateData, 
  OrganizerData 
} from "../types";

interface DatabaseViewerProps {
  databases: any;
  loading: boolean;
  onRefresh: () => void;
}

export default function DatabaseViewer({ databases, loading, onRefresh }: DatabaseViewerProps) {
  const [activeTab, setActiveTab] = useState<string>("events.json");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Modal / Operations State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  
  // Dynamic fields state for custom add/edit forms
  const [formFields, setFormFields] = useState<Record<string, any>>({});

  // Quick payment form states
  const [quickPayId, setQuickPayId] = useState("");
  const [quickPayStatus, setQuickPayStatus] = useState("Processed");
  const [quickPayAmount, setQuickPayAmount] = useState("");

  // Certificate preview state
  const [previewCert, setPreviewCert] = useState<CertificateData | null>(null);

  const tabs = [
    { id: "events.json", label: "Events Database", icon: Calendar, color: "text-amber-400", bg: "bg-amber-500/10" },
    { id: "participants.json", label: "Participants", icon: User, color: "text-blue-400", bg: "bg-blue-500/10" },
    { id: "organizers.json", label: "Organizers", icon: Layers, color: "text-purple-400", bg: "bg-purple-500/10" },
    { id: "venues.json", label: "Venues", icon: MapPin, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { id: "registrations.json", label: "Registrations", icon: Clock, color: "text-teal-400", bg: "bg-teal-500/10" },
    { id: "payments.json", label: "Payments (ledger)", icon: DollarSign, color: "text-rose-400", bg: "bg-rose-500/10" },
    { id: "schedules.json", label: "Schedules", icon: Clock, color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { id: "certificates.json", label: "Certificates", icon: Award, color: "text-orange-400", bg: "bg-orange-500/10" },
  ];

  const safeData = databases[activeTab] || [];

  // Identify record keys for array / mapping models
  const getIdField = (table: string): string => {
    switch (table) {
      case "events.json": return "event_id";
      case "participants.json": return "participant_id";
      case "organizers.json": return "organizer_id";
      case "venues.json": return "venue_id";
      case "registrations.json": return "registration_id";
      case "payments.json": return "payment_id";
      case "schedules.json": return "schedule_id";
      case "certificates.json": return "certificate_id";
      default: return "";
    }
  };

  // Organize Filtered & Sorted datasets
  const getFilteredSortedData = () => {
    let list: any[] = [];
    if (activeTab === "events.json" || activeTab === "participants.json" || activeTab === "organizers.json") {
      list = Array.isArray(safeData) ? [...safeData] : [];
    } else {
      list = typeof safeData === "object" && safeData !== null ? Object.values(safeData) : [];
    }

    // Search filter
    if (searchTerm.trim().length > 0) {
      const q = searchTerm.toLowerCase();
      list = list.filter((item: any) => {
        return Object.values(item).some((v: any) => {
          if (v === null || v === undefined) return false;
          if (typeof v === "object") {
            return JSON.stringify(v).toLowerCase().includes(q);
          }
          return String(v).toLowerCase().includes(q);
        });
      });
    }

    // Category Filter for Events
    if (activeTab === "events.json" && categoryFilter !== "All") {
      list = list.filter((e: EventData) => e.category === categoryFilter);
    }

    // Dynamic sorting
    if (sortField) {
      list.sort((a: any, b: any) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (Array.isArray(valA)) valA = valA.length;
        if (Array.isArray(valB)) valB = valB.length;

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    }

    return list;
  };

  const processedList = getFilteredSortedData();

  // Sort toggle mechanism
  const requestSort = (field: string) => {
    let order: "asc" | "desc" = "asc";
    if (sortField === field && sortOrder === "asc") {
      order = "desc";
    }
    setSortField(field);
    setSortOrder(order);
  };

  // Open creation modal
  const handleOpenAddModal = () => {
    setModalMode("add");
    setEditingRecord(null);
    
    // Set default fields based on active DB
    const idField = getIdField(activeTab);
    const defaults: Record<string, any> = {};
    
    // Standard random key autogenerator prefix index
    const randId = Math.floor(100 + Math.random() * 900);
    const prefixMap: Record<string, string> = {
      "events.json": "EV-",
      "participants.json": "PT-",
      "organizers.json": "OG-",
      "venues.json": "VN-",
      "registrations.json": "RG-",
      "payments.json": "PY-",
      "schedules.json": "SC-",
      "certificates.json": "CT-"
    };
    const prefix = prefixMap[activeTab] || "ID-";
    defaults[idField] = `${prefix}${randId}`;

    if (activeTab === "events.json") {
      defaults["event_name"] = "";
      defaults["category"] = "Workshop";
      defaults["date"] = new Date().toISOString().split("T")[0];
      defaults["venue_id"] = "VN-101";
      defaults["registration_fee"] = 0;
      defaults["capacity"] = 50;
      defaults["participant_ids"] = [];
    } else if (activeTab === "participants.json") {
      defaults["person_id"] = `${prefix}${randId}`;
      defaults["name"] = "";
      defaults["email"] = "";
      defaults["mobile_number"] = "";
      defaults["registered_events"] = [];
    } else if (activeTab === "organizers.json") {
      defaults["person_id"] = `${prefix}${randId}`;
      defaults["name"] = "";
      defaults["email"] = "";
      defaults["mobile_number"] = "";
      defaults["assigned_events"] = [];
    } else if (activeTab === "venues.json") {
      defaults["venue_name"] = "";
      defaults["capacity"] = 200;
      defaults["availability_status"] = "Available";
      defaults["bookings"] = {};
    } else if (activeTab === "registrations.json") {
      defaults["participant_id"] = "";
      defaults["event_id"] = "";
      defaults["registration_date"] = new Date().toISOString().split("T")[0];
    } else if (activeTab === "payments.json") {
      defaults["registration_id"] = "";
      defaults["amount"] = 15.0;
      defaults["payment_status"] = "Processed";
      defaults["payment_date"] = new Date().toISOString().split("T")[0];
    } else if (activeTab === "schedules.json") {
      defaults["event_id"] = "";
      defaults["event_sessions"] = [
        { time: "09:00 AM", title: "Opening Guest Keynote", speaker: "Dr. Alice" }
      ];
    } else if (activeTab === "certificates.json") {
      defaults["participant_name"] = "";
      defaults["event_name"] = "";
      defaults["issue_date"] = new Date().toISOString().split("T")[0];
    }

    setFormFields(defaults);
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (record: any) => {
    setModalMode("edit");
    setEditingRecord(record);
    
    // Copy record values
    const formCopiedFields = { ...record };
    
    // Format list attributes as comma-delimited string if edited for easy input parsing
    if (Array.isArray(formCopiedFields.registered_events)) {
      formCopiedFields.registered_events_raw = formCopiedFields.registered_events.join(", ");
    }
    if (Array.isArray(formCopiedFields.assigned_events)) {
      formCopiedFields.assigned_events_raw = formCopiedFields.assigned_events.join(", ");
    }
    if (Array.isArray(formCopiedFields.participant_ids)) {
      formCopiedFields.participant_ids_raw = formCopiedFields.participant_ids.join(", ");
    }

    setFormFields(formCopiedFields);
    setIsModalOpen(true);
  };

  // Delete Action
  const handleDeleteRecord = async (recordToDelete: any) => {
    const idField = getIdField(activeTab);
    const itemKey = recordToDelete[idField];
    
    if (!window.confirm(`Are you sure you want to permanently delete record ${itemKey}?`)) {
      return;
    }

    let updatedDbData: any;
    const currentDbData = databases[activeTab];

    if (activeTab === "events.json" || activeTab === "participants.json" || activeTab === "organizers.json") {
      const arr = Array.isArray(currentDbData) ? [...currentDbData] : [];
      updatedDbData = arr.filter((item: any) => item[idField] !== itemKey);
    } else {
      const dict = typeof currentDbData === "object" && currentDbData !== null ? { ...currentDbData } : {};
      delete dict[itemKey];
      updatedDbData = dict;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/databases/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: activeTab, data: updatedDbData })
      });
      const resData = await res.json();
      if (resData.success) {
        onRefresh();
      } else {
        alert("Failed to delete record: " + resData.error);
      }
    } catch (err: any) {
      alert("Error deleting record: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Quick payment status update
  const handleQuickUpdatePayment = async (paymentId: string, updatedFields: any) => {
    const currentDbData = databases["payments.json"] || {};
    const dict = typeof currentDbData === "object" && currentDbData !== null ? { ...currentDbData } : {};
    
    if (!dict[paymentId]) {
      alert("Payment record not found!");
      return;
    }

    dict[paymentId] = {
      ...dict[paymentId],
      ...updatedFields
    };

    try {
      setSaving(true);
      const res = await fetch("/api/databases/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: "payments.json", data: dict })
      });
      const resData = await res.json();
      if (resData.success) {
        onRefresh();
      } else {
        alert("Failed to update status: " + resData.error);
      }
    } catch (err: any) {
      alert("Error updating status: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Download Certificate as highly decorated PNG Image
  const downloadCertificateAsPNG = (c: CertificateData) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 850;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        alert("Canvas rendering is not supported on this device.");
        return;
      }

      // Background color - creamy ivory elegant textured vintage look
      ctx.fillStyle = "#faf9f6";
      ctx.fillRect(0, 0, 1200, 850);

      // Deep Navy Outer Border Line
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, 1160, 810);

      // Inner Amber Gold accent double line
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 3;
      ctx.strokeRect(34, 34, 1132, 782);

      // Elegantly filled gold corners
      ctx.fillStyle = "#d97706";
      // top-left corner marker
      ctx.fillRect(34, 34, 40, 6);
      ctx.fillRect(34, 34, 6, 40);
      // top-right corner marker
      ctx.fillRect(1126, 34, 40, 6);
      ctx.fillRect(1160, 34, 6, 40);
      // bottom-left corner marker
      ctx.fillRect(34, 810, 40, 6);
      ctx.fillRect(34, 776, 6, 40);
      // bottom-right corner marker
      ctx.fillRect(1126, 810, 40, 6);
      ctx.fillRect(1160, 776, 6, 40);

      // Top branding banner
      ctx.fillStyle = "#4f46e5";
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OFFICIAL EVENT MANAGEMENT SUITE", 600, 115);

      // Divider line
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(450, 135);
      ctx.lineTo(750, 135);
      ctx.stroke();

      // Large Display Georgia Title
      ctx.fillStyle = "#1e1b4b";
      ctx.font = "bold 44px Georgia, serif";
      ctx.fillText("CERTIFICATE OF COMPLETION", 600, 195);

      // Elegant subtitle text
      ctx.fillStyle = "#64748b";
      ctx.font = "italic 18px Georgia, serif";
      ctx.fillText("This official accolade is proudly presented in high standing to", 600, 260);

      // Recipient Name (Encompassed in strong colors)
      ctx.fillStyle = "#4f46e5";
      ctx.font = "bold 42px sans-serif";
      ctx.fillText(c.participant_name, 600, 335);

      // Gold under-line accent
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(350, 360);
      ctx.lineTo(850, 360);
      ctx.stroke();

      // Main Achievement description
      ctx.fillStyle = "#475569";
      ctx.font = "16px sans-serif";
      ctx.fillText("for active dedication, attendance, and outstanding performance in the expert summit", 600, 415);

      // Event title
      ctx.fillStyle = "#b45309";
      ctx.font = "bold 28px Georgia, serif";
      ctx.fillText(c.event_name, 600, 470);

      // Sub description code credentials
      ctx.fillStyle = "#64748b";
      ctx.font = "14px sans-serif";
      ctx.fillText("having successfully completed all rigorous training modules and event assessments.", 600, 510);

      // Authentic Stamp Seal drawing representation
      const stampX = 600;
      const stampY = 620;

      // Scalloped/Double circle backings
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(stampX, stampY, 44, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(stampX, stampY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Inner text seal
      ctx.fillStyle = "#78350f";
      ctx.font = "bold 9.5px sans-serif";
      ctx.fillText("VERIFIED", stampX, stampY - 5);
      ctx.font = "bold 8px sans-serif";
      ctx.fillText("EMS SEAL", stampX, stampY + 10);

      // Verification footer tag
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(`CREDENTIAL ID: ${c.certificate_id}  |  STATUS: AUTHENTICATED`, 600, 565);

      // Left signature line
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(150, 710);
      ctx.lineTo(390, 710);
      ctx.stroke();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("Authorized Convener", 270, 735);
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("Event Operations Office", 270, 752);

      // Right signature line
      ctx.beginPath();
      ctx.moveTo(810, 710);
      ctx.lineTo(1050, 710);
      ctx.stroke();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("Registrar & Director", 930, 735);
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("EMS Certification Sandbox", 930, 752);

      // Middle Consignment Date line
      ctx.fillStyle = "#475569";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("DATE OF ISSUE", 600, 725);
      
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 14px monospace";
      ctx.fillText(c.issue_date, 600, 750);

      // Prompt immediate download trigger
      const link = document.createElement("a");
      link.download = `Certificate_${c.participant_name.replace(/\s+/g, "_")}_${c.certificate_id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e: any) {
      alert("Error printing graphics: " + e.message);
    }
  };

  // Open high-fidelity custom print popup window
  const handlePrintCertificate = (c: CertificateData) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Popup blocker prevented printing. Please allow popups or use PNG download.");
      return;
    }
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Certificate - ${c.participant_name}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Montserrat:wght@400;600;700&display=swap');
            body {
              margin: 0;
              padding: 0;
              font-family: 'Montserrat', sans-serif;
              background-color: #faf9f6;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              box-sizing: border-box;
            }
            .certificate-container {
              width: 1000px;
              height: 700px;
              background: #fff;
              border: 15px solid #1e293b;
              box-sizing: border-box;
              position: relative;
              padding: 40px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
              box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            }
            .inner-border {
              position: absolute;
              top: 10px;
              left: 10px;
              right: 10px;
              bottom: 10px;
              border: 3px solid #d97706;
              pointer-events: none;
            }
            .header {
              font-size: 13px;
              font-weight: 700;
              color: #4f46e5;
              letter-spacing: 3px;
              text-transform: uppercase;
              margin-top: 20px;
            }
            .title {
              font-family: 'Cinzel', serif;
              font-size: 38px;
              font-weight: 800;
              color: #1e1b4b;
              margin: 15px 0 5px 0;
              letter-spacing: 2px;
            }
            .subtitle {
              font-style: italic;
              color: #64748b;
              font-size: 16px;
            }
            .name {
              font-size: 36px;
              font-weight: 700;
              color: #4f46e5;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 10px;
              width: 70%;
              text-align: center;
              margin: 20px 0;
            }
            .description {
              font-size: 14px;
              color: #475569;
              max-width: 600px;
              text-align: center;
              line-height: 1.6;
            }
            .event {
              font-size: 24px;
              font-weight: 700;
              color: #b45309;
              margin: 10px 0;
            }
            .code {
              font-family: monospace;
              font-size: 11px;
              color: #94a3b8;
            }
            .footer-row {
              display: flex;
              justify-content: space-between;
              width: 100%;
              margin-top: 30px;
              padding: 0 40px;
              box-sizing: border-box;
            }
            .sign-block {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: 250px;
            }
            .line {
              width: 100%;
              border-bottom: 1px solid #cbd5e1;
              margin-bottom: 8px;
            }
            .sign-title {
              font-size: 12px;
              font-weight: 600;
              color: #475569;
            }
            .sign-sub {
              font-size: 10px;
              color: #94a3b8;
              font-style: italic;
            }
            .date-block {
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .date-val {
              font-weight: 600;
              font-size: 13px;
              color: #1e293b;
            }
            .stamp {
              width: 70px;
              height: 70px;
              background-color: #fbbf24;
              border-radius: 50%;
              border: 3px double #78350f;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: #78350f;
              font-weight: bold;
              font-size: 8px;
              box-shadow: 0 4px 10px rgba(0,0,0,0.1);
              margin-top: -15px;
            }
            @media print {
              body { background-color: #ffffff; }
              .certificate-container {
                box-shadow: none;
                border: 15px solid #1e293b !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="certificate-container">
            <div class="inner-border"></div>
            <div class="header">OFFICIAL EVENT MANAGEMENT SUITE</div>
            <div class="title">CERTIFICATE OF COMPLETION</div>
            <div class="subtitle">This accolade is officially presented in high standing to</div>
            <div class="name">${c.participant_name}</div>
            <div class="description">for actively attending, contributing to, and successfully qualifying criteria in the professional workspace event</div>
            <div class="event">${c.event_name}</div>
            <div class="code">AUTHENTICATION ID: ${c.certificate_id}  |  STATUS: SECURITY DETAILED VERIFIED</div>
            
            <div class="footer-row">
              <div class="sign-block">
                <div class="line"></div>
                <div class="sign-title">Authorized Convener</div>
                <div class="sign-sub">Event Administration Office</div>
              </div>
              <div class="date-block">
                <div class="stamp">
                  <span>VERIFIED</span>
                  <span style="font-size:7px;margin-top:2px;">EMS SEAL</span>
                </div>
                <span class="sign-sub" style="margin-top:5px;">DATE OF ISSUE</span>
                <span class="date-val">${c.issue_date}</span>
              </div>
              <div class="sign-block">
                <div class="line"></div>
                <div class="sign-title">Registrar & Director</div>
                <div class="sign-sub">EMS Credentials Sandbox</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Submit modal form
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idField = getIdField(activeTab);
    const itemKey = formFields[idField]?.trim();

    if (!itemKey) {
      alert("ID Field cannot be empty!");
      return;
    }

    // Reassemble list params
    const preparedFields = { ...formFields };
    delete preparedFields.registered_events_raw;
    delete preparedFields.assigned_events_raw;
    delete preparedFields.participant_ids_raw;

    // Convert comma-separated back to proper arrays if needed
    if (activeTab === "participants.json") {
      preparedFields.registered_events = formFields.registered_events_raw
        ? formFields.registered_events_raw.split(",").map((s: string) => s.trim()).filter(Boolean)
        : (formFields.registered_events || []);
    }
    if (activeTab === "organizers.json") {
      preparedFields.assigned_events = formFields.assigned_events_raw
        ? formFields.assigned_events_raw.split(",").map((s: string) => s.trim()).filter(Boolean)
        : (formFields.assigned_events || []);
    }
    if (activeTab === "events.json") {
      preparedFields.participant_ids = formFields.participant_ids_raw
        ? formFields.participant_ids_raw.split(",").map((s: string) => s.trim()).filter(Boolean)
        : (formFields.participant_ids || []);
      // Ensure digits variables are numeric
      preparedFields.registration_fee = Number(preparedFields.registration_fee) || 0;
      preparedFields.capacity = Number(preparedFields.capacity) || 50;
    }
    if (activeTab === "venues.json") {
      preparedFields.capacity = Number(preparedFields.capacity) || 100;
    }
    if (activeTab === "payments.json") {
      preparedFields.amount = Number(preparedFields.amount) || 0;
    }

    let updatedDbData: any;
    const currentDbData = databases[activeTab];

    if (activeTab === "events.json" || activeTab === "participants.json" || activeTab === "organizers.json") {
      const arr = Array.isArray(currentDbData) ? [...currentDbData] : [];
      if (modalMode === "edit") {
        updatedDbData = arr.map((item: any) => item[idField] === editingRecord[idField] ? preparedFields : item);
      } else {
        if (arr.some((item: any) => item[idField] === itemKey)) {
          alert(`Conflict: A record with ID ${itemKey} already exists!`);
          return;
        }
        updatedDbData = [...arr, preparedFields];
      }
    } else {
      const dict = typeof currentDbData === "object" && currentDbData !== null ? { ...currentDbData } : {};
      if (modalMode === "add" && dict[itemKey]) {
        alert(`Conflict: A record keyed by ${itemKey} already exists!`);
        return;
      }
      dict[itemKey] = preparedFields;
      updatedDbData = dict;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/databases/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: activeTab, data: updatedDbData })
      });
      const resData = await res.json();
      if (resData.success) {
        setIsModalOpen(false);
        setEditingRecord(null);
        onRefresh();
      } else {
        alert("Failed to write to database: " + resData.error);
      }
    } catch (err: any) {
      alert("Error saving: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const currentIdField = getIdField(activeTab);

  return (
    <div className="bg-slate-900 overflow-hidden flex flex-col md:flex-row h-[650px] rounded-2xl relative font-sans">
      {/* Sub tabs list panel */}
      <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-4 shrink-0 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-slate-200">
            <Database className="w-4 h-4 text-slate-400" />
            <h3 className="font-semibold text-sm tracking-tight font-sans">Active Tables</h3>
          </div>
          <button 
            onClick={onRefresh}
            disabled={loading}
            className="p-1.5 px-2 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-40 transition cursor-pointer"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="space-y-1 flex-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            let currentTabCount = 0;
            const records = databases[tab.id];
            if (records) {
              currentTabCount = Array.isArray(records) ? records.length : Object.keys(records).length;
            }

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchTerm("");
                  setSortField("");
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition font-sans text-xs cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white font-semibold"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : tab.color}`} />
                  <span className="font-medium">{tab.label}</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-medium ${
                  isActive ? "bg-indigo-750 text-indigo-100" : "bg-slate-900 text-slate-400"
                }`}>
                  {currentTabCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800 text-[10px] text-slate-400 leading-relaxed font-sans">
          <p className="flex gap-1.5 items-start">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>Click any table above, use Search and Sorting to organize, and make changes with Add, Edit and Delete.</span>
          </p>
        </div>
      </div>

      {/* Grid records visualizer */}
      <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col">
        {/* Table Toolbar controls: Search, Category Filter, and Add button */}
        <div className="flex flex-col gap-4 mb-4 pb-4 border-b border-slate-800 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2 font-sans">
                Dataset: <span className="text-indigo-400 font-mono normal-case">{activeTab}</span>
              </h4>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Current active records loaded from server file storage
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleOpenAddModal}
                className="flex items-center gap-1.5 px-4.5 py-2 text-xs bg-indigo-600 hover:bg-indigo-500 hover:shadow-lg shadow-indigo-600/10 text-white rounded-xl font-bold transition active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Record</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search raw properties, IDs or linked fields..."
                className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans transition"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm("")} 
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter for events only */}
            {activeTab === "events.json" && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400 whitespace-nowrap font-sans">Filter Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Categories</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Technical">Technical</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Social">Social</option>
                  <option value="Science">Science</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Quick Payment update desk widget */}
        {activeTab === "payments.json" && (
          <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-4 mt-1 mb-4 flex flex-col md:flex-row gap-4 items-end justify-between transition-all duration-300 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-2">Select Bill ID for Rapid Edit / बिल चुनें</label>
                <select
                  value={quickPayId}
                  onChange={(e) => {
                    setQuickPayId(e.target.value);
                    const pays = databases["payments.json"] || {};
                    if (pays[e.target.value]) {
                      setQuickPayAmount(pays[e.target.value].amount?.toString() || "");
                      setQuickPayStatus(pays[e.target.value].payment_status || "Processed");
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                >
                  <option value="">-- Choose Active Bill ID --</option>
                  {Object.keys(databases["payments.json"] || {}).map((payId) => {
                    const p = (databases["payments.json"] || {})[payId] || {};
                    return (
                      <option key={payId} value={payId} className="font-mono">
                        {payId} ({p.payment_status} - ${p.amount || 0})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-2">Set Status / स्थिति</label>
                <select
                  value={quickPayStatus}
                  onChange={(e) => setQuickPayStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Processed">Processed (सफल भुगतान)</option>
                  <option value="Pending">Pending (लंबित)</option>
                  <option value="Refunded">Refunded (वापस लौटाई गई)</option>
                  <option value="Failed">Failed (विफल भुगतान)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-2">Update Amount / राशि ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={quickPayAmount}
                  onChange={(e) => setQuickPayAmount(e.target.value)}
                  placeholder="e.g. 150.00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-205 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="shrink-0 w-full md:w-auto">
              <button
                type="button"
                disabled={!quickPayId}
                onClick={async () => {
                  if (!quickPayId) return;
                  const payload: any = { payment_status: quickPayStatus };
                  const parsedAmt = parseFloat(quickPayAmount);
                  if (!isNaN(parsedAmt)) {
                    payload.amount = parsedAmt;
                  }
                  payload.payment_date = new Date().toISOString().replace("T", " ").substring(0, 19);

                  await handleQuickUpdatePayment(quickPayId, payload);
                  setQuickPayId("");
                  setQuickPayAmount("");
                }}
                className="w-full md:w-auto px-4 py-2 hover:opacity-90 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-semibold rounded-xl tracking-wider uppercase transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Instant Update / भुगतान अद्यतन</span>
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-2">
            <RefreshCw className="w-6 h-6 text-slate-500 animate-spin" />
            <span className="text-xs text-slate-400 font-sans animate-pulse">Reading records from disk...</span>
          </div>
        ) : processedList.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 border border-dashed border-slate-800 rounded-2xl text-center bg-slate-950/40">
            <Database className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-sm text-slate-400 font-medium font-sans">No matching records found.</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm font-sans">
              Try readjusting your search keyword, selecting a different filter option, or click "+ Add Record" to insert a new seed entity.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-x-auto min-h-0 border border-slate-800 rounded-2xl shadow-inner bg-slate-950/35">
            {/* Events Database Table Layout */}
            {activeTab === "events.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("event_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">
                      <div className="flex items-center gap-1">ID <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("event_name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">
                      <div className="flex items-center gap-1">Name <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("category")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">
                      <div className="flex items-center gap-1">Category <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("date")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">
                      <div className="flex items-center gap-1">Date <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("venue_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">
                      <div className="flex items-center gap-1">Venue ID <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("registration_fee")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition text-right">
                      <div className="flex items-center gap-1 justify-end">Fee <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th onClick={() => requestSort("capacity")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition text-right">
                      <div className="flex items-center gap-1 justify-end">Enrollments <ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                    </th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as EventData[]).map((e) => (
                    <tr key={e.event_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{e.event_id}</td>
                      <td className="p-3 font-semibold text-slate-200">{e.event_name}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {e.category}
                        </span>
                      </td>
                      <td className="p-3 text-slate-300 font-sans">{e.date}</td>
                      <td className="p-3 font-mono text-[11px] text-slate-400">{e.venue_id}</td>
                      <td className="p-3 text-right text-slate-200 font-medium">
                        {e.registration_fee === 0 ? "Free" : `$${e.registration_fee.toFixed(2)}`}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {e.participant_ids?.length || 0} / {e.capacity}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(e)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(e)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Participants Database Table layout */}
            {activeTab === "participants.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("participant_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">ID</th>
                    <th onClick={() => requestSort("name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Full Name</th>
                    <th onClick={() => requestSort("email")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Email Address</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400">Mobile Number</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-right">Booked Events</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as ParticipantData[]).map((p) => (
                    <tr key={p.participant_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{p.participant_id}</td>
                      <td className="p-3 font-semibold text-slate-200">{p.name}</td>
                      <td className="p-3 text-slate-300 truncate max-w-xs">{p.email}</td>
                      <td className="p-3 text-slate-400">{p.mobile_number}</td>
                      <td className="p-3 text-right text-indigo-400 font-semibold font-mono text-[11px]">
                        {p.registered_events?.length || 0} active
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(p)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(p)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Organizers layout */}
            {activeTab === "organizers.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("organizer_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Organizer ID</th>
                    <th onClick={() => requestSort("name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Name</th>
                    <th onClick={() => requestSort("email")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Email</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400">Mobile</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-right">Assigned Events</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as OrganizerData[]).map((o) => (
                    <tr key={o.organizer_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{o.organizer_id}</td>
                      <td className="p-3 font-semibold text-slate-200">{o.name}</td>
                      <td className="p-3 text-slate-300">{o.email}</td>
                      <td className="p-3 text-slate-400">{o.mobile_number}</td>
                      <td className="p-3 text-right font-mono text-[11px] text-purple-400 font-bold">
                        {o.assigned_events?.join(", ") || "None"}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(o)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(o)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Venues layout */}
            {activeTab === "venues.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("venue_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Venue ID</th>
                    <th onClick={() => requestSort("venue_name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Venue Name</th>
                    <th onClick={() => requestSort("capacity")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition text-right">Max Capacity Slots</th>
                    <th onClick={() => requestSort("availability_status")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Availability</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-right">Bookings Timeline</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as VenueData[]).map((v) => (
                    <tr key={v.venue_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{v.venue_id}</td>
                      <td className="p-3 font-semibold text-slate-200">{v.venue_name}</td>
                      <td className="p-3 text-right text-slate-200">{v.capacity}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                          v.availability_status === "Available" 
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}>
                          {v.availability_status}
                        </span>
                      </td>
                      <td className="p-3 text-right text-slate-400 text-[11px] font-mono">
                        {Object.entries(v.bookings || {}).map(([d, eid]) => `${d}: ${eid}`).join(", ") || "None"}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(v)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(v)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Registrations layout */}
            {activeTab === "registrations.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("registration_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Registration ID</th>
                    <th onClick={() => requestSort("participant_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Participant ID</th>
                    <th onClick={() => requestSort("event_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Event ID</th>
                    <th onClick={() => requestSort("registration_date")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Enrollment Date</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as RegistrationData[]).map((r) => (
                    <tr key={r.registration_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{r.registration_id}</td>
                      <td className="p-3 font-mono text-[11px] text-indigo-400 font-semibold">{r.participant_id}</td>
                      <td className="p-3 font-mono text-[11px] text-amber-400 font-semibold">{r.event_id}</td>
                      <td className="p-3 text-slate-400">{r.registration_date}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(r)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(r)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Payments layout */}
            {activeTab === "payments.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("payment_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Payment ID</th>
                    <th onClick={() => requestSort("registration_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Registration ID Link</th>
                    <th onClick={() => requestSort("amount")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition text-right">Ledger Amount</th>
                    <th onClick={() => requestSort("payment_status")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Processing Status</th>
                    <th onClick={() => requestSort("payment_date")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Timestamp</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as PaymentData[]).map((p) => (
                    <tr key={p.payment_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{p.payment_id}</td>
                      <td className="p-3 font-mono text-[11px] text-slate-400">{p.registration_id}</td>
                      <td className="p-3 text-right font-mono text-slate-200 font-bold">
                        ${p.amount?.toFixed(2) || "0.00"}
                      </td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border transition duration-150 ${
                          p.payment_status?.toLowerCase() === "processed"
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/5"
                            : p.payment_status?.toLowerCase() === "refunded"
                            ? "bg-indigo-500/15 text-indigo-400 border-indigo-500/30 shadow-sm shadow-indigo-500/5"
                            : p.payment_status?.toLowerCase() === "failed"
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-xs"
                            : "bg-amber-500/15 text-amber-400 border-amber-500/30 shadow-xs"
                        }`}>
                          {p.payment_status?.toUpperCase() || "PENDING"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400 font-sans">{p.payment_date}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {p.payment_status !== "Processed" ? (
                            <button 
                              onClick={() => handleQuickUpdatePayment(p.payment_id, { payment_status: "Processed" })}
                              className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white rounded text-[10px] uppercase font-bold transition font-mono cursor-pointer"
                              title="Mark as Processed / भुगतान स्वीकार करें"
                            >
                              Approve Paid
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleQuickUpdatePayment(p.payment_id, { payment_status: "Refunded" })}
                              className="px-2 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white rounded text-[10px] uppercase font-bold transition font-mono cursor-pointer"
                              title="Refund entire payment / धन वापसी"
                            >
                              Refund
                            </button>
                          )}
                          <button 
                            onClick={() => {
                              const amt = prompt("Enter new ledger amount ($) for payment " + p.payment_id + ":", p.amount?.toString());
                              if (amt !== null) {
                                const parsedAmt = parseFloat(amt);
                                if (!isNaN(parsedAmt)) {
                                  handleQuickUpdatePayment(p.payment_id, { amount: parsedAmt });
                                } else {
                                  alert("Please enter a valid number");
                                }
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-indigo-400 transition cursor-pointer" 
                            title="Quick Edit Amount / राशि बदलें"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleOpenEditModal(p)} className="p-1 text-slate-400 hover:text-white transition cursor-pointer" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(p)} className="p-1 text-slate-400 hover:text-rose-400 transition cursor-pointer" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Schedules layout */}
            {activeTab === "schedules.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("schedule_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition py-4">Schedule ID</th>
                    <th onClick={() => requestSort("event_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition font-sans">Linked Event ID</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400">Time / topic Segment / Presenter</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as ScheduleData[]).map((s) => (
                    <tr key={s.schedule_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-slate-300">{s.schedule_id}</td>
                      <td className="p-3 font-mono text-[11px] text-amber-400 font-bold">{s.event_id}</td>
                      <td className="p-3">
                        {s.event_sessions && s.event_sessions.length > 0 ? (
                          <div className="space-y-1.5 my-1">
                            {s.event_sessions.map((sess, idx) => (
                              <div key={idx} className="bg-slate-950/60 border border-slate-850 rounded-xl p-2.5 font-sans">
                                <span className="font-sans text-[9px] text-slate-300 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded uppercase font-semibold">{sess.time}</span>
                                <div className="font-semibold text-slate-200 text-xs mt-1">{sess.title}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5">Presenter: <b className="font-semibold text-indigo-400 font-sans">{sess.speaker}</b></div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-xs font-sans">No sessions assigned yet.</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEditModal(s)} className="p-1 text-slate-400 hover:text-white transition" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(s)} className="p-1 text-slate-400 hover:text-rose-400 transition" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Certificates layout */}
            {activeTab === "certificates.json" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-300 font-sans border-b border-slate-800">
                    <th onClick={() => requestSort("certificate_id")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Credential ID</th>
                    <th onClick={() => requestSort("participant_name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Recipient Name</th>
                    <th onClick={() => requestSort("event_name")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Event Awarded</th>
                    <th onClick={() => requestSort("issue_date")} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 cursor-pointer hover:bg-slate-900 transition">Date Issued</th>
                    <th className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                  {(processedList as CertificateData[]).map((c) => (
                    <tr key={c.certificate_id} className="hover:bg-slate-850/40 transition-colors font-sans">
                      <td className="p-3 font-mono text-[11px] font-bold text-indigo-400">{c.certificate_id}</td>
                      <td className="p-3 font-semibold text-slate-200">{c.participant_name}</td>
                      <td className="p-3 text-slate-300 font-medium">{c.event_name}</td>
                      <td className="p-3 text-slate-400 font-sans">{c.issue_date}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          <button 
                            onClick={() => setPreviewCert(c)}
                            className="px-2 py-1 bg-amber-500/15 text-amber-400 border border-amber-500/25 hover:bg-amber-600 hover:text-white rounded text-[10px] uppercase font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Preview certificate / प्रमाणपत्र पूर्वावलोकन"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                          </button>
                          
                          <button 
                            onClick={() => downloadCertificateAsPNG(c)}
                            className="px-2 py-1 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 hover:bg-indigo-600 hover:text-white rounded text-[10px] uppercase font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Download Certificate PNG Image / चित्र डाउनलोड करें"
                          >
                            <Download className="w-3 h-3" />
                            <span>PNG</span>
                          </button>

                          <button 
                            onClick={() => handlePrintCertificate(c)}
                            className="px-2 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white rounded text-[10px] uppercase font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Print Certificate & Save PDF / प्रिंट और पीडीएफ"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Print/PDF</span>
                          </button>

                          <div className="w-[1px] h-3.5 bg-slate-800 mx-1 hidden sm:block"></div>

                          <button onClick={() => handleOpenEditModal(c)} className="p-1 text-slate-400 hover:text-white transition cursor-pointer" title="Edit record"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteRecord(c)} className="p-1 text-slate-400 hover:text-rose-400 transition cursor-pointer" title="Delete record"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Slide-over Form Overlay Modal (Right Drawer style) */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-slate-900 h-full border-l border-slate-800 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div>
                <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span>{modalMode === "add" ? "Insert New Record" : "Edit Existing Record"}</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                  Updating schema layer for {activeTab}
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields container */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 font-sans text-xs">
              <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850 text-[11px] text-slate-400 pb-3 leading-relaxed flex items-start gap-2 mb-2">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Assign a unique primary key ID below. Modifying matching entities is monitored with decorated log counters.</span>
              </div>

              {/* Unique ID Field (Readonly in Edit Mode to maintain referential integrity) */}
              <div>
                <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                  {currentIdField} (Primary Key {modalMode === "edit" && "• Read-only"})
                </label>
                <input
                  type="text"
                  required
                  disabled={modalMode === "edit"}
                  value={formFields[currentIdField] || ""}
                  onChange={(e) => setFormFields({ ...formFields, [currentIdField]: e.target.value })}
                  className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 font-mono focus:outline-none focus:border-indigo-500 disabled:opacity-50 transition"
                  placeholder="e.g. EV-110"
                />
              </div>

              {/* Events.json Custom schemas inputs */}
              {activeTab === "events.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Event Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.event_name || ""}
                      onChange={(e) => setFormFields({ ...formFields, event_name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Product Launch Summit"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Category</label>
                      <select
                        value={formFields.category || "Workshop"}
                        onChange={(e) => setFormFields({ ...formFields, category: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      >
                        <option value="Workshop">Workshop</option>
                        <option value="Technical">Technical</option>
                        <option value="Corporate">Corporate</option>
                        <option value="Social">Social</option>
                        <option value="Science">Science</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Date</label>
                      <input
                        type="date"
                        required
                        value={formFields.date || ""}
                        onChange={(e) => setFormFields({ ...formFields, date: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Registration Fee ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formFields.registration_fee !== undefined ? formFields.registration_fee : ""}
                        onChange={(e) => setFormFields({ ...formFields, registration_fee: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Capacity slots</label>
                      <input
                        type="number"
                        required
                        value={formFields.capacity !== undefined ? formFields.capacity : ""}
                        onChange={(e) => setFormFields({ ...formFields, capacity: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                        placeholder="100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Venue Link ID</label>
                    <input
                      type="text"
                      required
                      value={formFields.venue_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, venue_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="VN-101"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Participant ID Links (Comma separated)</label>
                    <input
                      type="text"
                      value={formFields.participant_ids_raw || ""}
                      onChange={(e) => setFormFields({ ...formFields, participant_ids_raw: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="PT-101, PT-102"
                    />
                  </div>
                </>
              )}

              {/* Participants.json schemas inputs */}
              {activeTab === "participants.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.name || ""}
                      onChange={(e) => setFormFields({ ...formFields, name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Mohit Sharma"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formFields.email || ""}
                      onChange={(e) => setFormFields({ ...formFields, email: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="mohit@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Mobile Number</label>
                    <input
                      type="text"
                      required
                      value={formFields.mobile_number || ""}
                      onChange={(e) => setFormFields({ ...formFields, mobile_number: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="+91-9876543210"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Person Reference ID</label>
                    <input
                      type="text"
                      required
                      value={formFields.person_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, person_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="P-101"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Registered Event IDs (Comma separated)</label>
                    <input
                      type="text"
                      value={formFields.registered_events_raw || ""}
                      onChange={(e) => setFormFields({ ...formFields, registered_events_raw: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="EV-101, EV-102"
                    />
                  </div>
                </>
              )}

              {/* Organizers.json input forms */}
              {activeTab === "organizers.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Primary Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.name || ""}
                      onChange={(e) => setFormFields({ ...formFields, name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Alice Senior"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formFields.email || ""}
                      onChange={(e) => setFormFields({ ...formFields, email: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="alice@organizers.com"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Mobile Contact</label>
                    <input
                      type="text"
                      required
                      value={formFields.mobile_number || ""}
                      onChange={(e) => setFormFields({ ...formFields, mobile_number: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="+91-1234567890"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Person Reference ID</label>
                    <input
                      type="text"
                      required
                      value={formFields.person_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, person_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="P-202"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Assigned Event IDs (Comma separated)</label>
                    <input
                      type="text"
                      value={formFields.assigned_events_raw || ""}
                      onChange={(e) => setFormFields({ ...formFields, assigned_events_raw: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="EV-101, EV-103"
                    />
                  </div>
                </>
              )}

              {/* Venues schemas inputs */}
              {activeTab === "venues.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Venue Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.venue_name || ""}
                      onChange={(e) => setFormFields({ ...formFields, venue_name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Main Auditorium C"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Max capacity</label>
                      <input
                        type="number"
                        required
                        value={formFields.capacity !== undefined ? formFields.capacity : ""}
                        onChange={(e) => setFormFields({ ...formFields, capacity: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                        placeholder="250"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Availability Status</label>
                      <select
                        value={formFields.availability_status || "Available"}
                        onChange={(e) => setFormFields({ ...formFields, availability_status: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      >
                        <option value="Available">Available</option>
                        <option value="Booked">Booked</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Registrations templates inputs */}
              {activeTab === "registrations.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Participant ID Link</label>
                    <input
                      type="text"
                      required
                      value={formFields.participant_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, participant_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="PT-101"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Event ID Link</label>
                    <input
                      type="text"
                      required
                      value={formFields.event_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, event_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="EV-102"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Registration Date</label>
                    <input
                      type="date"
                      required
                      value={formFields.registration_date || ""}
                      onChange={(e) => setFormFields({ ...formFields, registration_date: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                    />
                  </div>
                </>
              )}

              {/* Payments ledger maps inputs */}
              {activeTab === "payments.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Linked Registration ID</label>
                    <input
                      type="text"
                      required
                      value={formFields.registration_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, registration_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="RG-101"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Amount ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formFields.amount !== undefined ? formFields.amount : ""}
                        onChange={(e) => setFormFields({ ...formFields, amount: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                        placeholder="29.99"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Payment Date</label>
                      <input
                        type="date"
                        required
                        value={formFields.payment_date || ""}
                        onChange={(e) => setFormFields({ ...formFields, payment_date: e.target.value })}
                        className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Status</label>
                    <select
                      value={formFields.payment_status || "Processed"}
                      onChange={(e) => setFormFields({ ...formFields, payment_status: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                    >
                      <option value="Processed">Processed</option>
                      <option value="Failed">Failed</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </>
              )}

              {/* Schedules.json entry forms */}
              {activeTab === "schedules.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Event ID Link</label>
                    <input
                      type="text"
                      required
                      value={formFields.event_id || ""}
                      onChange={(e) => setFormFields({ ...formFields, event_id: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-mono"
                      placeholder="EV-102"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Event Sessions Segment (Direct JSON Structure)</label>
                    <div className="bg-slate-950 rounded-xl p-3 border border-slate-850">
                      <textarea
                        rows={6}
                        required
                        value={JSON.stringify(formFields.event_sessions || [], null, 2)}
                        onChange={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value);
                            setFormFields({ ...formFields, event_sessions: parsed });
                          } catch (err) {}
                        }}
                        className="w-full bg-transparent border-0 font-mono text-[11px] text-emerald-400 focus:outline-none focus:ring-0 resize-none leading-relaxed"
                        placeholder="[ { 'time': '09:00 AM', 'title': 'Welcome remarks', 'speaker': 'Name' } ]"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 font-sans mt-2 leading-relaxed">
                      💡 Input must be a valid JSON array of objects representing session modules containing "time", "title" and "speaker" properties.
                    </p>
                  </div>
                </>
              )}

              {/* Certificates inputs */}
              {activeTab === "certificates.json" && (
                <>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Recipient Full Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.participant_name || ""}
                      onChange={(e) => setFormFields({ ...formFields, participant_name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Alice Mitchell"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Awarded Event Name</label>
                    <input
                      type="text"
                      required
                      value={formFields.event_name || ""}
                      onChange={(e) => setFormFields({ ...formFields, event_name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                      placeholder="Intro to Neural Networks Workshop"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">Issue Date</label>
                    <input
                      type="date"
                      required
                      value={formFields.issue_date || ""}
                      onChange={(e) => setFormFields({ ...formFields, issue_date: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition font-sans"
                    />
                  </div>
                </>
              )}

              {/* Form Action Buttons */}
              <div className="pt-6 border-t border-slate-800 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-850 hover:bg-slate-950 text-slate-400 hover:text-slate-200 font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold transition flex items-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving record...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Certificate Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[95vh] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <div className="text-left">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Certificate Verification Viewer / प्रमाण पत्र पूर्वावलोकन
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Credential ID: <span className="font-mono text-indigo-400 font-bold select-all">{previewCert.certificate_id}</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setPreviewCert(null)}
                className="p-1 px-2.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition text-xs font-semibold flex items-center gap-1 cursor-pointer"
                title="Dismiss preview"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close / बंद करें</span>
              </button>
            </div>

            {/* Modal Certificate Stage */}
            <div className="flex-1 p-6 md:p-10 bg-slate-955 overflow-y-auto flex justify-center items-center">
              {/* Actual Certificate Styling Card */}
              <div className="w-full max-w-3xl aspect-[1.414/1] bg-[#faf9f6] text-[#1e293b] p-6 md:p-10 border-[12px] border-[#1e293b] rounded shadow-2xl relative flex flex-col justify-between select-none text-center">
                {/* Thin internal border */}
                <div className="absolute inset-2 border-2 border-[#d97706] pointer-events-none"></div>

                {/* Content Header branding */}
                <div className="text-center mt-3 relative z-10">
                  <header className="text-[9px] md:text-[11px] font-bold text-indigo-600 tracking-[3px] uppercase font-sans">
                    OFFICIAL EVENT MANAGEMENT SUITE
                  </header>
                  <h1 className="text-xl md:text-3xl font-extrabold text-[#111827] mt-2 font-serif tracking-wider">
                    CERTIFICATE OF COMPLETION
                  </h1>
                  <p className="text-[10px] md:text-[13px] text-slate-500 italic mt-1 font-serif">
                    This official accolade is proudly presented in high standing to
                  </p>
                </div>

                {/* Nominee Name */}
                <div className="text-center my-4 relative z-10">
                  <h2 className="text-2xl md:text-4xl font-extrabold text-indigo-700 font-sans tracking-wide">
                    {previewCert.participant_name}
                  </h2>
                  <div className="w-48 md:w-80 h-[2px] bg-slate-300 mx-auto mt-2"></div>
                </div>

                {/* Body Details description */}
                <div className="text-center max-w-lg mx-auto relative z-10 px-4">
                  <p className="text-[10px] md:text-[13px] text-slate-600 leading-relaxed font-sans mt-1">
                    for active dedication, attendance, and successful qualification of criteria in the professional workspace event:
                  </p>
                  <p className="text-sm md:text-xl font-bold text-amber-700 font-serif mt-2 italic leading-tight">
                    {previewCert.event_name}
                  </p>
                  <p className="text-[9px] md:text-[11px] text-slate-505 font-sans mt-2">
                    having successfully qualified all rigorous training modules, expert sandboxes, and structural evaluations.
                  </p>
                </div>

                {/* Footer credentials seal and sign lines */}
                <div className="grid grid-cols-3 items-end pt-4 mt-2">
                  {/* Left Signature */}
                  <div className="text-center">
                    <div className="w-24 md:w-40 h-[1px] bg-slate-300 mx-auto"></div>
                    <p className="text-[9px] md:text-[11px] font-bold text-slate-700 mt-1.5 leading-none">Authorized Convener</p>
                    <p className="text-[7.5px] md:text-[9.5px] text-slate-500 italic mt-0.5 leading-none">Event Operations Office</p>
                  </div>

                  {/* Gold Seal Stamp */}
                  <div className="flex flex-col items-center justify-center relative">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-amber-400 rounded-full border-2 md:border-4 border-[#78350f] border-double flex flex-col items-center justify-center shadow-lg transform rotate-6 hover:rotate-0 transition duration-300">
                      <span className="text-[7px] md:text-[9px] font-bold text-amber-950 leading-none">VERIFIED</span>
                      <span className="text-[5.5px] md:text-[7.5px] font-bold text-amber-900 leading-none mt-1">EMS SEAL</span>
                    </div>
                    <span className="text-[7px] md:text-[8.5px] text-slate-500 font-semibold mt-2 block">DATE ORDERED:</span>
                    <span className="text-[8px] md:text-[10px] font-bold text-slate-800 font-mono leading-none">{previewCert.issue_date}</span>
                  </div>

                  {/* Right Signature */}
                  <div className="text-center">
                    <div className="w-24 md:w-40 h-[1px] bg-slate-300 mx-auto"></div>
                    <p className="text-[9px] md:text-[11px] font-bold text-slate-700 mt-1.5 leading-none">Registrar & Director</p>
                    <p className="text-[7.5px] md:text-[9.5px] text-slate-500 italic mt-0.5 leading-none">EMS Credentials Sandbox</p>
                  </div>
                </div>

                {/* Authentic tiny verification hash code */}
                <div className="text-center text-[7px] md:text-[9px] text-slate-400 font-mono mt-4">
                  VERIFICATION LOG ID: {previewCert.certificate_id} • OFFICIALLY CRYPTOGRAPHIC SIGNED
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="p-4 bg-slate-950 border-t border-slate-850 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <span className="text-[11px] text-slate-400 leading-tight text-center sm:text-left">
                Select from standard high definition image export or standard laser paper print layout.
              </span>
              <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => downloadCertificateAsPNG(previewCert)}
                  className="flex-1 sm:flex-none px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Image (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintCertificate(previewCert)}
                  className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-lg shadow-emerald-600/10 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
