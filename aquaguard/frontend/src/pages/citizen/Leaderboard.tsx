import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Droplets, Award, Star, Flame, Shield, Target } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../services/api';

interface LeaderboardUser {
  rank: number;
  userId: string;
  name: string;
  points: number;
  leaksReported: number;
}

export const Leaderboard: React.FC = () => {
  const { user: currentUser } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/analytics/leaderboard?limit=50`);
      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeDetails = (points: number) => {
    if (points >= 500) return { icon: <Flame size={20} />, label: "Titan Guard", color: "from-orange-500 to-red-600", text: "text-orange-600", bg: "bg-orange-50" };
    if (points >= 200) return { icon: <Shield size={20} />, label: "Sentinel", color: "from-purple-500 to-indigo-600", text: "text-purple-600", bg: "bg-purple-50" };
    if (points >= 50) return { icon: <Target size={20} />, label: "Aqua Warrior", color: "from-blue-500 to-cyan-600", text: "text-blue-600", bg: "bg-blue-50" };
    return { icon: <Star size={20} />, label: "Citizen Scout", color: "from-slate-400 to-slate-600", text: "text-slate-600", bg: "bg-slate-50" };
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 text-white shadow-yellow-500/40 ring-4 ring-yellow-200";
    if (rank === 2) return "bg-gradient-to-br from-slate-200 via-slate-400 to-slate-500 text-white shadow-slate-400/40 ring-4 ring-slate-100";
    if (rank === 3) return "bg-gradient-to-br from-amber-500 via-amber-700 to-amber-800 text-white shadow-amber-700/40 ring-4 ring-amber-100";
    return "bg-white text-slate-400 border border-slate-100";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-slate-400 uppercase tracking-widest">Compiling Ranks...</p>
        </div>
      </div>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Immersive Cyber Header */}
      <div className="bg-[#0b1121] text-white rounded-b-[60px] shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3"></div>
        
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-24 flex flex-col items-center relative z-10 text-center">
          <motion.div 
            initial={{ scale: 0, rotate: -45 }} 
            animate={{ scale: 1, rotate: 0 }} 
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-600/30 mb-8"
          >
            <Trophy size={48} className="text-white drop-shadow-md" />
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Hall of Fame
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl"> Celebrating the guardians of our most vital resource. </p>
          
          {/* Timeframe Pill */}
          <div className="mt-10 flex bg-white/5 backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl shadow-inner max-w-sm w-full font-bold text-xs uppercase tracking-widest">
            {(['all', 'month', 'week'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`flex-1 py-3 rounded-xl transition-all ${
                  timeframe === tf ? 'bg-white text-[#0b1121] shadow-lg' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf === 'all' ? 'Aeon' : tf === 'month' ? 'Lunar' : 'Solar'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 relative z-10 space-y-12">
        {/* Podium Section */}
        {topThree.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
            {/* Rank 2 */}
            {topThree[1] && (
              <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="order-2 md:order-1 flex flex-col items-center group">
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-full bg-slate-300 ring-4 ring-white shadow-xl overflow-hidden flex items-center justify-center text-4xl font-black text-slate-700">
                    {topThree[1].name.charAt(0)}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-slate-400 text-white rounded-xl shadow-lg flex items-center justify-center font-black border-2 border-white">2</div>
                </div>
                <div className="bg-white rounded-t-[40px] rounded-b-3xl p-8 text-center shadow-xl border border-slate-100 w-full hover:shadow-2xl transition-all">
                  <h3 className="text-xl font-black text-slate-800 mb-1">{topThree[1].name}</h3>
                  <div className="flex items-center justify-center gap-1.5 text-indigo-600 font-black mb-4">
                    <Droplets size={16} /> {topThree[1].points}
                  </div>
                  <div className="bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-widest py-2 rounded-xl">Sentinel Class</div>
                </div>
              </motion.div>
            )}

            {/* Rank 1 - THE CHAMPION */}
            {topThree[0] && (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="order-1 md:order-2 flex flex-col items-center z-20">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-yellow-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-orange-600 ring-8 ring-white shadow-2xl shadow-orange-500/50 overflow-hidden flex items-center justify-center text-5xl font-black text-white relative z-10">
                    {topThree[0].name.charAt(0)}
                  </div>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20">
                    <Trophy size={40} className="text-yellow-500 animate-bounce drop-shadow" />
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-yellow-500 text-white rounded-2xl shadow-xl flex items-center justify-center font-black text-xl border-4 border-white z-20">1</div>
                </div>
                <div className="bg-white rounded-[50px] p-10 text-center shadow-2xl border border-slate-100 w-full relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <h3 className="text-3xl font-black text-slate-900 mb-2 relative z-10">{topThree[0].name}</h3>
                  <div className="text-4xl font-black text-orange-600 mb-6 relative z-10">{topThree[0].points} <span className="text-xs uppercase text-slate-400">pts</span></div>
                  <div className="bg-orange-600 text-white text-xs font-black uppercase tracking-[0.2em] py-3 rounded-2xl relative z-10 shadow-lg shadow-orange-600/20">Titan Class Alpha</div>
                </div>
              </motion.div>
            )}

            {/* Rank 3 */}
            {topThree[2] && (
              <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="order-3 flex flex-col items-center group">
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-full bg-amber-700 ring-4 ring-white shadow-xl overflow-hidden flex items-center justify-center text-4xl font-black text-white">
                    {topThree[2].name.charAt(0)}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-800 text-white rounded-xl shadow-lg flex items-center justify-center font-black border-2 border-white">3</div>
                </div>
                <div className="bg-white rounded-t-[40px] rounded-b-3xl p-8 text-center shadow-xl border border-slate-100 w-full hover:shadow-2xl transition-all">
                  <h3 className="text-xl font-black text-slate-800 mb-1">{topThree[2].name}</h3>
                  <div className="flex items-center justify-center gap-1.5 text-indigo-600 font-black mb-4">
                    <Droplets size={16} /> {topThree[2].points}
                  </div>
                  <div className="bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest py-2 rounded-xl">Legionnaire</div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* List of Remaining Champions */}
        <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-slate-50/50 p-8 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="text-indigo-600" /> Civic Guard Pipeline
            </h2>
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
              Live Network Stream
            </div>
          </div>

          <div className="divide-y divide-slate-100/50">
            {remaining.length > 0 ? (
              remaining.map((player) => {
                const badge = getBadgeDetails(player.points);
                const isUser = player.userId === currentUser?.id;

                return (
                  <motion.div 
                    initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} 
                    key={player.userId}
                    className={`p-6 flex items-center gap-6 group hover:bg-slate-50 transition-all border-l-8 ${isUser ? 'border-indigo-600 bg-indigo-50/30' : 'border-transparent'}`}
                  >
                    {/* Rank */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border transition-transform group-hover:scale-110 ${getRankStyle(player.rank)}`}>
                      {player.rank}
                    </div>

                    {/* Avatar & Name */}
                    <div className="flex-1 flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-full border-2 border-slate-100 shadow-sm flex items-center justify-center font-black text-slate-400">
                        {player.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-black text-slate-800">{player.name}</h4>
                          {isUser && <span className="bg-indigo-600 text-white text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded">You</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1 border shadow-sm ${badge.bg} ${badge.text} border-slate-100`}>
                            {badge.icon} {badge.label}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                            <Target size={10} /> {player.leaksReported} Resolved
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Points Container */}
                    <div className="text-right">
                      <div className="text-2xl font-black text-slate-900 font-mono tracking-tighter">{player.points.toLocaleString()}</div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nexus Balance</div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              leaderboard.length <= 3 && (
                <div className="py-20 text-center">
                  <p className="text-slate-400 font-bold italic">Top ranks are currently stabilizing...</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
