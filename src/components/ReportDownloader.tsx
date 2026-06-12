import React, { useState, useEffect } from "react";
import { Download, FileSpreadsheet, Play, CheckCircle, RefreshCw, AlertTriangle } from "lucide-react";

export default function ReportDownloader() {
  const [reports, setReports] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activeCsv, setActiveCsv] = useState<string>("event_report.csv");
  const [statusMsg, setStatusMsg] = useState("");

  const loadCsvs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reports");
      const data = await res.json();
      setReports(data);
    } catch (e: any) {
      console.error("Failed loading CSV logs: ", e);
    } finally {
      setLoading(false);
    }
  };

  const generateReportsOnServer = async () => {
    setGenerating(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/reports/generate", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setStatusMsg("Reports generated successfully via Python Report Class generator!");
        await loadCsvs();
      } else {
        setStatusMsg(`Failed re-generating reports: ${data.error}`);
      }
    } catch (err: any) {
      setStatusMsg(`Network execution failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    loadCsvs();
  }, []);

  // Helper to parse CSV strings into table JSON arrays
  const parseCsv = (csvStr: string) => {
    if (!csvStr || !csvStr.trim()) return { headers: [], rows: [] };
    const lines = csvStr.trim().split("\n");
    const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim());
    const rows = lines.slice(1).map((line) => {
      // Very basic CSV cell splitter that respects simple comma
      return line.split(",").map((cell) => cell.replace(/"/g, "").trim());
    });
    return { headers, rows };
  };

  const { headers, rows } = parseCsv(reports[activeCsv] || "");

  // Initiate user browser CSV download
  const triggerDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const csvMeta = [
    { name: "event_report.csv", desc: "Performance, Max Capacity, and booked metrics for events in the system." },
    { name: "participant_report.csv", desc: "Detailed records of participants and their respective event booking counts." },
    { name: "revenue_report.csv", desc: "Financial summary of processed entries, ticket dues, and collections." },
    { name: "venue_report.csv", desc: "Physical venue capacities and historical booking workloads." },
  ];

  return (
    <div className="bg-slate-900 overflow-hidden flex flex-col h-[650px] rounded-2xl">
      {/* CSV toolbar */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h3 className="font-semibold text-sm text-slate-200 font-sans flex items-center space-x-1.5">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>CSV Analytics & Reports Center</span>
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Exporting engine powered by decorated Python generators streaming one record at a time
          </p>
        </div>

        <button
          onClick={generateReportsOnServer}
          disabled={generating}
          className="flex items-center justify-center space-x-1.5 px-4 py-2 text-xs text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-medium transition cursor-pointer shadow-lg shadow-indigo-600/15"
        >
          <Play className={`w-3.5 h-3.5 ${generating ? "animate-spin" : ""}`} />
          <span>{generating ? "Executing Python generator..." : "Compile & Build CSV Reports"}</span>
        </button>
      </div>

      {statusMsg && (
        <div className={`px-4 py-2.5 border-b text-xs flex items-center space-x-2 ${
          statusMsg.includes("successfully") 
            ? "bg-emerald-500/10 text-emerald-400 border-emerald-900/30" 
            : "bg-rose-500/10 text-rose-400 border-rose-900/30"
        }`}>
          <CheckCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono">{statusMsg}</span>
        </div>
      )}

      {/* Grid file tabs side-by-side with reports table preview */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Left Side File Selector */}
        <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-4 shrink-0 overflow-y-auto space-y-2">
          <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-500 block mb-2">Select Report file</span>
          {csvMeta.map((item) => {
            const isActive = activeCsv === item.name;
            const hasData = reports[item.name] && reports[item.name].trim().length > 0;
            return (
              <button
                key={item.name}
                onClick={() => setActiveCsv(item.name)}
                className={`w-full text-left p-3.5 rounded-xl border text-xs font-mono transition flex flex-col cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-slate-900/40 border-slate-850 text-slate-300 hover:bg-slate-900/80 hover:text-white"
                }`}
              >
                <div className="flex items-center justify-between font-bold w-full">
                  <span className="truncate">{item.name}</span>
                  {hasData && (
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-500/20 font-semibold scale-90">Ready</span>
                  )}
                </div>
                <span className={`text-[11px] font-sans mt-2 line-clamp-2 leading-relaxed ${isActive ? "text-indigo-150" : "text-slate-400"}`}>
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Side CSV Table Visualizer */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
              <span className="text-xs text-slate-500 font-mono">Reading CSV outputs...</span>
            </div>
          ) : !reports[activeCsv] || parseCsv(reports[activeCsv]).headers.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 border border-dashed border-slate-800 rounded-2xl text-center bg-slate-950/40">
              <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
              <h5 className="font-semibold text-sm text-slate-350">CSV Report Not Compiled Yet</h5>
              <p className="text-xs text-slate-450 font-mono max-w-sm mt-1.5 leading-relaxed">
                The file <b>{activeCsv}</b> is currently empty or does not exist on disk.
              </p>
              <button
                onClick={generateReportsOnServer}
                className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/25 transition cursor-pointer"
              >
                Compile Report on Disk now
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 text-slate-300">
              <div className="flex items-center justify-between mb-3 shrink-0">
                <span className="text-xs font-mono text-slate-400">Previewing {rows.length} exported csv lines</span>
                <button
                  onClick={() => triggerDownload(activeCsv, reports[activeCsv])}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-xs text-indigo-400 bg-slate-950 hover:bg-slate-900 hover:text-white rounded-lg border border-slate-800 font-mono font-bold transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .csv</span>
                </button>
              </div>

              <div className="flex-1 overflow-auto border border-slate-800 rounded-2xl shadow-inner bg-slate-950/35">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950/80 text-slate-300 font-mono border-b border-slate-800">
                      {headers.map((h, i) => (
                        <th key={i} className="p-3 font-semibold uppercase tracking-wider text-[10px] text-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300 bg-slate-900/10">
                    {rows.map((rowArr, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-slate-850/40 transition-colors">
                        {rowArr.map((cellStr, cellIdx) => (
                          <td key={cellIdx} className="p-3 font-mono text-slate-300 whitespace-nowrap">{cellStr}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
