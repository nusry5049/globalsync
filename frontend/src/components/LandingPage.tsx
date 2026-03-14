"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Globe as GlobeIcon, Zap, ZoomIn, ZoomOut } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef } from "react";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

interface LandingPageProps {
  onEnter: () => void;
}

export default function LandingPage({ onEnter }: LandingPageProps) {
  const globeRef = useRef<any>(null);

  const handleZoomIn = () => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      controls.target.z -= 20;
    }
  };

  const handleZoomOut = () => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      controls.target.z += 20;
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#05060f]">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[150px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-500/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo Brand */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="rounded-2xl p-2 bg-indigo-500/10 border border-indigo-500/20 shadow-2xl shadow-indigo-500/40">
               <img src="/logo.png" alt="GlobalSync Logo" className="w-10 h-10 object-contain" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-white">
              Global<span className="text-indigo-400">Sync</span>
            </h1>
          </div>

          <h2 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-[0.9] mb-4">
            WEATHER <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400">
              INTELLIGENCE.
            </span>
          </h2>

          <div className="relative w-full max-w-lg mx-auto h-[300px] mb-8 flex justify-center items-center">
            {typeof window !== 'undefined' && (
              <Globe
                ref={globeRef}
                width={300}
                height={300}
                backgroundColor="rgba(0,0,0,0)"
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                showAtmosphere={true}
                atmosphereColor="#6366f1"
                atmosphereAltitude={0.15}
                // @ts-expect-error
                autoRotate={true}
                autoRotateSpeed={1.5}
              />
            )}
            
            {/* Zoom Controls */}
            <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 flex flex-col gap-2 z-20">
               <button onClick={handleZoomIn} className="p-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-indigo-500/50 transition-all backdrop-blur-md">
                  <ZoomIn className="h-5 w-5" />
               </button>
               <button onClick={handleZoomOut} className="p-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-indigo-500/50 transition-all backdrop-blur-md">
                  <ZoomOut className="h-5 w-5" />
               </button>
            </div>

            <div className="absolute inset-0 pointer-events-none rounded-full blur-[60px] bg-indigo-500/5 -z-10"></div>
          </div>

          <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed mb-12">
            Fused global agency data streams. Real-time consensus metrics. 
            Absoute trust for the modern atmosphere.
          </p>

          <button
            onClick={onEnter}
            className="group relative px-10 py-5 bg-white text-black font-black text-lg rounded-2xl flex items-center gap-3 mx-auto hover:bg-indigo-50 transition-all shadow-[0_0_50px_rgba(255,255,255,0.2)]"
          >
            LAUNCH PLATFORM
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16 pt-16 border-t border-white/5"
        >
          <div className="space-y-4">
            <div className="h-12 w-12 mx-auto rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-indigo-400" />
            </div>
            <h3 className="text-white font-black text-sm uppercase tracking-widest">Multi-Source Fusion</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Synthesizing OWM, WeatherAPI, and Meteostat into a single verified truth.</p>
          </div>
          <div className="space-y-4">
            <div className="h-12 w-12 mx-auto rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <GlobeIcon className="h-6 w-6 text-cyan-400" />
            </div>
            <h3 className="text-white font-black text-sm uppercase tracking-widest">3D Dynamics</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Interactive global visualization powered by Three.js and real-time coordination.</p>
          </div>
          <div className="space-y-4">
            <div className="h-12 w-12 mx-auto rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-white font-black text-sm uppercase tracking-widest">Instant Context</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Local time, market cross-rates, and global news feeds in one dashboard.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
