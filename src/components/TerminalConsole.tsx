import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal as TerminalIcon, 
  Play, 
  RefreshCw, 
  Send, 
  ChevronRight, 
  ShieldAlert,
  BookOpen,
  Globe,
  Search as SearchIcon,
  HelpCircle,
  Check
} from "lucide-react";

// Option-by-option console guide database in English & Hindi
const instructions = [
  {
    id: "1",
    num: 1,
    titleEn: "Participant Management",
    titleHi: "प्रतिभागी प्रबंधन (Participant)",
    descEn: "Register new participants, view attendees alphabetically, or sorted by registration count (using dynamic lambda functions).",
    descHi: "नए प्रतिभागियों को पंजीकृत करें, नाम के अनुसार सूची देखें, या कुल पंजीकरण संख्या के अनुसार सॉर्ट करें (लैम्ब्डा सिस्टेमैटिक)।",
    stepsEn: [
      "Select option 1 in the terminal main menu.",
      "Type '1' to Add Participant, provide an ID (e.g., P-001), Name, Email and Mobile.",
      "Type '2' to view the alphabetic list of participants.",
      "Type '3' to view registration count order (sorted dynamically via Lambda).",
      "Type '4' to search a participant detail by ID."
    ],
    stepsHi: [
      "मुख्य मेनू में '1' दर्ज करके सब-प्रॉम्प्ट खोलें।",
      "नया प्रतिभागी जोड़ने के लिए '1' दबाएं; आईडी (जैसे, P-001), नाम, ईमेल और मोबाइल विवरण भरें।",
      "नाम के अनुसार क्रमबद्ध (सॉर्टेड) सूची देखने के लिए '2' दर्ज करें।",
      "पंजीकरण संख्या के आधार पर सॉर्ट सूची के लिए '3' दर्ज करें (पायथन लैम्ब्डा)।",
      "आईडी दर्ज करके किसी विशिष्ट प्रतिभागी की खोज करने के लिए '4' दर्ज करें।"
    ]
  },
  {
    id: "2",
    num: 2,
    titleEn: "Event Management",
    titleHi: "इवेंट प्रबंधन (Event)",
    descEn: "Create summits or deep dives, view chronological timelines, search events recursively, or analyze revenue lists.",
    descHi: "नए वर्कशॉप/सम्मेलन बनाएं, समय के अनुसार सूची देखें, रिकर्सिव सर्च करें या सर्वाधिक कुल राजस्व वाले इवेंट्स देखें।",
    stepsEn: [
      "Select option 2 in the main menu.",
      "Type '1' to create a new event. Specify ID, Name, Category (1-5), Date (YYYY-MM-DD), Venue ID, Fee, and seat capacity.",
      "Type '2' to display all events chronologically (Lambda sorted).",
      "Type '3' to perform recursive binary search over Event IDs.",
      "Type '4' to list top events of the organization sorted by total revenue collections."
    ],
    stepsHi: [
      "मुख्य मेनू में '2' दर्ज करके सब-प्रॉम्प्ट खोलें।",
      "नया इवेंट बनाने के लिए '1' दबाएं; आईडी, नाम, श्रेणी (1-5), तिथि (YYYY-MM-DD), वेन्यू आईडी, शुल्क और क्षमता दर्ज करें।",
      "तिथि और कैलेंडर अनुसार इवेंट सूची देखने के लिए '2' दबाएं (लैम्ब्डा सॉर्टेड)।",
      "आईडी द्वारा इवेंट को खोजने के लिए रिकर्सिव सर्च '3' दबाएं।",
      "कुल एकत्रित शुल्क राजस्व के अनुसार बढ़ते क्रम में शीर्ष इवेंट्स देखने के लिए '4' दबाएं।"
    ]
  },
  {
    id: "3",
    num: 3,
    titleEn: "Organizer Management",
    titleHi: "आयोजक प्रबंधन (Organizer)",
    descEn: "Register event directors, coordinators and assign them ownership of registered events.",
    descHi: "इवेंट समन्वयकों को पंजीकृत करें और उन्हें विशिष्ट इवेंट्स के संपादन की जिम्मेदारी सौंपें।",
    stepsEn: [
      "Select option 3 to manage coordinators.",
      "Type '1' to add organizer with contact details.",
      "Type '2' to view host roster.",
      "Type '3' to select an Organizer and assign them to an active Event ID."
    ],
    stepsHi: [
      "आयोजक प्रबंधन के लिए विकल्प '3' दर्ज करें।",
      "नया होस्ट जोड़ने के लिए '1' दबाएँ; ईमेल और फोन नंबर भरें।",
      "पंजीकृत सभी आयोजकों की सूची के लिए '2' दर्ज करें।",
      "आयोजक को किसी विशिष्ट कार्य इवेंट से जोड़ने के लिए '3' दर्ज करें।"
    ]
  },
  {
    id: "4",
    num: 4,
    titleEn: "Venue Management",
    titleHi: "स्थान प्रबंधन (Venue)",
    descEn: "List available campus spaces and run availability checks on discrete calendar dates.",
    descHi: "उपलब्ध कमरों, ऑडिटोरियम की सूची देखें और विशिष्ट तारीखों पर बुकिंग उपलब्धता की जांच करें।",
    stepsEn: [
      "Select option 4 to manage audit halls.",
      "Type '1' to display all registered spaces, their unique boundaries and seat configurations.",
      "Type '2' to search if a particular Room ID is completely free on a selected date."
    ],
    stepsHi: [
      "सभा सभागार प्रबंधन के लिए विकल्प '4' दर्ज करें।",
      "सभी उपलब्ध वेन्यू और उनकी सीट क्षमता की सूची के लिए '1' दबाएं।",
      "वेन्यू आईडी और तारीख दर्ज करके जांचें कि क्या वेन्यू उस दिन खाली ('Available') है या बुक है।"
    ]
  },
  {
    id: "5",
    num: 5,
    titleEn: "Registration Management",
    titleHi: "पंजीकरण प्रबंधन (Registration)",
    descEn: "Link a Participant ID to an Event ID with automatic database validation of remaining vacancy capacity.",
    descHi: "प्रतिभागी आईडी को इवेंट आईडी से जोड़ें। यह सीट सीमाओं की स्वतः जांच करता है और प्रविष्टि दर्ज करता है।",
    stepsEn: [
      "Select option 5 to register delegates.",
      "Type '1' to link attendee to an active event. (Applies venue seat maximum checks).",
      "Type '2' to retrieve all verified registrations."
    ],
    stepsHi: [
      "नामांकन करने और प्रविष्टियां देखने के लिए विकल्प '5' दर्ज करें।",
      "प्रतिभागी आईडी को इवेंट आईडी से जोड़ने के लिए '1' दबाएं (उपलब्ध सीटों की सीमा स्वतः जांची जाएगी)।",
      "सभी सक्रिय पंजीकरणों और उनके भुगतान की स्थिति देखने के लिए '2' दबाएं।"
    ]
  },
  {
    id: "6",
    num: 6,
    titleEn: "Payment Management",
    titleHi: "भुगतान प्रबंधन (Payment)",
    descEn: "View registration invoice ledgers with status, and record processed payment receipts.",
    descHi: "पंजीकरण राशि चालान सूची देखें और बकाया भुगतानों को पूर्ण या स्वीकृत चिह्नित करें।",
    stepsEn: [
      "Select option 6 in the command prompt.",
      "Type '1' to filter all invoices with 'Pending' balance details.",
      "Input index and key-in exact payable fee to shift payment status to 'Processed'."
    ],
    stepsHi: [
      "लंबित शुल्कों का निपटान करने के लिए विकल्प '6' दर्ज करें।",
      "लंबित ('Pending') बिलों की फेहरिस्त देखने के लिए '1' दबाएं।",
      "क्रमांक चुनकर संपूर्ण राशि दर्ज करें जिससे प्रणाली उसे भुगतान पूर्ण ('Processed') रिकॉर्ड कर ले।"
    ]
  },
  {
    id: "7",
    num: 7,
    titleEn: "Schedule Management",
    titleHi: "शेड्यूल प्रबंधन (Schedule)",
    descEn: "Build comprehensive event timelines, adding hours, topics and guest speakers.",
    descHi: "इवेंट सत्रों का समय, मुख्य विषय और अतिथि विशेषज्ञों का विवरण शेड्यूल से जोड़ें।",
    stepsEn: [
      "Select option 7 in the terminal.",
      "Type '1' to search an Event ID and render its planned hour schedules.",
      "Type '2' to add dynamic sessions specifying Topic, Time Range and Guest Speaker name."
    ],
    stepsHi: [
      "शेड्यूल प्रविष्टि हेतु विकल्प '7' दर्ज करें।",
      "किसी इवेंट का अलॉटेड शेड्यूल देखने के लिए '1' दबाएं।",
      "नया सत्र कालखंड (समय अंतराल, सत्र का शीर्षक, प्रस्तोता) जोड़ने के लिए '2' दबाएं।"
    ]
  },
  {
    id: "8",
    num: 8,
    titleEn: "Certificate Generation",
    titleHi: "प्रमाण पत्र निर्माण (Certificate)",
    descEn: "Issue secure credential hashes for events and cross-verify digital integrity codes.",
    descHi: "सफलतापूर्वक पूर्णता के क्रेडेंशियल प्रमाण पत्र निर्गत करें और उनकी वैधता की जांच करें।",
    stepsEn: [
      "Select option 8 to handle certificates.",
      "Type '1' to select registration items and write out structured digital certificates.",
      "Type '2' to input certificate codes for cross-verification of validity against hashes."
    ],
    stepsHi: [
      "प्रमाणपत्र प्रबंधन हेतु विकल्प '8' दर्ज करें।",
      "रजिस्ट्रेशन क्रमांक चुन कर प्रमाणपत्र जनरेट करने के लिए '1' दबाएं।",
      "डिजिटल सत्यता जांचने और नकली दस्तावेजों से बचाव के लिए सर्टिफिकेट आईडी सत्यापित करने '2' चुनें।"
    ]
  },
  {
    id: "9",
    num: 9,
    titleEn: "Reports & Dynamic Analytics",
    titleHi: "रिपोर्ट और आंकड़े निर्यात (Report)",
    descEn: "Compile core dynamic OOP statistics and output analytical tables to '.csv' spreadsheets.",
    descHi: "समस्त आंकड़े विश्लेषण चलाएं और डायरेक्ट '.csv' प्रारूप फ़ाइलें प्रणाली से एक्सपोर्ट करें।",
    stepsEn: [
      "Select option 9 to run administrative analytical queries.",
      "Type '1' to calculate dynamic OOP statistics summaries instantly.",
      "Type '2' to generate 'event_report.csv' and 'revenue_report.csv' on server disk.",
      "Type '3' to export 'participant_report.csv'.",
      "Type '4' or '5' to execute dynamic python list comprehensions filters."
    ],
    stepsHi: [
      "प्रशासनिक विश्लेषण रिपोर्ट निकालने के लिए विकल्प '9' दर्ज करें।",
      "सिस्टम का त्वरित गणितीय सारांश देखने के लिए '1' दबाएं।",
      "'event_report.csv' और 'revenue_report.csv' फ़ाइलें जनरेट करने के लिए '2' दबाएं।",
      "'participant_report.csv' एक्सपोर्ट करने के लिए '3' दर्ज करें।",
      "विशिष्ट सूची देखने के लिए '4' या '5' दबाएं (कंडिशनल लिस्ट कॉम्प्रिहेंशन)।"
    ]
  },
  {
    id: "10",
    num: 10,
    titleEn: "Save Database State",
    titleHi: "डेटाबेस सुरक्षित करें (Save DB)",
    descEn: "Serialize core memory state, dumping all active collections into JSON server store. crucial step to sync changes!",
    descHi: "मेमोरी के वर्तमान बदलावों को हार्ड डिस्क में स्थायी रूप से सेव (JSON फाइलों) में सहेजें (सिंक करने हेतु जरूरी)।",
    stepsEn: [
      "Type option 10 in the console when you finish updates.",
      "Hit Enter - Python writes events.json, participants.json, payments.json, venues.json, registries.",
      "The web's 'Persistent Databases' metrics grid will refresh to match this instant!"
    ],
    stepsHi: [
      "बदलावों को सुरक्षित करने के लिए कंसोल मेनू में '10' दर्ज करें।",
      "एंटर दबाएं - पायथन स्क्रिप्ट रैम में मौजूद डेटा को रिकॉर्ड फाइलों में सहेज देगी।",
      "डेटाबेस टैब और डैशबोर्ड अब नई प्रविष्टि से पूर्णतः सिंक हो जाएंगे।"
    ]
  },
  {
    id: "11",
    num: 11,
    titleEn: "Load Database State",
    titleHi: "डेटाबेस लोड करें (Load DB)",
    descEn: "Load latest serialized data tables from files into sandbox execution memory.",
    descHi: "परिवर्तित प्रविष्टियों को पायथन रनटाइम सबप्रोग्रेस मेमोरी में पुनः लोड करें।",
    stepsEn: [
      "Type option '11' in the console prompt.",
      "Highly recommended if you perform direct GUI modifications on Database grids and need the CLI to load them."
    ],
    stepsHi: [
      "प्रॉम्प्ट में '11' टाइप करें।",
      "यह तब उपयोगी होता है जब आपने डायरेक्ट मुख्य तालिका ग्रिड में बदलाव कर दिए हैं और आप चाहते हैं कि टर्मिनल भी उन्हें रीड करे।"
    ]
  },
  {
    id: "12",
    num: 12,
    titleEn: "Exit / Quit Interpreter",
    titleHi: "बंद करें (Exit)",
    descEn: "Gracefully shutdown the running Python subprocess application.",
    descHi: "पायथन सबप्रोग्रेस प्रक्रिया से बाहर निकलें (यह ऑटो-सेव करके बंद होगा)।",
    stepsEn: [
      "Type option '12' inside the terminal console prompt.",
      "The process shuts down safely, checking integrity constraints."
    ],
    stepsHi: [
      "कंसोल प्रॉम्प्ट में '12' टाइप करें।",
      "प्रक्रिया सुरक्षित रूप से समाप्त होकर सुचारू रूप से एग्जिट हो जाएगी।"
    ]
  }
];

interface TerminalConsoleProps {
  onDatabaseUpdate: () => void;
}

export default function TerminalConsole({ onDatabaseUpdate }: TerminalConsoleProps) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [terminalClosed, setTerminalClosed] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Bilingual instruction helper states
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [searchInstr, setSearchInstr] = useState("");
  const [activeInstructionNum, setActiveInstructionNum] = useState<number | null>(1);

  // Initialize Terminal Session
  const initTerminal = async () => {
    setLoading(true);
    setLogs(["[SYSTEM] Initiating clean interactive Python subprocess environment...", "Connecting to 'python3 -u main.py'..."]);
    setTerminalClosed(false);
    try {
      const res = await fetch("/api/terminal/init", { method: "POST" });
      const data = await res.json();
      if (data.sessionId) {
        setSessionId(data.sessionId);
        setLogs((prev) => [...prev, `[SYSTEM] Subprocess success. Session ID key: ${data.sessionId}`, "Ready. Type numbers (1-12) below to configure active Event matrices.\n"]);
      } else {
        setLogs((prev) => [...prev, `[CRITICAL] Server failed to create terminal subprocess: ${data.error}`]);
      }
    } catch (err: any) {
      setLogs((prev) => [...prev, `[CRITICAL] Network failed socket spawn: ${err.message}`]);
    } finally {
      setLoading(false);
    }
  };

  // Terminate Active Session
  const killTerminal = async () => {
    if (sessionId) {
      setLogs((prev) => [...prev, "\n[SYSTEM] Terminating Python executable subprocess..."]);
      try {
        await fetch("/api/terminal/kill", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
      } catch (e) {}
    }
    setSessionId(null);
    setTerminalClosed(true);
  };

  // Send User Input to Daemon
  const sendInput = async (e?: React.FormEvent, customValue?: string) => {
    if (e) e.preventDefault();
    if (!sessionId || terminalClosed) return;
    const cleanInput = customValue !== undefined ? customValue : inputVal;
    
    if (customValue === undefined) {
      setInputVal("");
    }

    // Output echo initially
    setLogs((prev) => [...prev, `> ${cleanInput}`]);

    // Automatically inspect entered menu to highlight related help card!
    const num = parseInt(cleanInput.trim(), 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      setActiveInstructionNum(num);
    }

    try {
      const res = await fetch("/api/terminal/input", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, input: cleanInput }),
      });
      const data = await res.json();
      if (!data.success) {
        setLogs((prev) => [...prev, `[SYSTEM ERROR] ${data.error}`]);
      } else {
        // Trigger generic data pull upstairs on save/exit triggers for sync
        if (cleanInput === "10" || cleanInput === "12" || cleanInput === "11") {
          setTimeout(() => onDatabaseUpdate(), 500);
        }
      }
    } catch (err: any) {
      setLogs((prev) => [...prev, `[SYSTEM NETWORK ERROR] Failed to push data: ${err.message}`]);
    }

    inputRef.current?.focus();
  };

  // Poll outputs while session exists
  useEffect(() => {
    if (!sessionId || terminalClosed) return;

    let timer: any;
    const pollLogs = async () => {
      try {
        const res = await fetch(`/api/terminal/poll?sessionId=${sessionId}`);
        if (!res.ok) {
          setTerminalClosed(true);
          return;
        }
        const data = await res.json();
        
        if (data.logs) {
          // split lines nicely
          setLogs((prev) => [...prev, data.logs]);
        }
        
        if (data.isClosed) {
          setTerminalClosed(true);
          setLogs((prev) => [...prev, "\n*** [PROCESS TERMINATED] Python child process exited. ***"]);
          onDatabaseUpdate(); // reload data dynamically
        }
      } catch (error) {
        console.error("Failed polling logs:", error);
      }
      
      timer = setTimeout(pollLogs, 250); // fast polling interval
    };

    pollLogs();
    return () => {
      clearTimeout(timer);
    };
  }, [sessionId, terminalClosed]);

  // Keep terminal scrolled to bottom
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Autoload initially
  useEffect(() => {
    initTerminal();
    return () => {
      killTerminal();
    };
  }, []);

  // Filter instructions based on search box input
  const filteredInstructions = instructions.filter((item) => {
    const q = searchInstr.toLowerCase().trim();
    if (!q) return true;
    return (
      item.titleEn.toLowerCase().includes(q) ||
      item.titleHi.includes(q) ||
      item.descEn.toLowerCase().includes(q) ||
      item.descHi.includes(q) ||
      item.num.toString() === q
    );
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-[650px] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl relative font-sans">
      
      {/* LEFT COLUMN: INTERACTIVE PYTHON TERMINAL (7/12 cols) */}
      <div className="lg:col-span-7 flex flex-col h-full border-b lg:border-b-0 lg:border-r border-slate-800">
        
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <TerminalIcon className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs text-slate-300 font-semibold tracking-wide">
              Interactive Python Console (main.py)
            </span>
            {sessionId && (
              <span className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-mono text-[10px] border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>PID Active</span>
              </span>
            )}
            {terminalClosed && (
              <span className="px-2.5 py-0.5 rounded-md bg-rose-500/10 text-rose-400 font-mono text-[10px] border border-rose-500/20">
                Offline
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={initTerminal}
              disabled={loading}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 text-slate-350 font-mono font-medium transition cursor-pointer"
              title="Restart the Python interpreter"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Restart Interpreter</span>
            </button>
          </div>
        </div>

        {/* Code Help Alert Panel */}
        <div className="px-4 py-2 bg-slate-900/60 text-[11px] text-slate-400 border-b border-slate-800/60 font-mono flex items-center justify-between">
          <span className="truncate">💡 Enter numbers <b>1-12</b> below to invoke specific business modules. Choose <b>10</b> to save database files.</span>
          <span className="text-emerald-400 font-semibold hidden sm:inline">OOP Sandbox v4.5</span>
        </div>

        {/* Logs Shell display */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed text-slate-200 space-y-1.5 scrollbar-thin select-text bg-slate-950">
          {logs.map((log, index) => {
            const isUser = log.startsWith("> ");
            const isErr = log.startsWith("[ERROR]") || log.includes("[CRITICAL]") || log.includes("[FAILED]") || log.startsWith("[SYSTEM ERROR]");
            const isLog = log.includes("[LOG -");
            const isSuccess = log.includes("[SUCCESS]") || log.includes("[VERIFIED]");

            let colorClass = "text-slate-300";
            if (isUser) {
              colorClass = "text-amber-400 font-semibold";
            } else if (isErr) {
              colorClass = "text-rose-400 font-medium bg-rose-950/20 px-2 py-1 rounded border border-rose-900/30 my-1 block whitespace-pre-wrap";
            } else if (isLog) {
              colorClass = "text-indigo-400 font-medium bg-slate-900/50 px-2 py-1.5 rounded border border-slate-800 block my-1 whitespace-pre-wrap";
            } else if (isSuccess) {
              colorClass = "text-emerald-400 font-medium bg-emerald-950/20 px-2.5 py-1.5 rounded border border-emerald-900/30 block my-1 whitespace-pre-wrap";
            }

            return (
              <pre key={index} className={`${colorClass} whitespace-pre-wrap text-[13px] break-all font-mono tracking-normal leading-relaxed`}>
                {log}
              </pre>
            );
          })}
          <div ref={logEndRef} />
        </div>

        {/* Terminal Input Footer Form */}
        <form onSubmit={sendInput} className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2 font-mono">
          <ChevronRight className="w-4 h-4 text-slate-400 font-bold" />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={terminalClosed ? "Console offline. Press Restart Interpreter to begin." : "Provide input to script and hit Enter..."}
            disabled={terminalClosed}
            className="flex-1 bg-transparent font-mono text-sm text-slate-200 placeholder-slate-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={terminalClosed || !inputVal.trim()}
            className="p-1.5 rounded-full text-slate-400 hover:text-emerald-400 hover:bg-slate-800 disabled:opacity-20 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: INTERACTIVE BILINGUAL COMMAND GUIDE HANDBOOK (5/12 cols) */}
      <div className="lg:col-span-5 flex flex-col h-full bg-slate-900/20 overflow-hidden font-sans">
        
        {/* Handbook Header Navigation & Language Toggler */}
        <div className="p-4 bg-slate-900 border-b border-slate-800/80 flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-sans">
                {lang === "en" ? "Console Command Guide" : "कंसोल उपयोग निर्देश मार्गदर्शिका"}
              </h3>
            </div>
            
            {/* Language Selector Segment Toggle */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-3 py-1 text-xs rounded-lg transition-all font-bold cursor-pointer flex items-center gap-1 ${
                  lang === "en" 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>English</span>
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`px-3 py-1 text-xs rounded-lg transition-all font-bold cursor-pointer flex items-center gap-1 ${
                  lang === "hi" 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>हिन्दी</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            {lang === "en" 
              ? "All active terminal selection points (1 to 12) translated step-by-step. Toggle language to view instantly."
              : "सभी सक्रिय टर्मिनल पॉइंट (1 से 12) के उपयोग का हिंदी अनुवाद। त्वरित सहायता के लिए ऊपर क्लिक करें।"}
          </p>

          {/* Guide Search Box */}
          <div className="relative">
            <SearchIcon className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchInstr}
              onChange={(e) => setSearchInstr(e.target.value)}
              placeholder={lang === "en" ? "Search commands, steps or section num..." : "निर्देश या क्रमांक खोजें..."}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition font-sans"
            />
            {searchInstr && (
              <button 
                onClick={() => setSearchInstr("")}
                className="absolute right-3 top-2 text-xs text-slate-500 hover:text-slate-300 font-sans"
              >
                {lang === "en" ? "Clear" : "साफ़ करें"}
              </button>
            )}
          </div>
        </div>

        {/* Scrollable instructions list content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin bg-slate-950/20">
          {filteredInstructions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <HelpCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs font-semibold">
                {lang === "en" ? "No matching operations found" : "कोई संबंधित निर्देश नहीं मिला"}
              </p>
              <p className="text-[10px] mt-1 text-slate-600">
                {lang === "en" ? "Try searching for a number from 1 to 12" : "कृपया 1 से 12 के बीच कोई संख्या खोजें"}
              </p>
            </div>
          ) : (
            filteredInstructions.map((item) => {
              const isActive = activeInstructionNum === item.num;
              return (
                <div 
                  key={item.id}
                  onClick={() => setActiveInstructionNum(item.num)}
                  className={`border rounded-2xl p-4 transition-all duration-200 cursor-pointer text-xs ${
                    isActive
                      ? "bg-slate-900 border-indigo-500/60 shadow-lg shadow-indigo-500/5"
                      : "bg-slate-950/30 border-slate-800/80 hover:border-slate-800 hover:bg-slate-900/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-[11px] ${
                        isActive ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"
                      }`}>
                        {item.num}
                      </span>
                      <h4 className={`font-bold font-sans ${isActive ? "text-indigo-400" : "text-slate-200"}`}>
                        {lang === "en" ? item.titleEn : item.titleHi}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!sessionId) {
                            alert(lang === "en" ? "Please start/restart the interactive interpreter first at the top of the terminal!" : "कृपया पहले टर्मिनल के शीर्ष पर दुभाषिया/इंटरप्रेटर शुरू करें!");
                            return;
                          }
                          sendInput(undefined, item.num.toString());
                        }}
                        className={`px-2.5 py-1 rounded-xl font-sans font-bold text-[10px] transition duration-150 flex items-center gap-1 cursor-pointer select-none ${
                          isActive
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/10"
                            : "bg-slate-800 text-slate-350 hover:bg-slate-700 border border-slate-700/50"
                        }`}
                        title={lang === "en" ? `Execute option ${item.num} in terminal` : `इस विकल्प को टर्मिनल में चलाएं`}
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>{lang === "en" ? "Run Option" : "चलाएं"}</span>
                      </button>
                      {isActive && (
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-semibold uppercase animate-pulse">
                          {lang === "en" ? "Active" : "सक्रिय"}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-2">
                    {lang === "en" ? item.descEn : item.descHi}
                  </p>

                  {/* Step indicators under the active item */}
                  {isActive && (
                    <div className="mt-3.5 pt-3.5 border-t border-slate-800/60 space-y-2">
                      <div className="text-[10px] font-bold text-slate-200 uppercase tracking-widest mb-1">
                        {lang === "en" ? "Interactive Sequence" : "संवादात्मक कदम निर्देश"}
                      </div>
                      {(lang === "en" ? item.stepsEn : item.stepsHi).map((step, idx) => (
                        <div key={idx} className="flex gap-2 text-[11px] text-slate-300 items-start leading-relaxed font-sans">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Quick action button reminder */}
        <div className="p-3 bg-slate-900/50 border-t border-slate-800 text-[10px] text-slate-450 text-center leading-relaxed font-mono font-medium shrink-0">
          {lang === "en"
            ? "Sync Database: Remember to select Option 10 in console to push inputs!"
            : "डेटा सिंक: कंसोल में 10 चुनकर डाटा को परमानेंट सहेजना न भूलें!"}
        </div>
      </div>
      
    </div>
  );
}
