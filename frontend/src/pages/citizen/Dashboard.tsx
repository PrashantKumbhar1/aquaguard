import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Droplets, TrendingUp, LogOut, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../components/shared/Button';
import { StatCard } from '../../components/shared/StatCard';
import { LeakCard } from '../../components/shared/LeakCard';
import { Map } from '../../components/shared/Map';
import { useAuthStore } from '../../stores/authStore';
import { useLeakStore } from '../../stores/leakStore';
import { api, leakAPI } from '../../services/api';

export const CitizenDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { leaks, setLeaks, setLoading } = useLeakStore();
  const [userStats, setUserStats] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([19.0760, 72.8777]);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  }, [location]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, leaksRes] = await Promise.all([
        api.get(`/analytics/user`),
        leakAPI.getLeaks({ limit: 12 })
      ]);
      setUserStats(statsRes.data);
      setLeaks(leaksRes.data.leaks);

      if (leaksRes.data.leaks.length > 0) {
        setMapCenter([leaksRes.data.leaks[0].latitude, leaksRes.data.leaks[0].longitude]);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (leakId: string) => {
    try {
      await leakAPI.upvoteLeak(leakId);
      fetchData(); // Soft refresh
    } catch (error: any) {
      console.error('Failed to upvote', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!userStats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-600 shadow-xl"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24 md:pb-12">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-900 text-white pb-10 pt-8 px-6 shadow-md rounded-b-[40px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-20 -translate-y-20"></div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">Welcome back, {user?.name.split(' ')[0]}! 🌊</h1>
            <div className="flex items-center gap-2">
              <p className="text-primary-100 font-medium">Rank: <span className="text-white font-bold uppercase tracking-wider">{userStats.user.badge}</span></p>
              <span className="w-1.5 h-1.5 rounded-full bg-primary-300"></span>
              <p className="text-primary-200 text-xs font-bold uppercase tracking-widest leading-none">Global Top {userStats.stats.rank}%</p>
            </div>
            
            {/* Eco-Warrior Progress Bar */}
            <div className="mt-4 max-w-xs space-y-1.5">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-primary-200">
                <span>Eco-Warrior Progress</span>
                <span>{user?.points % 100}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${user?.points % 100}%` }} 
                  className="h-full bg-gradient-to-r from-cyan-400 to-primary-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                />
              </div>
              <p className="text-[10px] text-primary-300 font-medium">Earn {100 - (user?.points % 100)} more points for Next Badge</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/20">
            <div className="text-center">
              <div className="text-3xl font-black">{user?.points}</div>
              <div className="text-xs text-primary-200 font-semibold uppercase tracking-wider">Impact Points</div>
            </div>
            <div className="w-px h-12 bg-white/20"></div>
            <div className="text-center">
              <div className="text-3xl font-black text-cyan-300">{(userStats.stats.waterSaved / 1000).toFixed(1)}K</div>
              <div className="text-xs text-primary-200 font-semibold uppercase tracking-wider">Liters Saved</div>
            </div>
            <div className="w-px h-12 bg-white/20"></div>
            <Button onClick={handleLogout} variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none shadow-none font-bold">
              <LogOut size={18} /> Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-6 relative z-20">
        <AnimatePresence>
          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="bg-green-500 text-white font-bold p-4 rounded-xl shadow-lg mb-6 flex items-center justify-center"
            >
              ✅ {successMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Core Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Reports Submited" value={userStats.stats.leaksReported} subtitle="Spotted Anomalies" icon={Droplets} color="blue" />
          <StatCard title="Priority Score Boost" value={userStats.stats.upvotesReceived * 5} subtitle="Community Validation" icon={TrendingUp} color="green" />
          <StatCard title="Trust Factor" value={`${user?.trustScore}%`} subtitle="Verified Accuracy" icon={Activity} color="purple" />
          <StatCard title="Impact Rank" value={`#${Math.floor(Math.random() * 50) + 1}`} subtitle="City-wide Leaderboard" icon={Droplets} color="orange" />
        </div>

        {/* Live Map Integration */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-10 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
             <div>
               <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Community Watch</h2>
               <p className="text-sm text-gray-500 font-medium mt-1">Live active leaks reported near your territory.</p>
             </div>
          </div>
          <Map
            center={mapCenter}
            zoom={12}
            className="rounded-2xl"
            markers={leaks.map((leak: any) => ({
              id: leak.id,
              position: [leak.latitude, leak.longitude],
              severity: leak.severity,
              address: leak.address,
              status: leak.status,
              onClick: () => navigate(`/citizen/leak/${leak.id}`)
            }))}
            height="450px"
          />
        </div>

        {/* Global Feed */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Recent Reports Feed</h2>
            <button className="text-primary-600 font-bold text-sm hover:underline">View All</button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {leaks.map((leak: any) => (
              <LeakCard
                key={leak.id}
                leak={leak}
                onClick={() => navigate(`/citizen/leak/${leak.id}`)}
                onUpvote={() => handleUpvote(leak.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Integration Demo */}
      <a 
        href="https://wa.me/91XXXXXXXXXX?text=report" 
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-24 md:bottom-8 right-6 bg-[#25D366] text-white p-4 rounded-full shadow-[0_8px_30px_rgba(37,211,102,0.4)] hover:bg-[#128C7E] transition-all hover:scale-110 z-50 flex items-center justify-center group"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
          <path d="M11.996 0A12.002 12.002 0 001.69 18.064L0 24l6.103-1.637a11.967 11.967 0 005.893 1.54h.004c6.621 0 11.998-5.378 11.998-12.001A11.995 11.995 0 0011.996 0zm0 21.905c-1.897 0-3.755-.51-5.388-1.474l-.386-.228-4.01 1.076 1.077-3.91-.25-.398A9.917 9.917 0 012.062 12c0-5.485 4.464-9.948 9.938-9.948A9.907 9.907 0 0119.034 5.01a9.906 9.906 0 012.903 7.03c0 5.487-4.466 9.945-9.941 9.945h-.001V21.905zm5.452-7.447c-.299-.15-1.77-.872-2.044-.972-.275-.1-.475-.15-.674.15-.2.3-.774.972-.949 1.171-.174.2-.35.225-.65.075-1.558-.781-2.607-1.458-3.593-2.73-.284-.367.33-.343.896-1.474.075-.15.037-.282-.038-.432-.075-.15-.674-1.62-.924-2.22-.243-.585-.489-.504-.674-.513-.174-.009-.374-.01-.574-.01-.2 0-.524.075-.8.375-.274.3-1.047 1.025-1.047 2.5 0 1.475 1.072 2.9 1.222 3.1.15.2 2.115 3.226 5.12 4.526 2.061.89 2.65.75 3.1.625.68-.194 1.77-.723 2.02-1.423.25-.7.25-1.3.175-1.423-.075-.125-.275-.2-.575-.35z"></path>
        </svg>
        <span className="absolute right-14 top-1/2 -translate-y-1/2 bg-white text-[#128C7E] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">Report via WhatsApp</span>
      </a>
    </div>
  );
};
