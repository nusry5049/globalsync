"use client";

import { useState } from "react";
import WeatherDashboard from "@/components/WeatherDashboard";
import LandingPage from "@/components/LandingPage";

export default function Home() {
  const [platformEntered, setPlatformEntered] = useState(false);

  return (
    <main className="min-h-screen bg-[#05060f] text-slate-200">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10">
        {!platformEntered ? (
          <LandingPage onEnter={() => setPlatformEntered(true)} />
        ) : (
          <div className="animate-in fade-in duration-1000">
            <WeatherDashboard />
            
            {/* Footer - Only show with dashboard */}
            <footer className="relative z-10 border-t border-white/5 py-12 mt-20">
              <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
                <p>© 2026 Weather Fusion Technologies. All sources cross-verified.</p>
                <div className="flex gap-8 mt-6 md:mt-0 font-medium">
                   <span className="hover:text-white cursor-pointer">OpenWeather</span>
                   <span className="hover:text-white cursor-pointer">Meteostat</span>
                   <span className="hover:text-white cursor-pointer">NOAA</span>
                   <span className="hover:text-white cursor-pointer">WeatherAPI</span>
                </div>
              </div>
            </footer>
          </div>
        )}
      </div>
    </main>
  );
}
