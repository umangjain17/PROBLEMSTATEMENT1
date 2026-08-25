import React from 'react';
import { CheckCircle2, Clock, XCircle, Tag } from 'lucide-react';
import { ListingStatus, RequestStatus } from '../types.js';

interface StatusBadgeProps {
  status: ListingStatus | RequestStatus;
  type?: 'listing' | 'request';
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'listing',
  size = 'md',
}) => {
  const getBadgeDetails = () => {
    if (type === 'listing') {
      switch (status) {
        case 'available':
          return {
            label: 'Available',
            icon: Tag,
            className: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.15)]',
            dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]',
          };
        case 'requested':
          return {
            label: 'Pending Requests',
            icon: Clock,
            className: 'bg-amber-950/70 text-amber-300 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.15)]',
            dot: 'bg-amber-400 shadow-[0_0_6px_rgba(251,146,60,0.8)]',
          };
        case 'accepted':
          return {
            label: 'Accepted & Closed',
            icon: CheckCircle2,
            className: 'bg-slate-800/80 text-slate-300 border-slate-700',
            dot: 'bg-slate-400',
          };
        default:
          return {
            label: status,
            icon: Tag,
            className: 'bg-slate-800/80 text-slate-300 border-slate-700',
            dot: 'bg-slate-400',
          };
      }
    } else {
      // Request Status
      switch (status) {
        case 'pending':
          return {
            label: 'Pending Owner Review',
            icon: Clock,
            className: 'bg-amber-950/70 text-amber-300 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.15)]',
            dot: 'bg-amber-400 shadow-[0_0_6px_rgba(251,146,60,0.8)]',
          };
        case 'accepted':
          return {
            label: 'Accepted by Owner',
            icon: CheckCircle2,
            className: 'bg-emerald-950/80 text-emerald-300 border-emerald-400/60 ring-1 ring-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
            dot: 'bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.9)]',
          };
        case 'rejected':
          return {
            label: 'Not Accepted',
            icon: XCircle,
            className: 'bg-slate-800/80 text-slate-400 border-slate-700',
            dot: 'bg-slate-500',
          };
        default:
          return {
            label: status,
            icon: Clock,
            className: 'bg-slate-800/80 text-slate-300 border-slate-700',
            dot: 'bg-slate-400',
          };
      }
    }
  };

  const { label, icon: IconComponent, className, dot } = getBadgeDetails();

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1.5 font-bold',
    md: 'text-xs px-3 py-1 gap-1.5 font-bold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-extrabold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      id={`status-badge-${status}`}
      className={`inline-flex items-center rounded-xl border whitespace-nowrap backdrop-blur-xs transition-all ${className} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot} shrink-0`} />
      <IconComponent className={`${iconSizes[size]} shrink-0`} />
      <span>{label}</span>
    </span>
  );
};
