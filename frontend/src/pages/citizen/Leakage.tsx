import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ThumbsUp, ThumbsDown, MessageSquare, Share2,
  MapPin, Droplet, Clock, X, Copy, Send,
  Zap, BarChart2, Waves, Eye, Flame, TrendingUp, CheckCircle2, Download
} from 'lucide-react';
import { leakAPI, api } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { formatDistanceToNow } from 'date-fns';
import { toPng } from 'html-to-image';

/* ─────────────────── Types ─────────────────── */
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { name: string };
}

interface Leak {
  id: string;
  address: string;
  landmark?: string;
  severity: string;
  category: string;
  status: string;
  photoUrl?: string;
  description?: string;
  flowRate?: string;
  createdAt: string;
  priorityScore: number;
  waterLossRate?: number;
  estimatedCost?: number;
  reporter?: { name: string; points: number };
  _count?: { upvotes: number; comments: number; downvotes: number };
}

/* ─────────────── Config maps ─────────────── */
const SEV: Record<string, { color: string; bg: string; label: string; emoji: string }> = {
  MINOR:    { color: '#16a34a', bg: '#dcfce7', label: 'Minor',    emoji: '🟢' },
  MODERATE: { color: '#d97706', bg: '#fef3c7', label: 'Moderate', emoji: '🟡' },
  SEVERE:   { color: '#ea580c', bg: '#ffedd5', label: 'Severe',   emoji: '🟠' },
  CRITICAL: { color: '#dc2626', bg: '#fee2e2', label: 'Critical', emoji: '🔴' },
};

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  REPORTED:    { label: 'Reported',    color: '#d97706', bg: '#fef3c7' },
  VERIFIED:    { label: 'Verified',    color: '#2563eb', bg: '#dbeafe' },
  IN_PROGRESS: { label: 'In Progress', color: '#7c3aed', bg: '#ede9fe' },
  RESOLVED:    { label: 'Resolved',    color: '#16a34a', bg: '#dcfce7' },
  REJECTED:    { label: 'Rejected',    color: '#475569', bg: '#f1f5f9' },
};

const CAT_ICON: Record<string, string> = {
  PIPE_BURST: '💥', TAP_LEAK: '🚿', UNDERGROUND: '⛏️',
  VALVE_LEAK: '🔧', METER_LEAK: '📊', OTHER: '💧',
};

const FLOW_LABEL: Record<string, string> = {
  DRIP: 'Drip', STREAM: 'Stream', GUSH: 'Gush', FLOOD: 'Flood',
};

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

/* ─────────────── Share helpers ─────────────── */
const makeText = (l: Leak) =>
  `🚨 Water Leak Alert!\n📍 ${l.address}\n⚠️ ${l.severity} ${l.category.replace(/_/g, ' ')}\nStatus: ${l.status}\nHelp prioritise this — report via AquaGuard 💧\n#AquaGuard #WaterLeak #CivicAction`;

const SHARE_PLATFORMS = [
  { label: 'WhatsApp', color: '#25D366', icon: '💬', url: (l: Leak) => `https://wa.me/?text=${encodeURIComponent(makeText(l))}` },
  { label: 'Twitter', color: '#1d9bf0', icon: '𝕏', url: (l: Leak) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(makeText(l))}` },
  { label: 'Telegram', color: '#0088cc', icon: '✈️', url: (l: Leak) => `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(makeText(l))}` },
  { label: 'Facebook', color: '#1877f2', icon: 'f', url: () => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}` },
];

/* ══════════════ Share Modal ══════════════ */
const ShareModal: React.FC<{ leak: Leak; onClose: () => void }> = ({ leak, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sev = SEV[leak.severity] || SEV.MINOR;
  const imageUrl = leak.photoUrl ? `${API_BASE}${leak.photoUrl}` : null;

  useEffect(() => {
    // Generate the image immediately upon open
    if (cardRef.current) {
      setTimeout(() => {
        if (!cardRef.current) return;
        toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
          .then((dataStr) => setDataUrl(dataStr))
          .catch((err) => console.error("Snapshot error:", err));
      }, 500); // 500ms delay to let images load
    }
  }, [leak]);

  const copyText = () => {
    navigator.clipboard.writeText(makeText(leak));
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const downloadImage = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `AquaGuard_${leak.id.substring(0, 8)}.png`;
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 50, opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-3xl p-5 md:p-6 relative shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-all z-10"><X size={18} /></button>

        <div className="text-center mb-4">
          <h3 className="text-gray-900 font-extrabold text-lg">Share Issue</h3>
          <p className="text-gray-500 text-xs font-medium mt-1">Spread awareness to boost priority</p>
        </div>

        {/* Hidden area to render the visual card for html-to-image */}
        <div className="overflow-hidden absolute" style={{ top: '-9999px', left: '-9999px' }}>
          <div ref={cardRef} className="w-[800px] h-auto p-12 bg-white" style={{ fontFamily: 'Inter, sans-serif' }}>
             <div className="bg-gray-50 p-8 rounded-[40px] border-4 border-gray-100 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[100px] bg-primary-100 -translate-y-1/2 translate-x-1/2"></div>
                <div className="flex items-center gap-6 mb-8 relative z-10">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center bg-primary-600 text-white shadow-xl shadow-primary-500/40">
                     <Droplet size={40} fill="white" />
                  </div>
                  <div>
                     <h1 className="text-4xl font-black text-gray-900 tracking-tight">AquaGuard Response</h1>
                     <p className="text-xl text-primary-600 font-bold uppercase tracking-widest mt-1">Civic Duty Network</p>
                  </div>
                </div>
                
                <div className="flex gap-8 relative z-10 bg-white p-6 rounded-[32px] shadow-sm border border-gray-200">
                  {imageUrl && <img src={imageUrl} alt="leak" className="w-56 h-56 object-cover rounded-3xl shadow-md border-4 border-white" crossOrigin="anonymous" />}
                  <div className="flex-1">
                     <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-base font-black uppercase tracking-widest mb-4" style={{ background: sev.bg, color: sev.color }}>
                      {sev.emoji} {sev.label} Severity
                     </span>
                     <h2 className="text-3xl font-bold text-gray-900 mb-3 leading-snug break-words">{leak.address}</h2>
                     <p className="text-xl text-gray-500 font-medium mb-6 line-clamp-3">{leak.description}</p>
                     
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Priority Score</p>
                          <p className="text-4xl font-black text-primary-600">{leak.priorityScore}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Water Loss</p>
                          <p className="text-4xl font-black text-red-500">{leak.waterLossRate || 0}L/Hr</p>
                        </div>
                     </div>
                  </div>
                </div>
             </div>
          </div>
        </div>

        {/* Display generated image or loading */}
        <div className="w-full bg-gray-50 border border-gray-200 rounded-2xl mb-5 flex flex-col items-center justify-center p-3 relative overflow-hidden">
          {dataUrl ? (
            <div className="relative group w-full">
              <img src={dataUrl} alt="Shareable Card" className="w-full rounded-xl shadow-sm border border-gray-200 object-contain" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all rounded-xl">
                 <button onClick={downloadImage} className="bg-white text-gray-900 px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 hover:scale-105 transition-transform"><Download size={14} /> Download</button>
              </div>
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center gap-3">
              <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Rendering Card...</p>
            </div>
          )}
        </div>

        {/* Platform grid */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {SHARE_PLATFORMS.map(p => (
            <button
              key={p.label} onClick={() => window.open(p.url(leak), '_blank')}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-sm"
              style={{ background: '#f8fafc', border: `1px solid #f1f5f9` }}
            >
              <span className="text-2xl" style={{ color: p.color }}>{p.icon}</span>
              <span className="text-[9px] font-bold text-gray-600">{p.label.split('/')[0]}</span>
            </button>
          ))}
        </div>

        {/* Text Copy Area */}
        <button
          onClick={copyText}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all border ${copied ? 'bg-green-50 text-green-600 border-green-200' : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'} shadow-sm`}
        >
          <Copy size={16} /> {copied ? 'Message Copied!' : 'Copy Info Text'}
        </button>
      </motion.div>
    </motion.div>
  );
};

/* ══════════════ Comments Panel (Optimistic) ══════════════ */
const CommentsPanel: React.FC<{ leakId: string; initialComments: Comment[], onNewComment: () => void }> = ({ leakId, initialComments, onNewComment }) => {
  const { user } = useAuthStore();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch true comments strictly once on mount in background
  useEffect(() => {
    api.get(`/leaks/${leakId}`).then(res => {
      setComments(res.data.leak?.comments || []);
    });
  }, [leakId]);

  const submit = async () => {
    if (!text.trim() || submitting || !user) return;
    
    // OPTIMISTIC UPDATE
    const tempId = `temp-${Date.now()}`;
    const newComm = { id: tempId, content: text, createdAt: new Date().toISOString(), user: { name: user.name } };
    setComments(prev => [newComm, ...prev]);
    setText('');
    onNewComment(); // Optimistically bump parent counter
    setSubmitting(true);

    try {
      await api.post(`/leaks/${leakId}/comment`, { content: newComm.content });
      // Fetch fresh to keep sync
      const res = await api.get(`/leaks/${leakId}`);
      setComments(res.data.leak?.comments || []);
    } catch {
      // Revert if error
      setComments(prev => prev.filter(c => c.id !== tempId));
      alert("Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      {/* Comment input */}
      <div className="flex gap-2.5 items-center mb-4">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black shadow-sm bg-gradient-to-br from-indigo-500 to-purple-500 flex-shrink-0">
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div className="flex-1 flex gap-2">
          <input
            value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="Add your observation…"
            className="flex-1 py-2.5 px-4 rounded-xl text-gray-700 text-sm outline-none transition-all placeholder:text-gray-400 border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:bg-white"
          />
          <button
            onClick={submit} disabled={!text.trim() || submitting}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-50 hover:scale-105 active:scale-95 bg-primary-600 shadow-sm"
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Comment list */}
      <div className="space-y-4 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
        {comments.length === 0 && <p className="text-gray-400 text-xs font-medium text-center py-4">Be the first to comment!</p>}
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-primary-700 bg-primary-100 text-xs font-black shadow-sm">
              {c.user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 rounded-[20px] rounded-tl-sm px-4 py-3 bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-gray-900 text-xs font-bold">{c.user.name}</span>
                <span className="text-gray-400 text-[10px] font-medium">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{c.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ══════════════ Leak Card ══════════════ */
const LeakCard: React.FC<{ leak: Leak; index: number; globalUpvoted: Set<string>; globalDownvoted: Set<string>; onVote: (id: string, type: 'up' | 'down') => void; }> = ({ leak: initialLeak, index, globalUpvoted, globalDownvoted, onVote }) => {
  const [leak, setLeak] = useState(initialLeak); // Local mutable copy for optimistic UI
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  const votedUp = globalUpvoted.has(leak.id);
  const votedDown = globalDownvoted.has(leak.id);

  const sev = SEV[leak.severity] || SEV.MINOR;
  const st = STATUS[leak.status] || STATUS.REPORTED;
  const catIcon = CAT_ICON[leak.category] || '💧';
  const imageUrl = leak.photoUrl && !imgError ? (leak.photoUrl.startsWith('http') ? leak.photoUrl : `${API_BASE}${leak.photoUrl}`) : null;

  // Local Vote Handler for 0-latency UI
  const handleLocalVote = (type: 'up' | 'down') => {
    const isUp = type === 'up';
    if ((isUp && votedUp) || (!isUp && votedDown)) return; // Already voted

    // Optimistically update counts and trigger parent logic
    setLeak(prev => {
      const up = prev._count?.upvotes || 0;
      const down = prev._count?.downvotes || 0;
      return {
        ...prev,
        _count: {
          ...prev._count!,
          upvotes: isUp ? up + 1 : (votedUp ? Math.max(0, up - 1) : up),
          downvotes: !isUp ? down + 1 : (votedDown ? Math.max(0, down - 1) : down)
        }
      };
    });
    
    onVote(leak.id, type); 
  };

  const handleNewCommentOptimistic = () => {
    setLeak(prev => ({
       ...prev, 
       _count: { ...prev._count!, comments: (prev._count?.comments || 0) + 1 }
    }));
  };

  return (
    <>
      <AnimatePresence>{showShare && <ShareModal leak={leak} onClose={() => setShowShare(false)} />}</AnimatePresence>

      <motion.article
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.3, ease: 'easeOut' }}
        className="bg-white rounded-3xl md:rounded-[32px] overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col hover:shadow-xl transition-all group"
      >
        <div className="p-4 md:p-6 flex flex-col md:flex-row gap-4 md:gap-6">
          
          {/* Photo Section (Mobile Hero style / Desktop Left side) */}
          {imageUrl && (
            <div className="w-full md:w-36 lg:w-44 h-48 md:h-auto rounded-2xl overflow-hidden relative border border-gray-100 flex-shrink-0">
              <img src={imageUrl} alt="Leak" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onError={() => setImgError(true)} />
              {/* Badges on mobile overlay */}
              <div className="absolute top-2 left-2 flex md:hidden items-center gap-1.5">
                 <span className="px-2 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[10px] font-black uppercase text-gray-700 shadow-sm leading-none border border-white/50">{st.label}</span>
              </div>
            </div>
          )}

          {/* Details Section */}
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <div className="hidden md:flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border" style={{ background: sev.bg, color: sev.color, borderColor: sev.color + '30' }}>
                  {sev.emoji} {sev.label}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border shadow-sm" style={{ background: st.bg, color: st.color, borderColor: st.color + '15' }}>
                  {st.label}
                </span>
                <span className="text-gray-500 text-xs font-bold ml-auto flex items-center gap-1"><Droplet size={12}/> {leak.category.replace(/_/g, ' ')}</span>
              </div>

              <h3 className="text-gray-900 font-extrabold text-base md:text-lg leading-snug mb-1 md:mb-1.5 flex items-start gap-1">
                <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2 md:line-clamp-1">{leak.address}</span>
              </h3>

              {leak.description && <p className="text-gray-600 text-xs md:text-sm leading-relaxed line-clamp-2 mb-3 md:mb-4 pr-0 md:pr-12">{leak.description}</p>}
              
              <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium mb-4 md:mb-0">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-black bg-gradient-to-br from-primary-400 to-blue-500 shadow-sm">
                  {(leak.reporter?.name || 'G').charAt(0).toUpperCase()}
                </div>
                <span className="text-gray-700 font-bold">{leak.reporter?.name || 'Anonymous Guard'}</span>
                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                <Clock size={10} className="text-gray-400" />
                <span>{formatDistanceToNow(new Date(leak.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div className="mt-auto pt-4 md:pt-6 border-t border-gray-100 flex items-center justify-between md:justify-start gap-4 md:gap-8">
               <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Zap size={10}/> Priority</span>
                  <span className="text-lg md:text-xl font-black text-gray-900 font-mono tracking-tighter">{leak.priorityScore}</span>
               </div>
               <div className="w-px h-8 bg-gray-200"></div>
               <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Droplet size={10}/> Threat Rate</span>
                  <span className="text-lg md:text-xl font-black text-red-500 font-mono tracking-tighter">{leak.waterLossRate || 0}<span className="text-xs">&nbsp;L/h</span></span>
               </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-gray-50/80 px-4 py-3 border-t border-gray-100 flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-3">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleLocalVote('up')} className={`flex-1 md:flex-none flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${votedUp ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'}`}>
            <ThumbsUp size={14} fill={votedUp ? 'currentColor' : 'none'} />
            <span>{leak._count?.upvotes || 0}</span>
          </motion.button>

          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleLocalVote('down')} className={`flex justify-center items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${votedDown ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-white text-gray-400 border border-gray-200 hover:bg-gray-100'}`}>
            <ThumbsDown size={14} fill={votedDown ? 'currentColor' : 'none'} />
          </motion.button>

          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowComments(!showComments)} className={`flex-1 md:flex-none flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${showComments ? 'bg-primary-100 text-primary-700 border border-primary-200' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'}`}>
            <MessageSquare size={14} />
            <span>{leak._count?.comments || 0} </span><span className="hidden sm:inline">Comments</span>
          </motion.button>

          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowShare(true)} className="flex-1 md:ml-auto md:flex-none flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-100 hover:text-black">
            <Share2 size={14} /> <span className="hidden sm:inline">Share Report</span>
          </motion.button>
        </div>

        <AnimatePresence>
          {showComments && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="px-4 pb-4 overflow-hidden bg-gray-50/80">
              <CommentsPanel leakId={leak.id} initialComments={[]} onNewComment={handleNewCommentOptimistic} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    </>
  );
};

/* ══════════════ Filter Tabs ══════════════ */
const TABS = [
  { id: 'ALL',      label: 'All Active',  icon: <Eye size={13} /> },
  { id: 'CRITICAL', label: 'Critical',    icon: <Flame size={13} /> },
  { id: 'TRENDING', label: 'Trending',    icon: <TrendingUp size={13} /> },
  { id: 'RESOLVED', label: 'Resolved',    icon: <CheckCircle2 size={13} /> },
];

/* ══════════════ Main Page ══════════════ */
export const Leakage: React.FC = () => {
  const [leaks, setLeaks] = useState<Leak[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('ALL');

  // Client-side vote tracking for Optimistic UI matching
  const [votedUp, setVotedUp] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem('aq_voted_up') || '[]')));
  const [votedDown, setVotedDown] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem('aq_voted_down') || '[]')));

  useEffect(() => { fetchLeaks(); }, []);

  const fetchLeaks = async () => {
    try {
      // Don't show global loader on background sync
      if(leaks.length === 0) setLoading(true); 
      const res = await leakAPI.getLeaks({ limit: 100 });
      setLeaks(res.data.leaks || []);
    } catch { } finally { setLoading(false); }
  };

  const syncVoteAPI = async (id: string, type: 'up' | 'down') => {
    try {
      if (type === 'up') await leakAPI.upvoteLeak(id);
      else await leakAPI.downvoteLeak(id);

      const newUp = new Set(votedUp);
      const newDown = new Set(votedDown);
      if (type === 'up') { newUp.add(id); newDown.delete(id); }
      else               { newDown.add(id); newUp.delete(id); }
      setVotedUp(newUp);
      setVotedDown(newDown);
      localStorage.setItem('aq_voted_up',   JSON.stringify([...newUp]));
      localStorage.setItem('aq_voted_down', JSON.stringify([...newDown]));
      
      // Background re-fetch to ensure server exactness
      const res = await leakAPI.getLeaks({ limit: 100 });
      setLeaks(res.data.leaks || []);
    } catch {} 
  };

  const filtered = leaks
    .filter(l => {
      const q = search.toLowerCase();
      return l.address.toLowerCase().includes(q) || l.category.toLowerCase().includes(q) || (l.description || '').toLowerCase().includes(q);
    })
    .filter(l => {
      if (tab === 'CRITICAL') return l.severity === 'CRITICAL' || l.severity === 'SEVERE';
      if (tab === 'TRENDING') return (l._count?.upvotes || 0) + (l._count?.comments || 0) > 0;
      if (tab === 'RESOLVED') return l.status === 'RESOLVED';
      return l.status !== 'RESOLVED' && l.status !== 'REJECTED'; // ALL hides resolved by default
    })
    .sort((a, b) => {
      if (tab === 'TRENDING') {
        const ea = (a._count?.upvotes || 0) * 2 + (a._count?.comments || 0) * 3 - (a._count?.downvotes || 0);
        const eb = (b._count?.upvotes || 0) * 2 + (b._count?.comments || 0) * 3 - (b._count?.downvotes || 0);
        return eb - ea;
      }
      return b.priorityScore - a.priorityScore;
    });

  const critical  = leaks.filter(l => l.severity === 'CRITICAL' && l.status !== 'RESOLVED').length;
  const resolved  = leaks.filter(l => l.status === 'RESOLVED').length;
  const totalVotes = leaks.reduce((s, l) => s + (l._count?.upvotes || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24 md:pb-12">
      {/* ────── HERO SECTION (Matches Citizen Dashboard) ────── */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-900 text-white pb-24 pt-10 px-6 shadow-md rounded-b-[40px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl transform translate-x-10 -translate-y-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-400/20 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4 mix-blend-screen"></div>

        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 bg-white/10 backdrop-blur-md border border-white/20 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
            <Waves size={13} className="text-cyan-200" />
            <span className="text-white text-[11px] font-black uppercase tracking-widest">Global Watch Tower</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tighter mb-4 shadow-sm">
            Leakage Registry
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-primary-100 text-sm sm:text-base max-w-lg mx-auto leading-relaxed mb-10 font-medium">
            Like, comment & share to push critical leaks up the priority queue.
            Every validation helps authorities dispatch crews faster.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-3 md:gap-4 mb-4">
            {[
              { emoji: '📋', value: leaks.filter(l => l.status !== 'RESOLVED').length, label: 'Active Issues' },
              { emoji: '🔴', value: critical, label: 'Critical' },
              { emoji: '✅', value: resolved, label: 'Resolved' },
            ].map(({ emoji, value, label }) => (
              <div key={label} className="p-4 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 text-center shadow-lg">
                <div className="text-xl md:text-2xl mb-1">{emoji}</div>
                <p className="font-black text-xl md:text-3xl leading-none text-white">{loading ? '—' : value}</p>
                <p className="text-primary-200 text-[9px] md:text-[10px] font-extrabold uppercase tracking-widest mt-1.5">{label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ────── FEED SECTION ────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-10 md:-mt-14 relative z-10">
        
        {/* Search */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-2 mb-6 flex items-center gap-3">
          <div className="pl-3 text-gray-400"><Search size={18} /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search addresses, categories, notes..." className="flex-1 py-3 bg-transparent text-gray-800 text-sm font-semibold outline-none placeholder:text-gray-400 placeholder:font-medium" />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-thin">
          {TABS.map(t => (
            <motion.button
              key={t.id} whileTap={{ scale: 0.94 }} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 md:px-5 py-2.5 md:py-3 rounded-[20px] text-[11px] md:text-xs font-black uppercase tracking-wide whitespace-nowrap transition-all shadow-sm ${
                tab === t.id ? 'bg-primary-600 text-white shadow-primary-500/30' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50/80 hover:text-gray-800'
              }`}
            >
              {t.icon} {t.label}
            </motion.button>
          ))}
          <div className="ml-auto flex items-center gap-1.5 px-4 py-2.5 rounded-[20px] bg-white border border-gray-200 shadow-sm flex-shrink-0">
            <ThumbsUp size={13} className="text-green-500 bg-green-50 rounded-full p-0.5" />
            <span className="text-gray-600 text-xs font-bold">{totalVotes} Validations</span>
          </div>
        </div>

        {/* List Content */}
        {loading ? (
          <div className="space-y-4 md:space-y-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-3xl bg-white shadow-sm border border-gray-100 animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-4 md:space-y-6">
            <AnimatePresence>
              {filtered.map((leak, i) => (
                <LeakCard key={leak.id} leak={leak} index={i} globalUpvoted={votedUp} globalDownvoted={votedDown} onVote={syncVoteAPI} />
              ))}
            </AnimatePresence>

            {filtered.length === 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                <div className="text-5xl mb-4 grayscale opacity-20">💧</div>
                <h3 className="text-gray-900 font-black text-xl mb-2 tracking-tight">Quadron Clear!</h3>
                <p className="text-gray-500 font-medium text-sm max-w-xs mx-auto">No leaks found matching your criteria in this sector at the moment.</p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
