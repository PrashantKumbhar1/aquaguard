import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, Droplets, ThumbsUp, AlertTriangle, CheckCircle, MessageSquare, Share2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../../components/shared/Button';
import { Map } from '../../components/shared/Map';
import { leakAPI } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

export const LeakDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [leak, setLeak] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchLeak();
  }, [id]);

  const fetchLeak = async () => {
    try {
      setLoading(true);
      const response = await leakAPI.getLeakById(id!);
      setLeak(response.data.leak);
    } catch (error) {
      console.error('Failed to fetch leak:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    try {
      await leakAPI.upvoteLeak(id!);
      fetchLeak();
    } catch (error) {
      console.error('Failed to upvote:', error);
    }
  };

  const severityColors: any = {
    MINOR: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
    MODERATE: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
    SEVERE: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
    CRITICAL: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' }
  };

  const statusColors: any = {
    REPORTED: { bg: 'bg-blue-100', text: 'text-blue-800' },
    VERIFIED: { bg: 'bg-purple-100', text: 'text-purple-800' },
    IN_PROGRESS: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    RESOLVED: { bg: 'bg-green-100', text: 'text-green-800' },
    REJECTED: { bg: 'bg-gray-100', text: 'text-gray-600' }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-600"></div>
      </div>
    );
  }

  if (!leak) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
        <AlertTriangle size={64} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-500">Leak not found</h2>
        <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
      </div>
    );
  }

  const severity = severityColors[leak.severity] || severityColors.MODERATE;
  const status = statusColors[leak.status] || statusColors.REPORTED;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      {/* Photo Hero */}
      <div className="relative h-72 md:h-96 bg-gray-200">
        <img
          src={`http://localhost:5000${leak.photoUrl}`}
          alt="Leak evidence"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541888086925-0c770f612d99?q=80&w=800&auto=format&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        
        <div className="absolute top-4 left-4 flex gap-2">
          <button onClick={() => navigate(-1)} className="p-2 bg-black/30 backdrop-blur-sm text-white rounded-full hover:bg-black/50 transition">
            <ArrowLeft size={20} />
          </button>
        </div>
        
        <div className="absolute top-4 right-4 flex gap-2">
          <span className={`px-3 py-1.5 rounded-full text-xs font-extrabold uppercase ${severity.bg} ${severity.text} border ${severity.border}`}>
            {leak.severity}
          </span>
          <span className={`px-3 py-1.5 rounded-full text-xs font-extrabold uppercase ${status.bg} ${status.text}`}>
            {leak.status.replace('_', ' ')}
          </span>
        </div>
        
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <div className="flex items-start gap-2">
            <MapPin size={18} className="text-blue-300 mt-0.5 shrink-0" />
            <div>
              <p className="text-lg font-bold drop-shadow-lg">{leak.address}</p>
              {leak.landmark && <p className="text-sm text-gray-200 mt-0.5">Near {leak.landmark}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-6 relative z-10">
        {/* Action Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleUpvote} className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 px-4 py-2.5 rounded-xl transition-colors">
              <ThumbsUp size={18} />
              <span>{leak.upvotes?.length || 0} Upvotes</span>
            </button>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
              <MessageSquare size={16} />
              <span>{leak.comments?.length || 0} Comments</span>
            </div>
          </div>
          <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors">
            <Share2 size={18} />
          </button>
        </motion.div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <Droplets size={20} className="mx-auto text-blue-500 mb-2" />
            <div className="text-lg font-black text-gray-900">{leak.waterLossRate?.toLocaleString() || 0}</div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">L/hr Lost</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <Clock size={20} className="mx-auto text-orange-500 mb-2" />
            <div className="text-lg font-black text-gray-900">{formatDistanceToNow(new Date(leak.createdAt), { addSuffix: false })}</div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Reported</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <AlertTriangle size={20} className="mx-auto text-red-500 mb-2" />
            <div className="text-lg font-black text-gray-900">{leak.priorityScore || 0}</div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Priority</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <CheckCircle size={20} className="mx-auto text-green-500 mb-2" />
            <div className="text-lg font-black text-gray-900">₹{leak.estimatedCost?.toLocaleString() || 0}</div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cost/Month</div>
          </div>
        </div>

        {/* Description */}
        {leak.description && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-base font-extrabold text-gray-800 mb-3">Field Notes</h3>
            <p className="text-gray-600 leading-relaxed">{leak.description}</p>
          </div>
        )}

        {/* Reporter */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-base font-extrabold text-gray-800 mb-4">Reported By</h3>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-blue-600 rounded-full flex items-center justify-center text-white text-xl font-black shadow-md">
              {leak.reporter?.name?.charAt(0) || '?'}
            </div>
            <div>
              <p className="font-bold text-gray-900">{leak.reporter?.name || 'Anonymous'}</p>
              <p className="text-sm text-gray-500 font-medium">{leak.reporter?.points || 0} points • Trust Score: {leak.reporter?.trustScore || 0}</p>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 overflow-hidden">
          <h3 className="text-base font-extrabold text-gray-800 mb-4">Exact Location</h3>
          <Map
            center={[leak.latitude, leak.longitude]}
            zoom={16}
            height="300px"
            className="rounded-xl"
            markers={[{
              id: leak.id,
              position: [leak.latitude, leak.longitude],
              severity: leak.severity,
              address: leak.address,
              status: leak.status
            }]}
          />
          <div className="mt-3 flex gap-4 text-xs text-gray-400 font-mono">
            <span>Lat: {leak.latitude?.toFixed(6)}</span>
            <span>Lng: {leak.longitude?.toFixed(6)}</span>
          </div>
        </div>

        {/* EXIF Validation */}
        {leak.exifData && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-base font-extrabold text-gray-800 mb-4">EXIF Fraud Analysis</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-black text-white ${
                leak.exifData.validationScore >= 60 ? 'bg-green-500' : leak.exifData.validationScore >= 40 ? 'bg-amber-500' : 'bg-red-500'
              }`}>
                {leak.exifData.validationScore}%
              </div>
              <div>
                <p className="font-bold text-gray-800">Validation Score: {leak.exifData.isValid ? 'PASSED' : 'FLAGGED'}</p>
                {leak.exifData.camera && (
                  <p className="text-sm text-gray-500">Camera: {leak.exifData.camera.make} {leak.exifData.camera.model}</p>
                )}
              </div>
            </div>
            {leak.exifData.warnings?.length > 0 && (
              <div className="space-y-2">
                {leak.exifData.warnings.map((warning: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    <span>{warning}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Flagged Warning */}
        {leak.isFlagged && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 mb-6 flex items-start gap-3">
            <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-red-800 font-bold">This report has been flagged</p>
              <p className="text-sm text-red-600 mt-1">{leak.flagReason}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
