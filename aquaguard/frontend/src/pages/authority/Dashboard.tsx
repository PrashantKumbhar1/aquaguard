import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, CheckCircle, Clock, TrendingUp, LogOut, 
  Activity, Shield, Award, Droplet, Flame 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../components/shared/Button';
import { StatCard } from '../../components/shared/StatCard';
import { Map } from '../../components/shared/Map';
import { useAuthStore } from '../../stores/authStore';
import { api, leakAPI } from '../../services/api';

// --- Mock Data for AI Graph (as if generated from historical analysis) ---
const aiFlowData = [
  { time: '00:00', confidence: 85, detections: 2 },
  { time: '04:00', confidence: 92, detections: 5 },
  { time: '08:00', confidence: 78, detections: 15 },
  { time: '12:00', confidence: 96, detections: 22 },
  { time: '16:00', confidence: 94, detections: 30 },
  { time: '20:00', confidence: 88, detections: 12 },
  { time: '24:00', confidence: 89, detections: 4 },
];

export const AuthorityDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  
  const [stats, setStats] = useState<any>(null);
  const [leaks, setLeaks] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Real-Time Polling Engine
  useEffect(() => {
    fetchCoreData();
    fetchLeaderboard();

    // Poll every 15 seconds to simulate real-time live map & queue upgrading
    const pollInterval = setInterval(() => {
      setIsUpdating(true);
      fetchCoreData().finally(() => {
        setTimeout(() => setIsUpdating(false), 800); // Visual delay for pulse effect
      });
    }, 15000);

    return () => clearInterval(pollInterval);
  }, []);

  const fetchCoreData = async () => {
    try {
      const [statsRes, leaksRes, clusterRes] = await Promise.all([
        api.get('/analytics/overview'),
        leakAPI.getLeaks({ status: 'REPORTED' }),
        api.get('/analytics/clusters')
      ]);

      setStats(statsRes.data);
      // Sort leaks STRICTLY by Prisma priorityScore (High -> Low)
      const sortedLeaks = (leaksRes.data.leaks || []).sort((a: any, b: any) => (b.priorityScore || 0) - (a.priorityScore || 0));
      setLeaks(sortedLeaks);
      setClusters(clusterRes.data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch intelligence data:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get('/analytics/leaderboard?limit=5');
      setLeaderboard(res.data.leaderboard || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBadgeForScore = (points: number) => {
    if (points >= 500) return { icon: <Flame size={14} className="text-orange-500" />, label: "Titan Guard", color: "bg-orange-100 text-orange-700" };
    if (points >= 200) return { icon: <Shield size={14} className="text-purple-500" />, label: "Sentinel", color: "bg-purple-100 text-purple-700" };
    return { icon: <Droplet size={14} className="text-blue-500" />, label: "Water Saver", color: "bg-blue-100 text-blue-700" };
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'PIPE_BURST': return 'bg-red-100 text-red-700 border-red-200';
      case 'TAP_LEAK': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case 'UNDERGROUND': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-indigo-400 font-bold tracking-widest uppercase text-xs">Initializing Cyber-Grid...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans">
      {/* High-End Dark Header */}
      <div className="bg-[#0b1121] text-white pb-12 pt-8 px-6 shadow-2xl relative overflow-hidden">
        {/* Animated Cyber Background Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-600/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Shield size={22} className="text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                Nexus Control
              </h1>
            </div>
            <p className="text-slate-400 font-medium ml-1 flex items-center gap-2">
              Real-time Geospatial Risk & Priority Triage Platform
              <span className={`w-2 h-2 rounded-full ${isUpdating ? 'bg-green-400 animate-ping' : 'bg-green-500'}`}></span>
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Network Status</p>
              <p className="text-sm font-bold text-green-400">ONLINE • {lastUpdated.toLocaleTimeString()}</p>
            </div>
            <Button onClick={handleLogout} className="bg-white/5 hover:bg-white/10 text-white border-none backdrop-blur-md rounded-xl font-bold">
              <LogOut size={16} /> Disconnect
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20 space-y-6">
        {/* Core Administrative Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Critical Anomalies" value={stats.activeLeaks} subtitle="Require immediate dispatch" icon={AlertTriangle} color="red" />
          <StatCard title="Resolution Index" value={`${stats.resolutionRate}%`} subtitle={`${stats.resolvedLeaks} threats neutralized`} icon={CheckCircle} color="green" />
          <StatCard title="Economic Salvage" value={`₹${(stats.waterSavedCost / 100000).toFixed(1)}L`} subtitle={`${(stats.waterSavedLiters / 1000000).toFixed(2)}M L captured`} icon={TrendingUp} color="blue" />
          <StatCard title="High-Risk Clusters" value={clusters?.activeClusters || 0} subtitle="Hotzones mapped" icon={Clock} color="purple" />
        </div>

        {/* AI Classification Intelligence Matrix */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { cat: 'PIPE_BURST', icon: <Flame />, label: 'Burst Pipes' },
            { cat: 'TAP_LEAK', icon: <Droplet />, label: 'Public Taps' },
            { cat: 'UNDERGROUND', icon: <Activity />, label: 'Seepage' },
            { cat: 'VALVE_LEAK', icon: <Shield />, label: 'Valves' },
            { cat: 'METER_LEAK', icon: <Activity />, label: 'Meters' },
            { cat: 'OTHER', icon: <Droplet />, label: 'Unclassified' }
          ].map((item) => {
            const count = leaks.filter((l: any) => l.category === item.cat).length;
            return (
              <div key={item.cat} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center group hover:border-indigo-200 transition-all">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors mb-2">
                  {item.icon}
                </div>
                <div className="text-xl font-black text-slate-900 leading-none">{count}</div>
                <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">{item.label}</div>
              </div>
            );
          })}
        </div>

        {/* Dashboard Middle Section: Map & AI Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Global Geospatial View (Takes up 2 columns) */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Activity className="text-indigo-600" /> Tactical Theatre Map
                </h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Live Geospatial Rendering</p>
              </div>
              <AnimatePresence>
                {isUpdating && (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    className="flex items-center text-xs font-bold gap-1.5 text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100"
                  >
                    <Activity size={14} className="animate-spin" /> Synchronizing...
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            
            <div className="rounded-2xl overflow-hidden ring-4 ring-slate-50/50">
              <Map
                center={[19.0760, 72.8777]}
                zoom={11}
                className="w-full"
                markers={leaks.map((leak: any) => ({
                  id: leak.id,
                  position: [leak.latitude, leak.longitude],
                  severity: leak.severity,
                  address: leak.address,
                  status: leak.status,
                }))}
                height="400px"
              />
            </div>
          </div>

          {/* Right Column: AI Graph & Leaderboard */}
          <div className="space-y-6">
            
            {/* AI Confidence Graph */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-base font-black text-slate-900 mb-1 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-500"/> AI Threat Confidence Flow
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">24x7 Predictive Monitoring</p>
              
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={aiFlowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', fontWeight: 'bold', fontSize: '12px' }}
                    />
                    <Area type="monotone" dataKey="confidence" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorConf)" animationDuration={1500} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Citizen Leaderboard with Badges */}
            <div className="bg-[#0b1121] rounded-3xl shadow-xl p-6 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
              
              <h2 className="text-base font-black mb-1 flex items-center gap-2 relative z-10">
                <Award size={18} className="text-amber-400"/> Top Civic Assets
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-5 relative z-10">Highest Trust Contributors</p>
              
              <div className="space-y-3 relative z-10">
                {leaderboard.length === 0 ? (
                   <p className="text-sm text-slate-400 italic">No rankings available yet.</p>
                ) : (
                  leaderboard.map((user: any, idx: number) => {
                    const badge = getBadgeForScore(user.points);
                    return (
                      <div key={user.id} className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl p-3 hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${idx === 0 ? 'bg-amber-400 text-amber-900 shadow-[0_0_15px_rgba(251,191,36,0.4)]' : idx === 1 ? 'bg-slate-300 text-slate-800' : idx === 2 ? 'bg-orange-300 text-orange-900' : 'bg-white/10 text-slate-300'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <p className="text-sm font-bold truncate max-w-[100px]">{user.name}</p>
                            <p className="text-xs text-slate-400 font-medium">{user.points} pts</p>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${badge.color}`}>
                          {badge.icon} {badge.label}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Priority Triage Queue based on Prisma Classifications */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 overflow-hidden relative">
           <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
             <div>
               <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                 <AlertTriangle className="text-red-500" /> Automated Prioritization Matrix
               </h2>
               <p className="text-sm text-slate-500 font-medium mt-1">Leaks automatically classified and sorted by risk vectors (severity x flow rate).</p>
             </div>
             <div className="bg-slate-100 rounded-xl p-1 flex font-bold text-xs">
               <button className="px-4 py-2 bg-white rounded-lg shadow-sm text-slate-800">Critical Pipeline</button>
               <button className="px-4 py-2 text-slate-500 hover:text-slate-700">All Nodes</button>
             </div>
           </div>

           <div className="space-y-4">
             <AnimatePresence>
               {leaks.slice(0, 5).map((leak: any, index: number) => {
                 const catStyle = getCategoryColor(leak.category);
                 
                 return (
                   <motion.div 
                     layout
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     key={leak.id} 
                     className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 border border-slate-100 rounded-2xl hover:shadow-lg hover:border-indigo-100 transition-all bg-white group"
                   >
                      {/* Priority Rank */}
                      <div className="md:col-span-1 flex justify-center">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border ${index === 0 ? 'bg-red-50 text-red-600 border-red-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                           {index + 1}
                        </div>
                      </div>

                      {/* Location & Meta */}
                      <div className="md:col-span-5">
                        <div className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors truncate">{leak.address}</div>
                        <div className="text-xs text-slate-500 font-medium mt-1 flex flex-wrap items-center gap-2">
                           <span className={`font-black uppercase tracking-wider ${leak.severity === 'CRITICAL' ? 'text-red-500 animate-pulse' : leak.severity === 'SEVERE' ? 'text-orange-500' : 'text-amber-500'}`}>
                             {leak.severity}
                           </span>
                           <span className="text-slate-300">•</span>
                           <span className="flex items-center gap-1 font-mono text-blue-500"><Droplet size={10} /> {leak.waterLossRate || 0} L/hr flow</span>
                        </div>
                      </div>

                      {/* Prisma Classification Tag */}
                      <div className="md:col-span-3 flex justify-start">
                        <div className={`px-3 py-1.5 rounded-lg border text-xs font-black tracking-wider uppercase flex items-center gap-1.5 shadow-sm ${catStyle}`}>
                           <Shield size={14} />
                           {leak.category.replace('_', ' ')}
                        </div>
                      </div>

                      {/* Score & Action */}
                      <div className="md:col-span-3 flex items-center justify-end gap-4">
                         <div className="text-right hidden sm:block">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Algorithmic Score</p>
                            <p className="text-xl font-black text-slate-800 font-mono">{leak.priorityScore}</p>
                         </div>
                         <Button className="font-extrabold shadow-lg shadow-indigo-500/30 bg-gradient-to-r from-indigo-600 to-blue-600 border-none px-6 rounded-xl hover:-translate-y-0.5 transition-transform">
                           Dispatch
                         </Button>
                      </div>
                   </motion.div>
                 );
               })}
             </AnimatePresence>
             
             {leaks.length === 0 && (
               <div className="text-center py-12 text-slate-400 font-bold">No active threats detected in grid.</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};
