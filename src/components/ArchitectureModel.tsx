import React from "react";
import { Cpu, Layers, GitFork, Shield, Share2, Code, ListFilter } from "lucide-react";

export default function ArchitectureModel() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[650px] overflow-y-auto pr-2 scrollbar-thin">
      {/* OOP Core Pillars Panel */}
      <div className="lg:col-span-2 space-y-6">
        {/* Core Architecture Map */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-slate-200 font-sans flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
            <Cpu className="w-5 h-5 text-indigo-400 shrink-0" />
            <span className="text-[14px]">Object-Oriented Design Blueprint</span>
          </h3>

          <div className="space-y-4">
            {/* Abstraction & Inheritance Tree */}
            <div className="bg-slate-950/40 rounded-2xl p-5 border border-slate-850">
              <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-2">
                <GitFork className="w-4 h-4" />
                <span>Abstraction & Inheritance (person.py)</span>
              </div>
              <p className="text-xs text-slate-350 leading-relaxed font-sans mb-3 font-normal">
                `Person` is structured as an <b>abstract base class (ABC)</b> using Python's `abc` module. It defines common parameters and establishes an interface where derived children must implement `display_details()`.
              </p>
              
              {/* Inherited Tree Diagram */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mt-4 font-mono">
                <div className="bg-indigo-900 text-white rounded-xl p-3 flex flex-col items-center justify-center border border-indigo-950 shadow-md">
                  <span className="text-xs font-bold font-mono">Person (ABC)</span>
                  <span className="text-[10px] text-indigo-200 mt-1">display_details() (Abstract)</span>
                </div>
                <div className="hidden sm:flex items-center justify-center font-bold text-slate-500 font-mono text-[11px] tracking-wide">
                  ── Inherits ──▶
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  <div className="bg-slate-950 border border-slate-850 rounded-lg p-2 text-[11px] font-semibold text-slate-200 flex flex-col justify-center">
                    <span>Participant(Person)</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Overridden detail block</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-850 rounded-lg p-2 text-[11px] font-semibold text-slate-200 flex flex-col justify-center">
                    <span>Organizer(Person)</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Overridden detail block</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Encapsulation & Polymorphism */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/40 rounded-2xl p-5 border border-slate-850">
                <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-2">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  <span>Encapsulation</span>
                </div>
                <p className="text-xs text-slate-350 leading-relaxed font-sans">
                  Private attributes like <code className="bg-slate-950 text-emerald-400 px-1.5 py-0.5 rounded border border-slate-850 text-[11px] font-mono font-bold">__person_id</code> and <code className="bg-slate-950 text-emerald-400 px-1.5 py-0.5 rounded border border-slate-850 text-[11px] font-mono font-bold">__registered_events</code> prevent unauthorized modification of structural variables from external callers, accessible only via secure getter/setter properties.
                </p>
              </div>

              <div className="bg-slate-950/40 rounded-2xl p-5 border border-slate-850">
                <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-2">
                  <Share2 className="w-4 h-4 text-indigo-400" />
                  <span>Polymorphism</span>
                </div>
                <p className="text-xs text-slate-350 leading-relaxed font-sans">
                  The abstract <code className="font-mono text-[11px] text-indigo-400">display_details()</code> method is overridden by both child classes to output completely tailored visual profiles, allowing callers to display entity traits polymorphically.
                </p>
              </div>
            </div>

            {/* Complete composite map */}
            <div className="bg-slate-950/40 rounded-2xl p-5 border border-slate-850">
              <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-2">
                <Layers className="w-4 h-4" />
                <span>Composition (event_management_system.py)</span>
              </div>
              <p className="text-xs text-slate-350 leading-relaxed font-sans mb-3">
                `EventManagementSystem` coordinates the lifecycle of events and registrations via <b>Composition</b>. It holds composite instances of venues, participants, schedules, certificates, and payments securely:
              </p>

              <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                {["Event Objects", "Venue Objects", "Registration Objects", "Payment Ledger Items", "Live Schedules", "Verified Certificates"].map((item, i) => (
                  <span key={i} className="bg-slate-950 border border-slate-850 text-indigo-400 px-3 py-1 rounded-lg font-medium text-[11px]">
                    📦 {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Side columns describing core features */}
      <div className="space-y-6">
        {/* Magic methods & tools */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-xs text-slate-200 font-sans flex items-center space-x-1.5 border-b border-slate-800 pb-3 mb-4 uppercase tracking-wider">
            <Code className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Python Mechanics Index</span>
          </h3>

          <div className="space-y-4">
            <div>
              <span className="block font-bold text-xs text-slate-300 font-mono">1. Magic Methods</span>
              <p className="text-xs text-slate-400 mt-1">
                <code className="font-mono font-semibold text-emerald-400">__str__()</code> & <code className="font-mono font-semibold text-emerald-400">__repr__()</code> provide human-readable entity diagnostic lines. <code className="font-mono font-semibold text-emerald-400">__len__()</code> returns the total event count dynamically.
              </p>
            </div>

            <div>
              <span className="block font-bold text-xs text-slate-300 font-mono">2. Decorator Logging</span>
              <p className="text-xs text-slate-400 mt-1">
                Target methods for creating events and registering participants are wrapped with custom high-order decorators like <code className="font-mono text-emerald-400">@log_event_creation</code>, generating auto-formatted log timestamps inside the shell.
              </p>
            </div>

            <div>
              <span className="block font-bold text-xs text-slate-300 font-mono">3. Recursive Searching</span>
              <p className="text-xs text-slate-400 mt-1">
                Finding event records triggers a divide-and-conquer algorithm in <b>event_management_system.py</b>, searching recursively until indices converge.
              </p>
            </div>

            <div>
              <span className="block font-bold text-xs text-slate-300 font-mono">4. Generator Stream (yield)</span>
              <p className="text-xs text-slate-400 mt-1">
                CSV report export uses python generators utilizing <code className="font-mono text-emerald-400">yield</code> keyword, pulling records lazily to ensure low memory footprint.
              </p>
            </div>
          </div>
        </div>

        {/* List comprehensions, lambda definitions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-xs text-slate-200 font-sans flex items-center space-x-1.5 border-b border-slate-805 pb-3 mb-4 uppercase tracking-wider">
            <ListFilter className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Functional Features</span>
          </h3>

          <div className="space-y-4">
            <div>
              <span className="block font-mono font-bold text-xs text-purple-400">Lambdas for Sorting</span>
              <p className="text-xs text-slate-400 mt-1">
                Sorting lists uses powerful, inline lambda functions:
                <code className="block bg-slate-950 border border-slate-850 p-2.5 rounded-xl text-[11px] font-mono text-emerald-400 mt-1.5 leading-snug">
                  sorted(events, key=lambda e: e.date)<br />
                  sorted(parts, key=lambda p: len(p.registered_events))
                </code>
              </p>
            </div>

            <div>
              <span className="block font-mono font-bold text-xs text-purple-400">List Comprehensions</span>
              <p className="text-xs text-slate-400 mt-1">
                Extracting subsets uses compressed comprehensions:
                <code className="block bg-slate-950 border border-slate-850 p-2.5 rounded-xl text-[11px] font-mono text-emerald-400 mt-1.5 leading-snug">
                  [e for e in events if e.date &gt;= today]<br />
                  [p for p in participants if len(p.registered_events) &gt; 0]
                </code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
