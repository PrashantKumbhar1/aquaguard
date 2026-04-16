import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Shield, Droplets, LogOut, ChevronRight, Award, TrendingUp, MapPin, Settings, HelpCircle, Bell } from 'lucide-react';
import { Button } from '../../components/shared/Button';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../services/api';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/analytics/user');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBadgeEmoji = (badge: string) => {
    if (badge.includes('Elite')) return '💎';
    if (badge.includes('Champion')) return '🥇';
    if (badge.includes('Warrior')) return '🌊';
    return '⭐';
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary-600 to-blue-800 text-white pt-12 pb-20 px-6 rounded-b-[50px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl transform translate-x-32 -translate-y-32"></div>
        <div className="max-w-2xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-24 h-24 bg-gradient-to-br from-white/30 to-white/10 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-black border-4 border-white/30 shadow-2xl backdrop-blur-sm"
          >
            {user?.name?.charAt(0) || '?'}
          </motion.div>
          <h1 className="text-2xl font-extrabold tracking-tight">{user?.name || 'Anonymous'}</h1>
          <p className="text-primary-200 text-sm mt-1 font-medium">{user?.email || user?.phone}</p>
          {stats && (
            <div className="mt-3 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-lg">{getBadgeEmoji(stats.user.badge)}</span>
              <span className="font-bold text-sm">{stats.user.badge}</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 -mt-10 relative z-20">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 text-center">
              <Droplets className="mx-auto text-blue-500 mb-2" size={22} />
              <div className="text-2xl font-black text-gray-900">{stats.stats.leaksReported}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Reports</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 text-center">
              <TrendingUp className="mx-auto text-green-500 mb-2" size={22} />
              <div className="text-2xl font-black text-gray-900">{user?.points || 0}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Points</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 text-center">
              <Award className="mx-auto text-amber-500 mb-2" size={22} />
              <div className="text-2xl font-black text-gray-900">#{stats.stats.rank}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Rank</div>
            </motion.div>
          </div>
        )}

        {/* Impact Summary */}
        {stats && (
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 mb-6 text-white relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <h3 className="font-extrabold text-lg mb-3 relative z-10">Your Impact 🌍</h3>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div>
                <div className="text-3xl font-black">{(stats.stats.waterSaved / 1000).toFixed(1)}K</div>
                <div className="text-xs text-green-100 font-bold uppercase tracking-wider">Liters Saved</div>
              </div>
              <div>
                <div className="text-3xl font-black">{stats.stats.upvotesReceived}</div>
                <div className="text-xs text-green-100 font-bold uppercase tracking-wider">Validations</div>
              </div>
            </div>
          </div>
        )}

        {/* Menu Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          {[
            { icon: MapPin, label: 'My Reports', desc: 'View all your submitted reports', onClick: () => navigate('/citizen/dashboard') },
            { icon: Award, label: 'Leaderboard', desc: 'See how you rank globally', onClick: () => navigate('/citizen/leaderboard') },
            { icon: Bell, label: 'Notifications', desc: 'Manage alert preferences', onClick: () => {} },
            { icon: Shield, label: 'Trust Score', desc: `Current: ${user?.trustScore || 100}%`, onClick: () => {} },
            { icon: Settings, label: 'Settings', desc: 'Account preferences', onClick: () => {} },
            { icon: HelpCircle, label: 'Help & Support', desc: 'FAQs and contact support', onClick: () => {} },
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.onClick}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none text-left"
            >
              <div className="p-2.5 bg-gray-50 rounded-xl">
                <item.icon size={20} className="text-gray-500" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 text-sm">{item.label}</p>
                <p className="text-xs text-gray-400 font-medium">{item.desc}</p>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          ))}
        </div>

        {/* Logout */}
        <Button onClick={handleLogout} variant="secondary" className="w-full py-3.5 text-red-600 border-red-200 hover:bg-red-50 font-bold shadow-sm">
          <LogOut size={18} /> Sign Out
        </Button>

        <p className="text-center text-xs text-gray-400 font-medium mt-6">AquaGuard v1.0 • Team Weblume</p>
      </div>
    </div>
  );
};
