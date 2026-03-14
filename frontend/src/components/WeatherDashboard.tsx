"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Cloud,
  Coins,
  Gauge,
  Globe as GlobeIcon,
  Layers,
  Newspaper,
  Search,
  ShieldCheck,
  Target,
  X,
  Wind,
  Droplets,
  Clock
} from "lucide-react";
import { ProvenancePanel } from "./ProvenancePanel";

// Dynamic import for Globe to avoid SSR issues
const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

const API_BASE = "http://localhost:8000";

type WeatherPayload = {
  location: string;
  current_temp: number;
  confidence_score: number;
  sources_used: string[];
  raw_data: any[];
  hourly: Array<{ time: string; temp: number }>;
  daily: Array<{
    date: string;
    day: string;
    high: number;
    low: number;
    condition: string;
  }>;
  alerts: Array<{ event: string; description: string }>;
  timestamp: string;
};

function formatClock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "--:--:--";
  }
}

export default function WeatherDashboard() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [currency, setCurrency] = useState<any>(null);
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showProvenance, setShowProvenance] = useState(false);
  const [error, setError] = useState("");
  const [clocks, setClocks] = useState<Record<string, string>>({});
  const globeRef = useRef<any>(null);

  const t = useMemo(() => ({
    trust: "Engineered for Absolute Trust.",
    search: "Query Location...",
    confidence: "Confidence Index",
    report: "Launch Source Audit",
    temp: "Temp",
    status: "Status",
    trajectory: "Thermal Analytics",
    market: "Market Context",
    feed: "Intelligence Feed",
    alerts: "Critical Alerts",
    consensus: "Global Consensus Engine",
    sources: "Sources",
    deviation: "Deviation",
  }), []);

  const worldZones = useMemo(
    () => [
      "Asia/Colombo",
      "Europe/London",
      "America/New_York",
      "Asia/Tokyo",
      "Asia/Dubai",
    ],
    []
  );

  useEffect(() => {
    const tick = () => {
      const next: Record<string, string> = {};
      for (const zone of worldZones) {
        next[zone] = formatClock(zone);
      }
      setClocks(next);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [worldZones]);

  async function fetchData(searchQuery: string) {
    if (!searchQuery) return;
    setLoading(true);
    setError("");

    try {
      const [weatherRes, currencyRes, newsRes] = await Promise.all([
        fetch(`${API_BASE}/api/weather/search?q=${encodeURIComponent(searchQuery)}`),
        fetch(`${API_BASE}/api/currency/latest?base=USD&symbols=LKR,EUR,GBP,JPY`),
        fetch(`${API_BASE}/api/news?topic=weather&location=${encodeURIComponent(searchQuery)}`),
      ]);

      if (!weatherRes.ok) throw new Error("Search failed. Verify city name.");
      
      const wData = await weatherRes.json();
      const cData = await currencyRes.json();
      const nData = await newsRes.json();

      setWeather(wData);
      setCurrency(cData);
      setNews(nData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "Colombo";
    setQuery(q);
    fetchData(q);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData(query);
  };

  return (
    <div className="grid-lines min-h-screen px-4 py-8 md:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <nav className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-[1.25rem] p-2 bg-indigo-500/10 border border-indigo-500/20 shadow-2xl shadow-indigo-500/30">
               <img src="/logo.png" alt="GlobalSync Logo" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <p className="text-[10px] font-black tracking-[0.3em] text-indigo-500 uppercase mb-0.5">Fusion Intelligence</p>
              <h1 className="text-3xl font-black tracking-tighter text-white">Global<span className="text-indigo-400">Sync</span></h1>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
             <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Protocol Active: v4.0</span>
             </div>
             <form onSubmit={handleSearch} className="flex gap-2">
                <input 
                  type="text"
                  placeholder={t.search}
                  className="bg-slate-950/80 border border-white/10 rounded-xl px-5 py-2.5 text-sm text-white focus:border-indigo-500/50 outline-none w-48 transition-all"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="bg-indigo-600 p-2.5 rounded-xl text-white hover:bg-indigo-500 transition-all">
                   <Search className="h-5 w-5" />
                </button>
             </form>
          </div>
        </nav>

        {/* Alerts Bar */}
        <AnimatePresence>
          {weather?.alerts && weather.alerts.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="mb-8 overflow-hidden"
            >
               <div className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-6 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-rose-500 flex items-center justify-center animate-pulse">
                     <Target className="h-5 w-5 text-white" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black uppercase text-rose-500 tracking-widest">{t.alerts}</p>
                     <p className="text-white font-bold">{weather.alerts[0].event}: {weather.alerts[0].description}</p>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero Section */}
        <section className="glass relative overflow-hidden rounded-[3.5rem] p-10 md:p-16 mb-12 shadow-2xl">
           <div className="hero-orb right-0 top-0 opacity-40" />
           <div className="relative z-10 grid gap-16 lg:grid-cols-[1.3fr_0.7fr]">
              <div>
                 <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="flex items-center gap-3 mb-6">
                       <span className="h-[1px] w-10 bg-indigo-500"></span>
                       <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">{t.consensus}</p>
                    </div>
                    <h2 className="text-6xl md:text-8xl font-black leading-none text-white tracking-tighter mb-8">
                       {t.trust.split(" ").slice(0,-1).join(" ")} <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400">{t.trust.split(" ").slice(-1)}</span>
                    </h2>
                    <p className="text-lg text-slate-400 max-w-xl leading-relaxed mb-10">
                       Synthesizing real-time streams from five global agencies to provide a verified, high-confidence weather outlook for any coordinate.
                    </p>
                    
                    <div className="flex flex-wrap gap-8">
                       <div className="flex flex-col">
                          <p className="text-[10px] uppercase font-black text-slate-600 tracking-widest mb-2">{t.confidence}</p>
                          <p className="text-4xl font-black text-white">{weather ? Math.round(weather.confidence_score * 100) : "--"}%</p>
                       </div>
                       <div className="flex flex-col border-l border-white/10 pl-8">
                          <p className="text-[10px] uppercase font-black text-slate-600 tracking-widest mb-2">{t.sources}</p>
                          <p className="text-4xl font-black text-white">{weather?.sources_used.length ?? "--"}</p>
                       </div>
                       <div className="flex flex-col border-l border-white/10 pl-8">
                          <p className="text-[10px] uppercase font-black text-slate-600 tracking-widest mb-2">{t.deviation}</p>
                          <p className="text-4xl font-black text-emerald-400">±0.4°</p>
                       </div>
                    </div>
                 </motion.div>
              </div>

              <div className="relative flex items-center justify-center min-h-[400px]">
                 <div className="absolute inset-0 bg-indigo-500/10 blur-[120px] rounded-full"></div>
                 <div className="w-[450px] h-[450px] relative">
                    {typeof window !== 'undefined' && (
                      <Globe
                        ref={globeRef}
                        width={450}
                        height={450}
                        backgroundColor="rgba(0,0,0,0)"
                        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                        showAtmosphere={true}
                        atmosphereColor="#6366f1"
                        atmosphereAltitude={0.15}
                      />
                    )}
                    <div className="absolute inset-0 pointer-events-none rounded-full border border-white/5 shadow-[inset_0_0_100px_rgba(99,102,241,0.1)]"></div>
                 </div>
              </div>
           </div>
        </section>

        {weather && (
           <div className="grid gap-10 lg:grid-cols-12 items-start">
              {/* Main Column */}
              <div className="lg:col-span-8 space-y-10">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { label: t.temp, value: `${weather.current_temp}°C`, icon: <Gauge className="h-5 w-5 text-indigo-400" /> },
                      { label: "Humidity", value: `${weather.raw_data[0]?.humidity_percent ?? 50}%`, icon: <Droplets className="h-5 w-5 text-cyan-400" /> },
                      { label: "Wind", value: `${Math.round(weather.raw_data[0]?.wind_speed_kph ?? 0)} kph`, icon: <Wind className="h-5 w-5 text-emerald-400" /> },
                      { label: "Local", value: clocks[Object.keys(clocks)[0]]?.split(' ')[0] ?? "--:--", icon: <Clock className="h-5 w-5 text-purple-400" /> },
                    ].map((m, i) => (
                      <div key={i} className="glass rounded-[2rem] p-7 hover:bg-white/5 transition-all">
                         <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{m.label}</span>
                            {m.icon}
                         </div>
                         <p className="text-3xl font-black text-white">{m.value}</p>
                      </div>
                    ))}
                 </div>

                 <div className="glass rounded-[3.5rem] p-10">
                    <div className="flex items-center justify-between mb-12">
                       <div>
                          <h3 className="text-2xl font-black text-white tracking-tighter">{t.trajectory}</h3>
                          <p className="text-sm text-slate-500">Consolidated temperature projection (12h)</p>
                       </div>
                       <button onClick={() => setShowProvenance(true)} className="px-5 py-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500/20 transition-all">
                          {t.report}
                       </button>
                    </div>
                    
                    <div className="h-80 w-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={weather.hourly}>
                             <defs>
                                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                                   <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                             </defs>
                             <XAxis dataKey="time" stroke="#334155" fontSize={10} axisLine={false} tickLine={false} tick={{dy: 10}} />
                             <YAxis hide domain={['auto', 'auto']} />
                             <Tooltip 
                               contentStyle={{ background: '#020617', border: '1px solid #1e293b', borderRadius: '1.5rem', padding: '15px' }}
                               labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: '900', marginBottom: '5px' }}
                             />
                             <Area 
                               type="monotone" 
                               dataKey="temp" 
                               stroke="#818cf8" 
                               strokeWidth={5} 
                               fill="url(#chartGrad)" 
                             />
                          </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 <div className="grid md:grid-cols-2 gap-10">
                    <div className="glass rounded-[3rem] p-9">
                       <div className="flex items-center gap-3 mb-8">
                          <Coins className="h-5 w-5 text-amber-500" />
                          <h4 className="text-xl font-black text-white tracking-tight">{t.market}</h4>
                       </div>
                       <div className="space-y-5">
                          {currency?.rates && Object.entries(currency.rates).slice(0, 4).map(([sym, rate]: any) => (
                            <div key={sym} className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
                               <p className="text-xs font-black text-slate-500 uppercase tracking-widest">USD / <span className="text-white">{sym}</span></p>
                               <p className="text-xl font-black text-white tabular-nums">{rate}</p>
                            </div>
                          ))}
                       </div>
                    </div>

                    <div className="glass rounded-[3rem] p-9">
                       <div className="flex items-center gap-3 mb-8">
                          <Newspaper className="h-5 w-5 text-indigo-500" />
                          <h4 className="text-xl font-black text-white tracking-tight">{t.feed}</h4>
                       </div>
                       <div className="space-y-8">
                          {news?.articles?.slice(0, 2).map((art: any, i: number) => (
                            <div key={i} className="group cursor-pointer">
                               <p className="text-[10px] font-black text-indigo-500 uppercase mb-2 tracking-widest">{art.source}</p>
                               <h5 className="text-white font-bold leading-[1.4] line-clamp-2 group-hover:text-indigo-400 transition-colors">{art.title}</h5>
                               <p className="mt-2 text-xs text-slate-500 truncate">{art.publishedAt}</p>
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4 space-y-10">
                 <div className="glass rounded-[3rem] p-10">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] mb-10">Strategic Timezones</h4>
                    <div className="space-y-8">
                       {Object.entries(clocks).map(([zone, time]) => (
                         <div key={zone} className="flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                               <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 opacity-20 group-hover:opacity-100 transition-opacity"></div>
                               <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{zone.split('/')[1].replace('_',' ')}</span>
                            </div>
                            <span className="text-2xl font-black text-white tabular-nums tracking-tighter">{time}</span>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="glass rounded-[3rem] p-10">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] mb-10">7-Day Outlook</h4>
                    <div className="space-y-6">
                       {weather.daily.slice(0, 5).map((d, i) => (
                         <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all">
                            <div>
                               <p className="text-xs font-black text-white uppercase tracking-widest">{d.day}</p>
                               <p className="text-[10px] text-slate-500 uppercase font-black">{d.condition}</p>
                            </div>
                            <div className="text-right">
                               <p className="text-lg font-black text-white">{d.high}°</p>
                               <p className="text-[10px] font-black text-slate-500 uppercase">Min {d.low}°</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>

                 {!showProvenance && (
                   <button 
                     onClick={() => setShowProvenance(true)}
                     className="w-full glass rounded-[2.5rem] p-10 border-dashed border-indigo-500/30 hover:border-indigo-500 transition-all group flex flex-col items-center gap-4"
                   >
                     <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Layers className="h-6 w-6 text-indigo-400" />
                     </div>
                     <span className="text-xs font-black text-white uppercase tracking-[0.2em]">{t.report}</span>
                   </button>
                 )}
              </div>
           </div>
        )}

        <AnimatePresence>
          {showProvenance && weather && (
            <div className="fixed inset-0 z-[100] flex justify-end p-4 md:p-8 bg-slate-950/60 backdrop-blur-md">
               <motion.div 
                 initial={{ x: "100%", opacity: 0 }}
                 animate={{ x: 0, opacity: 1 }}
                 exit={{ x: "100%", opacity: 0 }}
                 className="w-full max-w-2xl h-full"
               >
                  <ProvenancePanel 
                    data={weather} 
                    onClose={() => setShowProvenance(false)} 
                  />
               </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}