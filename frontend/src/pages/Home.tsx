import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Shield, Droplets, MapPin, 
  Activity, Zap, Crosshair, Users, Globe 
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  // If already logged in, redirect them immediately to their proper dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'CITIZEN' ? '/citizen/dashboard' : '/authority/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      
      {/* ──────────────── NAVBAR ──────────────── */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Shield size={20} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">AquaGuard</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/login')}
            className="hidden sm:block px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Login
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-full shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6">
        
        {/* ──────────────── HERO ──────────────── */}
        <section className="pt-20 md:pt-32 pb-24 md:pb-40 text-center relative">
          <div className="absolute top-0 right-1/4 w-[40vw] h-[40vw] bg-indigo-100 rounded-full blur-[100px] -z-10 opacity-60"></div>
          <div className="absolute bottom-0 left-1/4 w-[30vw] h-[30vw] bg-cyan-100 rounded-full blur-[100px] -z-10 opacity-60"></div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-100 bg-indigo-50/50 text-indigo-700 text-xs font-black uppercase tracking-widest mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Protecting Our Most Vital Resource
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[1.1] mb-6 max-w-4xl mx-auto"
          >
            Crowdsourced Intelligence for <br className="hidden md:block"/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">Urban Water Grids</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AquaGuard empowers citizens to report leaks instantly while giving municipalities AI-driven dashboards to prioritize and resolve water loss efficiently.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.3 }}
          >
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-slate-900 text-white text-base font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-3 mx-auto"
            >
              Start Reporting Instantly <ArrowRight size={18} />
            </button>
            <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-widest">OTP & Passwordless Login</p>
          </motion.div>
        </section>


        {/* ──────────────── AUDIENCE (Who we build for) ──────────────── */}
        <section className="py-24 border-t border-slate-200/60">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">Built for Both Sides of the City</h2>
            <p className="text-slate-500 font-medium max-w-xl mx-auto">By unifying residents and repair crews under one ecosystem, we eliminate the communication gap.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            
            {/* Citizen Panel */}
            <div className="bg-white p-10 rounded-[32px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-indigo-100 transition-all">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110"></div>
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 text-indigo-600">
                <Users size={28} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">For Citizens</h3>
              <p className="text-slate-500 mb-8 leading-relaxed font-medium">Turn everyday commutes into civic duty. Spot a leak, report it in seconds, and watch the city respond.</p>
              
              <ul className="space-y-4">
                {[
                  { icon: <Zap size={18} />, text: "Gamified leaderboards & impact scoring" },
                  { icon: <Globe size={18} />, text: "Community Validation (Upvotes/Downvotes)" },
                  { icon: <Crosshair size={18} />, text: "Live progress tracking on reported leaks" }
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                    <span className="text-indigo-500">{item.icon}</span> {item.text}
                  </li>
                ))}
              </ul>
            </div>

            {/* Authority Panel */}
            <div className="bg-slate-900 p-10 rounded-[32px] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-900/40 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110"></div>
              <div className="w-14 h-14 bg-indigo-900/50 rounded-2xl flex items-center justify-center mb-6 text-indigo-400">
                <Activity size={28} />
              </div>
              <h3 className="text-2xl font-black text-white mb-3 tracking-tight">For Municipalities</h3>
              <p className="text-slate-400 mb-8 leading-relaxed font-medium">Ditch the spreadsheets. A complete command center that automatically triages the worst leaks first.</p>
              
              <ul className="space-y-4">
                {[
                  { icon: <Crosshair size={18} />, text: "AI Severity & Water Loss Calculation" },
                  { icon: <MapPin size={18} />, text: "Geospatial Threat Clustering" },
                  { icon: <Shield size={18} />, text: "1-Click Operational Dispatch States" }
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-300">
                    <span className="text-indigo-400">{item.icon}</span> {item.text}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </section>


        {/* ──────────────── WHY WE ARE BETTER ──────────────── */}
        <section className="py-24 border-t border-slate-200/60 pb-32">
           <div className="mb-16">
             <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">Why AquaGuard Stands Out</h2>
             <p className="text-slate-500 font-medium">Legacy systems are slow and opaque. We built the exact opposite.</p>
           </div>
           
           <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {[
               { icon: <Zap />, title: "0-Latency UI", desc: "Optimistic UI renders votes and comments instantly. No waiting for spinning wheels." },
               { icon: <Shield />, title: "Image-To-Share", desc: "Instantly convert intelligence reports into beautiful graphics ready for WhatsApp or Insta." },
               { icon: <Droplets />, title: "AI Prioritization", desc: "Every leak gets a priority score automatically. Fixing the biggest floods before small drips." },
               { icon: <MapPin />, title: "Live Matrix", desc: "Interactive global maps to identify water-loss hotzones dynamically." }
             ].map((f, i) => (
               <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 hover:shadow-xl transition-all hover:-translate-y-1">
                 <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
                    {f.icon}
                 </div>
                 <h4 className="text-lg font-black text-slate-900 mb-2">{f.title}</h4>
                 <p className="text-sm font-medium text-slate-500 leading-relaxed">{f.desc}</p>
               </div>
             ))}
           </div>
        </section>
      </main>

      {/* ──────────────── FOOTER ──────────────── */}
      <footer className="w-full py-8 text-center border-t border-slate-200/60 bg-white">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          © {new Date().getFullYear()} AquaGuard. Saving Drops, Saving Cities.
        </p>
      </footer>
    </div>
  );
};
