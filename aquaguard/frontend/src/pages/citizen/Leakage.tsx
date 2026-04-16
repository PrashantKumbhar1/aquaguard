import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, MessageSquare, ThumbsUp, MapPin, Calendar, Clock, AlertTriangle, Droplet } from 'lucide-react';
import { leakAPI, api } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/shared/Button';
import { Input } from '../../components/shared/Input';
import { formatDistanceToNow } from 'date-fns';

interface Leak {
  id: string;
  address: string;
  severity: string;
  category: string;
  status: string;
  photoUrl?: string;
  createdAt: string;
  priorityScore: number;
  reporter?: { name: string };
  _count?: { upvotes: number; comments: number };
}

export const Leakage: React.FC = () => {
  const { user } = useAuthStore();
  const [leaks, setLeaks] = useState<Leak[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('ALL');
  
  // Interaction State
  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    fetchLeaks();
  }, [filter]);

  const fetchLeaks = async () => {
    try {
      setLoading(true);
      const res = await leakAPI.getLeaks({ limit: 100 });
      setLeaks(res.data.leaks || []);
    } catch (err) {
      console.error('Failed to fetch leaks board');
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (id: string) => {
    try {
      await leakAPI.upvoteLeak(id);
      fetchLeaks(); // Refresh to show new counts/priority
    } catch (err) {
      alert('You have already validated this report.');
    }
  };

  const handleComment = async (id: string) => {
    if (!commentText.trim()) return;
    try {
      await api.post(`/leaks/${id}/comment`, { content: commentText });
      setCommentText('');
      setCommentingId(null);
      fetchLeaks();
    } catch (err) {
      console.error('Failed to post comment');
    }
  };

  const filteredLeaks = leaks.filter(leak => 
    leak.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leak.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && leaks.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">Syncing Community Feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-12">
      {/* Immersive Header */}
      <div className="bg-[#0b1121] text-white pt-16 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 shadow-inner"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-600/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-6xl mx-auto relative z-10 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black mb-4 tracking-tighter"
          >
            Leakage <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-blue-400">Registry</span>
          </motion.h1>
          <p className="text-slate-400 max-w-2xl mx-auto font-medium">
            Browse reports from fellow citizens. Validate, discuss, and help authorities prioritize critical water waste in your ecosystem.
          </p>
          
          <div className="mt-10 max-w-2xl mx-auto flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="Search addresses, categories, or landmarks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-primary-500 transition-all backdrop-blur-md outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-12 relative z-20">
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence>
            {filteredLeaks.map((leak) => (
              <motion.div 
                key={leak.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[32px] shadow-xl border border-slate-100 overflow-hidden flex flex-col hover:shadow-2xl transition-all group"
              >
                {/* Content Section */}
                <div className="flex-1 p-8 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                         <div className="bg-slate-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-1.5 shadow-sm border border-slate-100">
                          <Droplet size={12} className="text-primary-600" /> {leak.category.replace('_', ' ')}
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">{leak.address}</h3>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Priority</p>
                      <p className="text-xl font-black text-slate-900 font-mono">{leak.priorityScore}</p>
                    </div>
                  </div>

                  <p className="text-slate-500 text-sm font-medium mb-6 line-clamp-2">
                    Reported by <span className="text-slate-900 font-bold">{leak.reporter?.name || 'Anonymous Guard'}</span>. 
                    This issue has been categorized as a {leak.severity.toLowerCase()} {leak.category.toLowerCase()} that requires intervention.
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-4 pt-6 border-t border-slate-50">
                    <button 
                      onClick={() => handleUpvote(leak.id)}
                      className="flex items-center gap-2 px-6 py-3 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-sm"
                    >
                      <ThumbsUp size={18} /> Valid ({leak._count?.upvotes || 0})
                    </button>
                    
                    <button 
                      onClick={() => setCommentingId(commentingId === leak.id ? null : leak.id)}
                      className="flex items-center gap-2 px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-2xl font-black text-sm transition-all"
                    >
                      <MessageSquare size={18} /> Discuss ({leak._count?.comments || 0})
                    </button>

                    <div className={`ml-auto px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      leak.status === 'REPORTED' ? 'bg-amber-100 text-amber-700' : 
                      leak.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 
                      'bg-green-100 text-green-700'
                    }`}>
                      {leak.status.replace('_', ' ')}
                    </div>
                  </div>

                  {/* Comment Input Overlay */}
                  <AnimatePresence>
                    {commentingId === leak.id && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 pt-6 border-t border-slate-100"
                      >
                        <div className="flex gap-3">
                          <input 
                            type="text" 
                            placeholder="Add your observation or validation notes..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                          />
                          <Button onClick={() => handleComment(leak.id)} className="px-6 rounded-xl font-bold">Post</Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredLeaks.length === 0 && (
            <div className="py-20 text-center bg-white rounded-[40px] shadow-sm border border-slate-100">
               <Droplet size={48} className="text-slate-200 mx-auto mb-4" />
               <h3 className="text-xl font-black text-slate-900 mb-2">Quadron Clear</h3>
               <p className="text-slate-400 font-medium italic">No leaks matching your telemetry found in this sector.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
