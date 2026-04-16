import React from 'react';
import { MapPin, Clock, Droplets, ThumbsUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface LeakCardProps {
  leak: {
    id: string;
    photoUrl?: string;
    address: string;
    severity: string;
    status: string;
    waterLossRate: number;
    createdAt: string;
    _count: {
      upvotes: number;
      comments: number;
    };
  };
  onClick?: () => void;
  onUpvote?: () => void;
}

export const LeakCard: React.FC<LeakCardProps> = ({ leak, onClick, onUpvote }) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = API_URL.replace('/api', '');
  const imageUrl = leak.photoUrl ? (leak.photoUrl.startsWith('http') ? leak.photoUrl : `${BASE_URL}${leak.photoUrl}`) : null;

  const severityStyles: any = {
    MINOR: 'bg-green-100 text-green-800 border-green-200',
    MODERATE: 'bg-amber-100 text-amber-800 border-amber-200',
    SEVERE: 'bg-orange-100 text-orange-800 border-orange-200',
    CRITICAL: 'bg-red-100 text-red-800 border-red-200'
  };

  const statusStyles: any = {
    REPORTED: 'bg-blue-50 text-blue-600',
    VERIFIED: 'bg-purple-50 text-purple-600',
    IN_PROGRESS: 'bg-yellow-50 text-yellow-600',
    RESOLVED: 'bg-green-50 text-green-600',
    REJECTED: 'bg-gray-100 text-gray-600'
  };

  const formattedDate = formatDistanceToNow(new Date(leak.createdAt), { addSuffix: true });

  return (
    <div 
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full"
      onClick={onClick}
    >
      {/* Image Header */}
      {imageUrl ? (
        <div className="h-40 w-full overflow-hidden relative">
          <img 
            src={imageUrl} 
            alt={leak.address} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>
      ) : (
        <div className="h-40 w-full bg-slate-50 flex items-center justify-center relative overflow-hidden group-hover:bg-slate-100 transition-colors">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-transparent to-transparent"></div>
          <Droplets size={48} className="text-blue-100 group-hover:scale-110 transition-transform duration-500" />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-2 flex-wrap">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${severityStyles[leak.severity]}`}>
              {leak.severity}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${statusStyles[leak.status]}`}>
              {leak.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 mb-4">
          <MapPin size={16} className="mt-0.5 text-blue-500 shrink-0" />
          <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">{leak.address}</h3>
        </div>

        <div className="mt-auto">
          <div className="flex items-center justify-between text-xs text-gray-500 font-medium mb-4">
            <div className="flex items-center gap-1">
              <Clock size={14} className="text-gray-400" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
              <Droplets size={14} />
              <span>{leak.waterLossRate?.toLocaleString() || 0} L/hr</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpvote?.();
              }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors font-semibold"
            >
              <ThumbsUp size={16} />
              <span>{leak._count?.upvotes || 0}</span>
            </button>
            
            <button className="text-sm text-blue-600 font-bold hover:underline">
              Details →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
