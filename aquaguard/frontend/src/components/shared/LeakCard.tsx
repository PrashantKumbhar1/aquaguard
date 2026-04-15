import React from 'react';
import { MapPin, Clock, Droplets, ThumbsUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface LeakCardProps {
  leak: {
    id: string;
    photoUrl: string;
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
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        <img
          src={`http://localhost:5000${leak.photoUrl}`}
          alt="Water Leak"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541888086925-0c770f612d99?q=80&w=800&auto=format&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border align-middle ${severityStyles[leak.severity]}`}>
            {leak.severity}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider align-middle ${statusStyles[leak.status]}`}>
            {leak.status.replace('_', ' ')}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 text-white">
           <div className="flex items-start gap-1.5">
             <MapPin size={14} className="mt-0.5 text-blue-300 shrink-0" />
             <p className="text-sm font-semibold line-clamp-1 drop-shadow-md">{leak.address}</p>
           </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between text-xs text-gray-500 font-medium mb-4">
          <div className="flex items-center gap-1">
            <Clock size={14} className="text-gray-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
            <Droplets size={14} />
            <span>{leak.waterLossRate?.toLocaleString() || 0} L/hr lost</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUpvote?.();
            }}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-lg transition-colors font-semibold"
          >
            <ThumbsUp size={16} />
            <span>{leak._count?.upvotes || 0} Upvotes</span>
          </button>
          
          <button className="text-sm text-primary-600 font-bold hover:underline">
            Details →
          </button>
        </div>
      </div>
    </div>
  );
};
