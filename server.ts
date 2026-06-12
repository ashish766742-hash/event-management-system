import express from "express";
import path from "path";
import fs from "fs";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Session storage for interactive terminal
interface TerminalSession {
  process: ChildProcessWithoutNullStreams;
  outputBuffer: string;
  isClosed: boolean;
  lastActive: number;
}

const activeSessions: Record<string, TerminalSession> = {};

// Clean up old zombie sessions every 2 minutes
setInterval(() => {
  const now = Date.now();
  for (const [sid, session] of Object.entries(activeSessions)) {
    if (now - session.lastActive > 10 * 60 * 1000) { // 10 minutes timeout
      try {
        session.process.kill();
      } catch (e) {}
      delete activeSessions[sid];
    }
  }
}, 120000);

// =========================================================================
// API ENDPOINTS
// =========================================================================

// File browsing API for code viewer
app.get("/api/files", (req, res) => {
  try {
    const pythonFiles = [
      "main.py",
      "person.py",
      "participant.py",
      "organizer.py",
      "event.py",
      "venue.py",
      "registration.py",
      "payment.py",
      "schedule.py",
      "certificate.py",
      "report.py",
      "event_management_system.py",
      "decorators.py",
      "utilities.py",
      "data_manager.py"
    ];
    
    const filesData = pythonFiles.map(name => {
      const fullPath = path.join(process.cwd(), name);
      let content = "";
      if (fs.existsSync(fullPath)) {
        content = fs.readFileSync(fullPath, "utf-8");
      }
      return { name, content };
    });

    res.json(filesData);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update single Python file from workspace
app.post("/api/files/save", (req, res) => {
  try {
    const { name, content } = req.body;
    if (!name || typeof content !== "string") {
      return res.status(400).json({ error: "Filename and content required." });
    }
    const fullPath = path.join(process.cwd(), name);
    fs.writeFileSync(fullPath, content, "utf-8");
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// JSON databases API
app.get("/api/databases", (req, res) => {
  try {
    const dbs = [
      "participants.json",
      "events.json",
      "registrations.json",
      "venues.json",
      "payments.json",
      "schedules.json",
      "certificates.json",
      "organizers.json"
    ];
    const data: Record<string, any> = {};
    for (const db of dbs) {
      const fullPath = path.join(process.cwd(), db);
      if (fs.existsSync(fullPath)) {
        try {
          data[db] = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
        } catch (je) {
          data[db] = [];
        }
      } else {
        data[db] = [];
      }
    }
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Save updated JSON databases back to disk
app.post("/api/databases/save", (req, res) => {
  try {
    const { filename, data } = req.body;
    if (!filename || !data) {
      return res.status(400).json({ error: "Filename and data are required." });
    }
    const dbs = [
      "participants.json",
      "events.json",
      "registrations.json",
      "venues.json",
      "payments.json",
      "schedules.json",
      "certificates.json",
      "organizers.json"
    ];
    if (!dbs.includes(filename)) {
      return res.status(400).json({ error: "Invalid database filename." });
    }
    const fullPath = path.join(process.cwd(), filename);
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 4), "utf-8");
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CSV Reports API
app.get("/api/reports", (req, res) => {
  try {
    const csvs = [
      "event_report.csv",
      "participant_report.csv",
      "revenue_report.csv",
      "venue_report.csv"
    ];
    const reports: Record<string, string> = {};
    for (const csv of csvs) {
      const fullPath = path.join(process.cwd(), csv);
      if (fs.existsSync(fullPath)) {
        reports[csv] = fs.readFileSync(fullPath, "utf-8");
      } else {
        reports[csv] = "";
      }
    }
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Trigger report generation on filesystem via Python Report class
app.post("/api/reports/generate", (req, res) => {
  // We can spawn a python script that loads EventManagementSystem and triggers reports menu item
  // To avoid menu prompt block, let's execute python directly using python3 -c "..." or execute a small command
  const pythonScript = `
from event_management_system import EventManagementSystem
from report import Report
system = EventManagementSystem()
system.load_state()

# 1. Generate Event & Revenue
rep_data = []
for e in system.events:
    matching_regs = sum(1 for r in system.registrations.values() if r.event_id == e.event_id)
    processed_rev = sum(p.amount for p in system.payments.values() if p.payment_status == "Processed" and system.registrations[p.registration_id].event_id == e.event_id)
    rep_data.append({
        "event_id": e.event_id,
        "event_name": e.event_name,
        "category": e.category,
        "date": e.date,
        "capacity": e.capacity,
        "enrolled_participants": matching_regs,
        "revenue_collected": processed_rev
    })
rep_obj = Report("REP-E01", "Event")
rep_obj.generate_and_export_report(rep_data, "event_report.csv")
rev_obj = Report("REP-R01", "Revenue")
rev_obj.generate_and_export_report(rep_data, "revenue_report.csv")

# 2. Generate Participant
p_data = []
for p in system.participants:
    p_data.append({
        "participant_id": p.participant_id,
        "name": p.name,
        "email": p.email,
        "mobile": p.mobile_number,
        "total_registered_events": len(p.registered_events)
    })
rep_obj_p = Report("REP-P01", "Participant")
rep_obj_p.generate_and_export_report(p_data, "participant_report.csv")

# 3. Venue Report
v_raw = []
for v in system.venues.values():
    v_raw.append({
        "venue_id": v.venue_id,
        "venue_name": v.venue_name,
        "max_capacity": v.capacity,
        "bookings_count": len(v.bookings)
    })
venue_rep = Report("REP-V01", "Venue")
venue_rep.generate_and_export_report(v_raw, "venue_report.csv")

print("Generated Success")
`;
  
  let p_proc = spawn("python", ["-c", pythonScript]);
  let output = "";
  let errorOutput = "";
  p_proc.stdout.on("data", (data) => output += data.toString());
  p_proc.stderr.on("data", (data) => errorOutput += data.toString());
  
  p_proc.on("close", (code) => {
    if (code === 0) {
      res.json({ success: true, log: output });
    } else {
      res.status(500).json({ success: false, error: errorOutput || `Process exited with code ${code}` });
    }
  });
});

// =========================================================================
// INTERACTIVE CONSOLE TERMINAL ENGINE
// =========================================================================

// Initialize interactive Python process
app.post("/api/terminal/init", (req, res) => {
  try {
    const sessionId = "session_" + Math.random().toString(36).substr(2, 9);
    
    // Use the Windows-friendly Python launcher installed on this machine.
    let pyExecutable = "python";
    let processInstance: ChildProcessWithoutNullStreams;

    try {
      processInstance = spawn(pyExecutable, ["-u", "main.py"], {
        env: { ...process.env, PYTHONUNBUFFERED: "1" }
      });
    } catch (e) {
      pyExecutable = "python";
      processInstance = spawn(pyExecutable, ["-u", "main.py"], {
        env: { ...process.env, PYTHONUNBUFFERED: "1" }
      });
    }

    const session: TerminalSession = {
      process: processInstance,
      outputBuffer: "",
      isClosed: false,
      lastActive: Date.now()
    };

    // Buffer incoming standard outputs
    processInstance.stdout.on("data", (data) => {
      session.outputBuffer += data.toString();
    });

    // Buffer error outputs too
    processInstance.stderr.on("data", (data) => {
      session.outputBuffer += data.toString();
    });

    processInstance.on("close", () => {
      session.isClosed = true;
    });

    processInstance.on("error", (err) => {
      session.outputBuffer += `\n[CRITICAL ERROR] Failed to start Python executable: ${err.message}\n`;
      session.isClosed = true;
    });

    activeSessions[sessionId] = session;
    res.json({ sessionId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Poll latest terminal prints
app.get("/api/terminal/poll", (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId || typeof sessionId !== "string") {
    return res.status(400).json({ error: "Session ID required" });
  }

  const session = activeSessions[sessionId];
  if (!session) {
    return res.status(404).json({ error: "Session expired or terminal not found" });
  }

  session.lastActive = Date.now();
  const logs = session.outputBuffer;
  session.outputBuffer = ""; // Flush read content

  res.json({
    logs,
    isClosed: session.isClosed
  });
});

// Send user input line (e.g. choice, data)
app.post("/api/terminal/input", (req, res) => {
  const { sessionId, input } = req.body;
  if (!sessionId || typeof input !== "string") {
    return res.status(400).json({ error: "sessionId and input string are required" });
  }

  const session = activeSessions[sessionId];
  if (!session) {
    return res.status(404).json({ error: "Session expired or terminal not found" });
  }

  session.lastActive = Date.now();
  if (session.isClosed) {
    return res.json({ success: false, error: "Terminal is already shut down." });
  }

  // Write line to python stdin
  session.process.stdin.write(input + "\n");
  res.json({ success: true });
});

// Kill active session
app.post("/api/terminal/kill", (req, res) => {
  const { sessionId } = req.body;
  const session = activeSessions[sessionId];
  if (session) {
    try {
      session.process.kill();
    } catch (e) {}
    delete activeSessions[sessionId];
  }
  res.json({ success: true });
});


// =========================================================================
// FRONTEND BUNDLING / VITE MIDDLEWARE
// =========================================================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULLSTACK] Server booted at http://0.0.0.0:${PORT}`);
  });
}

startServer();
