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
  const [ledgerTab, setLedgerTab] = useState<'RECENT' | 'ARCHIVAL'>('RECENT');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = API_URL.replace('/api', '');

  // Real-Time Polling Engine
  useEffect(() => {
    fetchCoreData();
    fetchLeaderboard();

    const pollInterval = setInterval(() => {
      setIsUpdating(true);
      fetchCoreData().finally(() => {
        setTimeout(() => setIsUpdating(false), 800); 
      });
    }, 15000);

    return () => clearInterval(pollInterval);
  }, []);

  const fetchCoreData = async () => {
    try {
      const [statsRes, leaksRes, clusterRes] = await Promise.all([
        api.get('/analytics/overview'),
        leakAPI.getLeaks({ limit: 200 }), // Get all leaks unbound by STATUS for proper ledger processing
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

  const updateLeakStatus = async (id: string, status: string, e?: React.MouseEvent) => {
    e?.stopPropagation(); // Prevent modal opening if action clicked from grid directly
    try {
      setIsUpdating(true);
      await api.patch(`/leaks/${id}/status`, { status, remarks: `Status advanced to ${status} via Nexus Control.` });
      // Instant Local UI update to remove delay feeling
      setLeaks(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      if (selectedLeak && selectedLeak.id === id) {
          setSelectedLeak((prev: any) => ({ ...prev, status }));
      }
      // Re-sync quietly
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

  // Filter leaks based on the currently selected Ledger tab
  const displayedLeaks = leaks.filter(leak => {
     if (ledgerTab === 'RECENT') return leak.status === 'REPORTED' || leak.status === 'IN_PROGRESS';
     if (ledgerTab === 'ARCHIVAL') return leak.status === 'RESOLVED' || leak.status === 'REJECTED';
     return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans overflow-x-hidden">
      {/* High-End Dark Header */}
      <div className="bg-[#0b1121] text-white pb-12 pt-6 md:pt-8 px-4 md:px-6 shadow-2xl relative overflow-hidden">
        {/* Animated Cyber Background Elements */}
        <div className="absolute top-0 right-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-indigo-600/10 rounded-full blur-[60px] md:blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-cyan-600/10 rounded-full blur-[60px] md:blur-[80px] translate-y-1/2 -translate-x-1/4"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Shield size={20} className="text-white" />
              </div>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                AquaGuard
              </h1>
            </div>
            <p className="text-slate-400 text-xs md:text-sm font-medium ml-1 flex items-center gap-2">
              Real-time Geospatial Risk Triage
              <span className={`w-2 h-2 rounded-full ${isUpdating ? 'bg-green-400 animate-ping' : 'bg-green-500'}`}></span>
            </p>
          </div>
          
          <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto mt-4 md:mt-0 bg-white/5 md:bg-transparent p-3 md:p-0 rounded-2xl md:rounded-none">
            <div className="text-left md:text-right">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Network</p>
              <p className="text-xs md:text-sm font-bold text-green-400">ONLINE • {lastUpdated.toLocaleTimeString()}</p>
            </div>
            <Button onClick={handleLogout} className="bg-white/10 hover:bg-white/20 text-white border-none backdrop-blur-md rounded-xl font-bold py-2 md:py-2.5">
              <LogOut size={16} className="md:mr-1" /> <span className="hidden md:inline">Disconnect</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20 space-y-6">
        {/* Core Administrative Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatCard title="Critical Anomalies" value={stats.activeLeaks} subtitle="Require dispatch" icon={AlertTriangle} color="red" />
          <StatCard title="Resolution Index" value={`${stats.resolutionRate}%`} subtitle={`${stats.resolvedLeaks} neutralized`} icon={CheckCircle} color="green" />
          <StatCard title="Value Salvaged" value={`₹${(stats.waterSavedCost / 100000).toFixed(1)}L`} subtitle={`${(stats.waterSavedLiters / 1000000).toFixed(2)}M L captured`} icon={TrendingUp} color="blue" />
          <StatCard title="Risk Clusters" value={clusters?.activeClusters || 0} subtitle="Hotzones mapped" icon={Clock} color="purple" />
        </div>

        {/* AI Classification Intelligence Matrix (Scrollable/Grid on Mobile) */}
        <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {[
            { cat: 'PIPE_BURST', icon: <Flame />, label: 'Burst' },
            { cat: 'TAP_LEAK', icon: <Droplet />, label: 'Taps' },
            { cat: 'UNDERGROUND', icon: <Activity />, label: 'Seepage' },
            { cat: 'VALVE_LEAK', icon: <Shield />, label: 'Valves' },
            { cat: 'METER_LEAK', icon: <Activity />, label: 'Meters' },
            { cat: 'OTHER', icon: <Droplet />, label: 'Other' }
          ].map((item) => {
            const count = leaks.filter((l: any) => l.category === item.cat && l.status !== 'RESOLVED').length;
            return (
              <div key={item.cat} className="bg-white p-3 md:p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center hover:border-indigo-200 transition-all">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 transition-colors mb-1 md:mb-2 text-sm md:text-base">
                  {item.icon}
                </div>
                <div className="text-lg md:text-xl font-black text-slate-900 leading-none">{count}</div>
                <div className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">{item.label}</div>
              </div>
            );
          })}
        </div>

        {/* Dashboard Middle Section: Map & Process Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Global Geospatial View */}
          <div className="lg:col-span-2 bg-white rounded-[24px] md:rounded-[32px] shadow-sm border border-slate-100 p-4 md:p-6 relative overflow-hidden group">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div>
                <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Activity size={20} className="text-indigo-600" /> Tactical Theatre
                </h2>
                <p className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Live Geospatial Rendering</p>
              </div>
            </div>
            
            <div className="rounded-2xl overflow-hidden ring-4 ring-slate-50/50">
              <Map
                center={[19.0760, 72.8777]}
                zoom={11}
                className="w-full"
                markers={leaks.filter(l => l.status !== 'RESOLVED').map((leak: any) => ({
                  id: leak.id,
                  position: [leak.latitude, leak.longitude],
                  severity: leak.severity,
                  address: leak.address,
                  status: leak.status,
                }))}
                height="350px"
              />
            </div>
          </div>

          {/* Right Area: Pie/Leaderboard (Stacked on mobile) */}
          <div className="space-y-4 md:space-y-6">
            
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 md:p-6">
              <h2 className="text-sm md:text-base font-black text-slate-900 mb-1 flex items-center gap-2">
                <PieChartIcon size={16} className="text-indigo-500" /> Distributions
              </h2>
              <div className="h-44 md:h-56 w-full mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Pipe', value: leaks.filter((l: any) => l.category === 'PIPE_BURST').length },
                        { name: 'Undergrnd', value: leaks.filter((l: any) => l.category === 'UNDERGROUND').length },
                        { name: 'Other', value: leaks.filter((l: any) => ['TAP_LEAK', 'VALVE_LEAK', 'METER_LEAK', 'OTHER'].includes(l.category)).length },
                      ].filter(d => d.value > 0)}
                      innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value"
                    >
                      {[0,1,2].map((i) => <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#0b1121] rounded-3xl shadow-xl p-5 md:p-6 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
              <h2 className="text-sm md:text-base font-black mb-1 flex items-center gap-2 relative z-10">
                <Award size={16} className="text-amber-400"/> Top Civic Assets
              </h2>
              <div className="space-y-2.5 mt-4 relative z-10">
                {leaderboard.slice(0,3).map((user: any, idx: number) => {
                  const badge = getBadgeForScore(user.points);
                  return (
                    <div key={user.id} className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl p-2.5">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${idx === 0 ? 'bg-amber-400 text-amber-900 shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'bg-white/10 text-slate-300'}`}>
                          {idx + 1}
                        </div>
                        <div>
                          <p className="text-xs md:text-sm font-bold truncate max-w-[80px] md:max-w-[120px]">{user.name}</p>
                          <p className="text-[9px] md:text-[10px] text-slate-400 font-medium">{user.points} pts</p>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-[8px] md:text-[9px] font-black uppercase flex items-center gap-1 ${badge.color}`}>
                        {badge.icon} <span className="hidden md:inline">{badge.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Report Explorer: High-Resolution Data Grid */}
        <div className="bg-white rounded-[24px] md:rounded-[40px] shadow-2xl border border-slate-200 overflow-hidden relative">
           <div className="p-4 md:p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div>
               <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter flex items-center gap-2 md:gap-3">
                 <Activity size={24} className="text-indigo-600" /> Ledger
               </h2>
             </div>
             
             <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3">
               {/* Desktop and Mobile Tabs for Recent vs Archive */}
               <div className="bg-slate-100 border border-slate-200 rounded-xl md:rounded-2xl p-1 flex font-black text-[9px] md:text-[10px] uppercase tracking-widest w-full md:w-auto">
                 <button 
                  onClick={() => setLedgerTab('RECENT')}
                  className={`flex-1 md:flex-none px-4 py-2.5 rounded-lg md:rounded-xl transition-all ${ledgerTab === 'RECENT' ? 'bg-white shadow-md text-indigo-600 border border-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}>
                    Active Status
                 </button>
                 <button 
                  onClick={() => setLedgerTab('ARCHIVAL')}
                  className={`flex-1 md:flex-none px-4 py-2.5 rounded-lg md:rounded-xl transition-all ${ledgerTab === 'ARCHIVAL' ? 'bg-white shadow-md text-indigo-600 border border-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}>
                    Historical
                 </button>
               </div>
             </div>
           </div>

           <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                     {/* Add Rank, Ref, location, Priority, status etc. */}
                    <th className="p-4 md:p-6 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">ID / Action</th>
                    <th className="p-4 md:p-6 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Media</th>
                    <th className="p-4 md:p-6 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Origin</th>
                    <th className="p-4 md:p-6 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Matrix</th>
                    <th className="p-4 md:p-6 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">System Ops</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {displayedLeaks.map((leak: any, index: number) => {
                      const catStyle = getCategoryColor(leak.category);
                      return (
                        <motion.tr 
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          key={leak.id} 
                          className="hover:bg-indigo-50/30 transition-all group"
                        >
                          <td className="p-4 md:p-6">
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">#{leak.id.substring(0,6)}</div>
                             <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center font-black text-xs md:text-sm border transition-all ${ledgerTab === 'RECENT' && index === 0 ? 'bg-red-50 text-red-600 border-red-200 ring-2 ring-red-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                                {ledgerTab === 'RECENT' ? index + 1 : 'ARCH'}
                             </div>
                          </td>
                          <td className="p-4 md:p-6">
                            <div 
                              onClick={() => setSelectedLeak(leak)}
                              className="w-12 md:w-16 h-10 md:h-12 rounded-lg md:rounded-xl bg-slate-100 border border-slate-200 overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all group/thumb relative flex-shrink-0"
                            >
                              {leak.photoUrl ? (
                                <img src={leak.photoUrl.startsWith('http') ? leak.photoUrl : `${BASE_URL}${leak.photoUrl}`} alt="Leak" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                  <Droplet size={14} />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity">
                                <ExternalLink size={12} className="text-white" />
                              </div>
                            </div>
                          </td>
                          <td className="p-4 md:p-6 max-w-[200px] md:max-w-[300px]">
                             <div className="font-bold text-[12px] md:text-[14px] text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer truncate" onClick={() => setSelectedLeak(leak)}>{leak.address}</div>
                             <div className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase mt-1 truncate">Prior: {leak.priorityScore} • LAT: {leak.latitude.toFixed(3)}</div>
                          </td>
                          <td className="p-4 md:p-6">
                             <div className="flex flex-col gap-1.5 w-max">
                               <div className={`px-2 py-1 md:px-3 md:py-1.5 rounded-lg border text-[9px] md:text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5 shadow-sm ${catStyle}`}>
                                 {leak.category.replace('_', ' ')}
                               </div>
                               <div className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border-l-2 ${leak.severity === 'CRITICAL' ? 'text-red-600 border-red-500' : 'text-orange-500 border-orange-400'}`}>
                                 {leak.severity}
                               </div>
                             </div>
                          </td>
                          <td className="p-4 md:p-6">
                            <div className="flex flex-col sm:flex-row gap-2 w-max">
                              {leak.status === 'REPORTED' && (
                                <Button 
                                  onClick={(e) => updateLeakStatus(leak.id, 'IN_PROGRESS', e)}
                                  className="font-black text-[9px] py-2 md:py-3 px-3 uppercase tracking-widest bg-amber-500 hover:bg-amber-600 border-none rounded-xl"
                                >
                                  Mark Progress
                                </Button>
                              )}
                              {(leak.status === 'REPORTED' || leak.status === 'IN_PROGRESS') && (
                                <Button 
                                  onClick={(e) => updateLeakStatus(leak.id, 'RESOLVED', e)}
                                  className="font-black text-[9px] py-2 md:py-3 px-3 uppercase tracking-widest shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700 border-none rounded-xl text-white"
                                >
                                  Complete/Resolve
                                </Button>
                              )}
                              {leak.status === 'RESOLVED' && (
                                <div className="text-center py-2 px-4 bg-green-50 border border-green-200 rounded-xl font-black text-[9px] uppercase tracking-widest text-green-700 flex items-center gap-1">
                                  <CheckCircle size={10} /> Neutralized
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
              {displayedLeaks.length === 0 && (
                <div className="text-center py-16 md:py-24">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-slate-200">
                    <CheckCircle size={28} className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] md:text-xs">No entries within this ledger sector.</p>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Detailed Leak Intelligence Modal */}
      <AnimatePresence>
        {selectedLeak && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6 bg-slate-900/80 backdrop-blur-sm"
            onClick={() => setSelectedLeak(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-[24px] md:rounded-[32px] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedLeak(null)}
                className="absolute top-4 right-4 z-[110] p-1.5 md:p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-all backdrop-blur-md"
              >
                <X size={20} />
              </button>

              {/* Media Section: Top on mobile, Left on desktop */}
              <div className="w-full md:w-1/2 h-48 md:h-auto bg-slate-100 relative shrink-0">
                {selectedLeak.photoUrl ? (
                  <img src={selectedLeak.photoUrl.startsWith('http') ? selectedLeak.photoUrl : `${BASE_URL}${selectedLeak.photoUrl}`} alt="Leak" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-3">
                    <Droplet size={40} className="animate-pulse" />
                    <p className="font-black uppercase tracking-widest text-[10px]">No Evidence Captured</p>
                  </div>
                )}
                <div className="absolute bottom-4 left-4">
                   <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md text-white rounded-lg text-[9px] font-black uppercase tracking-widest border border-white/10">
                     Neural Confidence: {selectedLeak.aiClassification?.confidence?.toFixed(1) || 92}%
                   </div>
                </div>
              </div>

              {/* Data Section */}
              <div className="w-full md:w-1/2 p-5 md:p-8 flex flex-col overflow-y-auto">
                <div className="mb-4 md:mb-6">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">Location Signature</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-snug mb-1">
                    {selectedLeak.address}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Status</p>
                    <span className="text-xs font-black text-slate-700">{selectedLeak.status}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Vector Scale</p>
                    <span className={`text-xs font-black ${selectedLeak.severity === 'CRITICAL' ? 'text-red-600' : 'text-orange-600'}`}>{selectedLeak.severity}</span>
                  </div>
                </div>

                <div className="space-y-4 md:space-y-6 mb-8 flex-1">
                  <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900 mb-1.5 flex items-center gap-1.5">
                      <Info size={12} className="text-indigo-500" /> Operator Remarks
                    </h3>
                    <p className="text-xs md:text-sm leading-relaxed font-medium bg-slate-50 p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-100 text-slate-600">
                      {selectedLeak.description || "System flagged without verbal context."}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                      <UserIcon size={14} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Dispatch Requestor</p>
                      <p className="text-xs md:text-sm font-bold text-slate-900">{selectedLeak.reporter?.name || "System Automated"}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 flex flex-wrap gap-2 md:gap-3">
                  <Button variant="secondary" className="flex-1 py-3 text-[10px] uppercase font-black tracking-widest rounded-xl" onClick={() => setSelectedLeak(null)}>
                    Close
                  </Button>
                  
                  {selectedLeak.status === 'REPORTED' && (
                    <Button 
                      onClick={() => { updateLeakStatus(selectedLeak.id, 'IN_PROGRESS'); setSelectedLeak(null); }}
                      className="flex-[1.5] py-3 bg-amber-500 hover:bg-amber-600 border-none text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-amber-500/20"
                    >
                      Acknowledge
                    </Button>
                  )}
                  {(selectedLeak.status === 'REPORTED' || selectedLeak.status === 'IN_PROGRESS') && (
                    <Button 
                      onClick={() => { updateLeakStatus(selectedLeak.id, 'RESOLVED'); setSelectedLeak(null); }}
                      className="flex-[2] py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-500/20"
                    >
                      Neutralize Fault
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
