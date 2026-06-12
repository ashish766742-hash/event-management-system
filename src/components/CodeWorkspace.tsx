import React, { useState, useEffect } from "react";
import { Code, CheckCircle, Save, FileText, AlertTriangle, Play, FileCode } from "lucide-react";
import { PythonFile } from "../types";

export default function CodeWorkspace() {
  const [files, setFiles] = useState<PythonFile[]>([]);
  const [selectedFilename, setSelectedFilename] = useState<string>("main.py");
  const [editorContent, setEditorContent] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      if (Array.isArray(data)) {
        setFiles(data);
        const currentFile = data.find((f) => f.name === selectedFilename);
        if (currentFile) {
          setEditorContent(currentFile.content);
        }
      }
    } catch (e) {
      console.error("Error fetching python codebase: ", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFile = async () => {
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/files/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: selectedFilename, content: editorContent }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg(`Saved changes to '${selectedFilename}' successfully on server!`);
        // update local cached values
        setFiles((prev) =>
          prev.map((f) => (f.name === selectedFilename ? { ...f, content: editorContent } : f))
        );
        setTimeout(() => setStatusMsg(""), 3000);
      } else {
        setStatusMsg(`Failed saving: ${data.error}`);
      }
    } catch (e: any) {
      setStatusMsg(`Network write failed: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleSelectFile = (filename: string) => {
    setSelectedFilename(filename);
    const target = files.find((f) => f.name === filename);
    if (target) {
      setEditorContent(target.content);
    } else {
      setEditorContent("");
    }
    setStatusMsg("");
  };

  const currentFileMeta = files.find((f) => f.name === selectedFilename);

  return (
    <div className="bg-slate-900 overflow-hidden flex flex-col h-[650px] rounded-2xl">
      {/* Upper bar */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-slate-200 font-sans flex items-center space-x-1.5">
            <Code className="w-4 h-4 text-indigo-400" />
            <span>Python Workspace Code Explorer</span>
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Live interactive IDE: Read, write, and recompile real Python source codes directly on the server
          </p>
        </div>
        <button
          onClick={handleSaveFile}
          disabled={saving || loading || !editorContent}
          className="flex items-center space-x-1.5 px-4 py-2 text-xs text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-mono font-bold transition cursor-pointer shadow-lg shadow-indigo-600/15"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? "Writing file..." : "Commit changes"}</span>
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

      {/* Editor Main Splits */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Module Files Tree Column */}
        <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-4 shrink-0 overflow-y-auto space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-500 block mb-2">Workspace Module Tree</span>
          {files.map((file) => {
            const isSel = file.name === selectedFilename;
            return (
              <button
                key={file.name}
                onClick={() => handleSelectFile(file.name)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono transition flex items-center space-x-2.5 cursor-pointer ${
                  isSel
                    ? "bg-slate-900 border border-slate-800 text-indigo-400 font-bold"
                    : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                <FileCode className={`w-3.5 h-3.5 ${isSel ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="truncate">{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* Text Area Code Editor */}
        <div className="flex-1 bg-slate-950 overflow-hidden flex flex-col">
          {/* Editor Header panel */}
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-850 text-xs font-mono text-slate-400 flex items-center justify-between">
            <span>📝 Active editor: <b className="text-slate-200">{selectedFilename}</b></span>
            <span>UTF-8 | Type annotations</span>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-1">
              <span className="text-slate-500 text-xs font-mono animate-pulse">Retrieving server codeline matrix...</span>
            </div>
          ) : (
            <textarea
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
              className="flex-1 p-6 font-mono text-sm leading-relaxed text-slate-300 bg-slate-950 focus:outline-none focus:ring-0 border-0 resize-none overflow-y-auto selection:bg-indigo-500/30 scrollbar-thin scrollbar-thumb-slate-850"
              placeholder="Module content raw workspace string..."
              spellCheck={false}
            />
          )}
        </div>
      </div>
    </div>
  );
}
