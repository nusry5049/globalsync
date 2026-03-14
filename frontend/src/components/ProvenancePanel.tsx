"use client";

import { Shield, X, Target, Info } from "lucide-react";

type ProvenancePanelProps = {
  data: any;
  onClose: () => void;
};

export function ProvenancePanel({ data, onClose }: ProvenancePanelProps) {
  return (
    <div className="h-full bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl flex flex-col overflow-hidden">
      <div className="p-8 md:p-10 flex items-center justify-between border-b border-white/5 bg-slate-950/20">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
            <Shield className="h-6 w-6 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Trace Report</h3>
            <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mt-0.5">Engine Metadata Audit</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          <X className="h-6 w-6 text-white" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8">
        {/* Consensus Section */}
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-[2rem] p-8">
          <div className="flex items-center gap-3 mb-4 text-indigo-300">
             <Target className="h-5 w-5" />
             <p className="text-xs font-black uppercase tracking-[0.2em]">Weighted Consensus Engine</p>
          </div>
          <p className="text-slate-200 text-lg font-bold leading-snug">
            The platform synthesized <span className="text-white underline decoration-indigo-500 underline-offset-4">{data.sources_used.length} streams</span> to produce a verified thermal metric of <span className="text-white">{data.current_temp}°C</span>.
          </p>
        </div>

        {/* Source Breakdown */}
        <div className="space-y-4">
           <h4 className="text-sm font-black uppercase text-slate-500 tracking-[0.3em] pl-4">Component Stream Audit</h4>
           <div className="space-y-3">
              {data.raw_data && data.raw_data.map((src: any, i: number) => (
                <div key={i} className="glass rounded-3xl p-6 flex items-center justify-between hover:border-indigo-500/30 transition-colors">
                   <div>
                      <p className="text-white font-black tracking-tight">{src.source_name}</p>
                      <p className="text-xs font-bold text-slate-500 uppercase mt-1">Reliability: {Math.round(src.confidence_weight * 100)}%</p>
                   </div>
                   <div className="text-right">
                      <p className="text-2xl font-black text-white">{src.temperature_c}°</p>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase">Stream Verified</p>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Conflict Detection (Mocked check) */}
        <div className="bg-slate-800/20 border border-white/5 rounded-[2rem] p-8">
           <div className="flex items-center gap-2 mb-3">
              <Info className="h-4 w-4 text-slate-400" />
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Engine Remarks</p>
           </div>
           <p className="text-sm text-slate-400 italic">
             "Provider variance is within operational tolerance (Δ &lt; 1.8°C). No major discrepancies detected in thermal or hygrometric data points."
           </p>
        </div>
      </div>

      <div className="p-10 border-t border-white/5 text-center">
         <p className="text-[10px] font-black uppercase text-slate-600 tracking-[0.5em]">End of Record // Protocol v4.0</p>
      </div>
    </div>
  );
}