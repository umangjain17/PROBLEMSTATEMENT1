import React from 'react';
import { Gift, RefreshCw, Sparkles, BookOpen } from 'lucide-react';
import { CategoryType } from '../types.js';

interface CategoryBadgeProps {
  category: CategoryType | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  size = 'md',
  className = '',
}) => {
  const getCategoryConfig = (cat: string) => {
    switch (cat) {
      case 'Give Away':
        return {
          icon: Gift,
          bg: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.18)]',
          dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]',
          iconColor: 'text-emerald-400',
        };
      case 'Exchange':
        return {
          icon: RefreshCw,
          bg: 'bg-orange-950/70 text-orange-300 border-orange-500/40 shadow-[0_0_12px_rgba(249,115,22,0.18)]',
          dot: 'bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.8)]',
          iconColor: 'text-orange-400',
        };
      case 'Teach a Skill':
        return {
          icon: Sparkles,
          bg: 'bg-purple-950/70 text-purple-300 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.18)]',
          dot: 'bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.8)]',
          iconColor: 'text-purple-400',
        };
      case 'Share Notes':
        return {
          icon: BookOpen,
          bg: 'bg-cyan-950/70 text-cyan-300 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.18)]',
          dot: 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]',
          iconColor: 'text-cyan-400',
        };
      default:
        return {
          icon: Sparkles,
          bg: 'bg-slate-800/80 text-slate-300 border-slate-700',
          dot: 'bg-slate-400',
          iconColor: 'text-slate-400',
        };
    }
  };

  const config = getCategoryConfig(category);
  const IconComponent = config.icon;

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
      id={`cat-badge-${category.toLowerCase().replace(/\s+/g, '-')}`}
      className={`inline-flex items-center rounded-xl border backdrop-blur-xs whitespace-nowrap transition-all ${config.bg} ${sizeClasses[size]} ${className}`}
    >
      <IconComponent className={`${iconSizes[size]} ${config.iconColor} shrink-0`} />
      <span>{category}</span>
    </span>
  );
};
