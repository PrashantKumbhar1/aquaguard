import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, CheckCircle, Clock, TrendingUp, LogOut, 
  Activity, Shield, Award, Droplet, Flame, PieChart as PieChartIcon, MapPin,
  X, ExternalLink, User as UserIcon, Info
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../components/shared/Button';
import { StatCard } from '../../components/shared/StatCard';
import { Map } from '../../components/shared/Map';
import { useAuthStore } from '../../stores/authStore';
import { api, leakAPI } from '../../services/api';

// --- Mock Data for AI Graph ---
const aiFlowData = [
  { time: '00:00', confidence: 85, detections: 2 },
  { time: '04:00', confidence: 92, detections: 5 },
  { time: '08:00', confidence: 78, detections: 15 },
  { time: '12:00', confidence: 96, detections: 22 },
  { time: '16:00', confidence: 94, detections: 30 },
  { time: '20:00', confidence: 88, detections: 12 },
  { time: '24:00', confidence: 89, detections: 4 },
];

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

export const AuthorityDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  
  const [stats, setStats] = useState<any>(null);
  const [leaks, setLeaks] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  const [selectedLeak, setSelectedLeak] = useState<any>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = API_URL.replace('/api', '');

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

  const updateLeakStatus = async (id: string, status: string) => {
    try {
      setIsUpdating(true);
      await api.patch(`/leaks/${id}/status`, { status, remarks: `Actioned via Nexus Control at ${new Date().toLocaleTimeString()}` });
      await fetchCoreData();
    } catch (error) {
      console.error('Sovereign action failed:', error);
    } finally {
      setIsUpdating(false);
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
                AquaGuard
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
                height="450px"
              />
            </div>
          </div>

          {/* New Section: Analytics Breakdown */}
          <div className="space-y-6">
            {/* Category Intelligence Pie */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-base font-black text-slate-900 mb-1 flex items-center gap-2">
                <PieChartIcon size={18} className="text-indigo-500" /> Source Distribution
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">Anomaly Origin Analysis</p>
              
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Pipe Burst', value: leaks.filter((l: any) => l.category === 'PIPE_BURST').length },
                        { name: 'Tap Leak', value: leaks.filter((l: any) => l.category === 'TAP_LEAK').length },
                        { name: 'Underground', value: leaks.filter((l: any) => l.category === 'UNDERGROUND').length },
                        { name: 'Valve', value: leaks.filter((l: any) => l.category === 'VALVE_LEAK').length },
                        { name: 'Meter', value: leaks.filter((l: any) => l.category === 'METER_LEAK').length },
                        { name: 'Other', value: leaks.filter((l: any) => l.category === 'OTHER').length },
                      ].filter(d => d.value > 0)}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[0,1,2,3,4,5].map((index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* SLA Response Readiness */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
               <h2 className="text-base font-black text-slate-900 mb-1 flex items-center gap-2">
                 <Clock size={18} className="text-green-500" /> Response SLA
               </h2>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">Estimated Time to Resolution</p>
               
               <div className="space-y-3">
                 {leaks.slice(0, 3).map((leak: any) => (
                   <div key={leak.id} className="space-y-1">
                     <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                       <span className="text-slate-600 truncate max-w-[150px]">{leak.address}</span>
                       <span className="text-indigo-600">{leak.estimatedDuration || 24}h target</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }} 
                         animate={{ width: `${Math.min(100, (leak.priorityScore || 50))}%` }} 
                         className={`h-full ${leak.severity === 'CRITICAL' ? 'bg-red-500' : 'bg-indigo-500'}`}
                       />
                     </div>
                   </div>
                 ))}
               </div>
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

        {/* Report Explorer: High-Resolution Data Grid */}
        <div className="bg-white rounded-[40px] shadow-2xl border border-slate-200 overflow-hidden relative">
           <div className="p-8 border-b border-slate-100">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div>
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                   <Activity className="text-indigo-600" /> Intelligence Ledger
                 </h2>
                 <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">Full-Spectrum Leak Activity Explorer</p>
               </div>
               
               <div className="flex items-center gap-3">
                 <div className="bg-slate-50 border border-slate-200 rounded-2xl p-1 flex font-black text-[10px] uppercase tracking-widest shadow-inner">
                   <button className="px-5 py-2.5 bg-white rounded-xl shadow-md text-indigo-600 border border-indigo-100">Recent Reports</button>
                   <button className="px-5 py-2.5 text-slate-400 hover:text-slate-600 transition-all">Historical Archive</button>
                 </div>
                 <Button className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black text-xs uppercase tracking-widest px-6 py-3 shadow-xl shadow-indigo-500/30">
                   Export Prisma Data
                 </Button>
               </div>
             </div>
           </div>

           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Threat Priority</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Evidence</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Geospatial Origin</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Classification</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Risk Vector</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Neural Score</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Sovereign Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {leaks.map((leak: any, index: number) => {
                      const catStyle = getCategoryColor(leak.category);
                      return (
                        <motion.tr 
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          key={leak.id} 
                          className="hover:bg-indigo-50/30 transition-all group"
                        >
                          <td className="p-6">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border transition-transform group-hover:scale-110 ${index === 0 ? 'bg-red-500 text-white border-red-400 shadow-red-500/30 ring-4 ring-red-100' : 'bg-white text-slate-400 border-slate-200'}`}>
                                {index + 1}
                             </div>
                          </td>
                          <td className="p-6">
                            <div 
                              onClick={() => setSelectedLeak(leak)}
                              className="w-16 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all group/thumb relative"
                            >
                              {leak.photoUrl ? (
                                <img src={leak.photoUrl.startsWith('http') ? leak.photoUrl : `${BASE_URL}${leak.photoUrl}`} alt="Leak" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                  <Droplet size={18} />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity">
                                <ExternalLink size={14} className="text-white" />
                              </div>
                            </div>
                          </td>
                          <td className="p-6">
                             <div className="font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer" onClick={() => setSelectedLeak(leak)}>{leak.address}</div>
                             <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 flex items-center gap-1.5"><MapPin size={10} /> {leak.latitude.toFixed(4)}, {leak.longitude.toFixed(4)}</div>
                          </td>
                         <td className="p-6">
                            <div className={`px-4 py-2 rounded-xl border text-[10px] font-black tracking-[0.1em] uppercase flex items-center gap-2 shadow-sm w-max ${catStyle}`}>
                               <Shield size={14} />
                               {leak.category.replace('_', ' ')}
                            </div>
                         </td>
                         <td className="p-6">
                            <div className="flex flex-col gap-1.5">
                               <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border-l-4 w-max ${leak.severity === 'CRITICAL' ? 'text-red-600 bg-red-50 border-red-500' : 'text-orange-600 bg-orange-50 border-orange-500'}`}>
                                 {leak.severity}
                               </div>
                               <div className="text-[11px] font-mono font-bold text-blue-600 flex items-center gap-1"><Droplet size={12} /> {leak.waterLossRate || 0} L/HR</div>
                            </div>
                         </td>
                         <td className="p-6 text-center">
                            <div className="text-3xl font-black text-slate-800 font-mono tracking-tighter">{leak.priorityScore}</div>
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Confidence Flux</div>
                         </td>
                          <td className="p-6">
                            <div className="flex flex-col gap-2">
                              {leak.status === 'REPORTED' ? (
                                <Button 
                                  onClick={() => updateLeakStatus(leak.id, 'IN_PROGRESS')}
                                  className="w-full font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-500/20 bg-gradient-to-r from-indigo-600 to-indigo-800 border-none px-6 py-4 rounded-2xl hover:-translate-y-1 transition-all group-hover:shadow-indigo-500/40"
                                >
                                  Neutralize Threat
                                </Button>
                              ) : leak.status === 'IN_PROGRESS' ? (
                                <Button 
                                  onClick={() => updateLeakStatus(leak.id, 'RESOLVED')}
                                  className="w-full font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-500/20 bg-gradient-to-r from-green-600 to-emerald-800 border-none px-6 py-4 rounded-2xl hover:-translate-y-1 transition-all"
                                >
                                  System Resolved
                                </Button>
                              ) : (
                                <div className="text-center py-4 bg-slate-50 rounded-2xl border border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400 italic">
                                  Mitigated
                                </div>
                              )}
                            </div>
                          </td>
                       </motion.tr>
                     );
                   })}
                 </AnimatePresence>
               </tbody>
             </table>
             {leaks.length === 0 && (
               <div className="text-center py-24">
                 <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-slate-200">
                   <Activity size={32} className="text-slate-300" />
                 </div>
                 <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-xs">No anomalies detected in quadrant.</p>
               </div>
             )}
           </div>
         </div>
      </div>

      {/* Detailed Leak Intelligence Modal */}
      <AnimatePresence>
        {selectedLeak && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/80 backdrop-blur-sm"
            onClick={() => setSelectedLeak(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedLeak(null)}
                className="absolute top-6 right-6 z-10 p-2 bg-white/10 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-full transition-all backdrop-blur-md"
              >
                <X size={24} />
              </button>

              {/* Media Section */}
              <div className="w-full md:w-1/2 bg-slate-100 relative group/media">
                {selectedLeak.photoUrl ? (
                  <img 
                    src={selectedLeak.photoUrl.startsWith('http') ? selectedLeak.photoUrl : `${BASE_URL}${selectedLeak.photoUrl}`} 
                    alt="Leak Evidence" 
                    className="w-full h-full object-cover min-h-[300px] md:min-h-[500px]"
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center text-slate-300 gap-4">
                    <Droplet size={80} className="animate-pulse" />
                    <p className="font-black uppercase tracking-widest text-xs">No Visual Evidence Provided</p>
                  </div>
                )}
                <div className="absolute bottom-6 left-6 flex flex-wrap gap-2">
                   <div className="px-4 py-2 bg-black/60 backdrop-blur-md text-white rounded-xl text-xs font-black uppercase tracking-widest border border-white/10">
                     Confidence: {selectedLeak.aiClassification?.confidence?.toFixed(1) || 92}%
                   </div>
                </div>
              </div>

              {/* Data Section */}
              <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col h-full max-h-[90vh] overflow-y-auto">
                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <MapPin size={18} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Geospatial Origin</span>
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                    {selectedLeak.address}
                  </h2>
                  <p className="text-sm font-bold text-slate-400 italic">
                    Coordinates: {selectedLeak.latitude.toFixed(6)}, {selectedLeak.longitude.toFixed(6)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Status</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${selectedLeak.status === 'REPORTED' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                      <span className="text-sm font-black text-slate-700">{selectedLeak.status}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Severity</p>
                    <span className={`text-sm font-black ${selectedLeak.severity === 'CRITICAL' ? 'text-red-600' : 'text-orange-600'}`}>{selectedLeak.severity}</span>
                  </div>
                </div>

                <div className="space-y-6 mb-10 text-slate-600">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-2 flex items-center gap-2">
                      <Info size={14} className="text-indigo-500" /> Intelligence Notes
                    </h3>
                    <p className="text-sm leading-relaxed font-medium bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      {selectedLeak.description || "No descriptive intelligence provided by the reporter. Relying on visual and geospatial analysis."}
                    </p>
                  </div>

                  {selectedLeak.landmark && (
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-2">Ref. Landmark</h3>
                      <p className="text-sm font-bold text-indigo-600">{selectedLeak.landmark}</p>
                    </div>
                  )}

                  <div className="pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <UserIcon size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reporter</p>
                        <p className="text-sm font-bold text-slate-900">{selectedLeak.reporter?.name || "Anonymous Guardian"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-6 flex gap-3">
                  <Button 
                    variant="secondary" 
                    className="flex-1 py-4 font-black uppercase tracking-widest text-xs rounded-2xl"
                    onClick={() => setSelectedLeak(null)}
                  >
                    Back to Grid
                  </Button>
                  {selectedLeak.status === 'REPORTED' && (
                    <Button 
                      onClick={() => {
                        updateLeakStatus(selectedLeak.id, 'IN_PROGRESS');
                        setSelectedLeak(null);
                      }}
                      className="flex-[2] py-4 bg-indigo-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-indigo-500/20"
                    >
                      Process & Dispatch
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
