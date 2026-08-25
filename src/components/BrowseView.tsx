import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  GraduationCap, 
  Calendar, 
  Users, 
  PlusCircle, 
  RefreshCw, 
  ArrowRight, 
  CheckCircle2, 
  SlidersHorizontal,
  Gift,
  Sparkles,
  BookOpen,
  ArrowUpDown,
  SearchX,
  RotateCcw,
  PackageOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Listing, CategoryType } from '../types.js';
import { api } from '../services/api.js';
import { CategoryBadge } from './CategoryBadge.js';
import { StatusBadge } from './StatusBadge.js';
import { ListingDetailModal } from './ListingDetailModal.js';
import { useAuth } from '../context/AuthContext.js';

interface BrowseViewProps {
  onPublishClick: () => void;
  onNavigateToMyListings?: () => void;
  onNavigateToMyRequests?: () => void;
  onRefreshStats?: () => void;
}

const CATEGORY_TABS: { id: string; label: string; icon?: any; color?: string }[] = [
  { id: 'All', label: 'All Resources' },
  { id: 'Give Away', label: 'Give Away', icon: Gift, color: 'text-emerald-500' },
  { id: 'Exchange', label: 'Exchange', icon: RefreshCw, color: 'text-orange-500' },
  { id: 'Teach a Skill', label: 'Teach a Skill', icon: Sparkles, color: 'text-purple-500' },
  { id: 'Share Notes', label: 'Share Notes', icon: BookOpen, color: 'text-sky-500' },
];

export const BrowseView: React.FC<BrowseViewProps> = ({
  onPublishClick,
  onNavigateToMyListings,
  onNavigateToMyRequests,
  onRefreshStats,
}) => {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  const fetchListings = async () => {
    try {
      setIsLoading(true);
      const res = await api.getListings({
        category: selectedCategory,
        search: searchQuery,
        status: statusFilter,
      });
      setListings(res.listings);
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error('Error fetching listings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  const handleSelectListing = async (id: string) => {
    try {
      const res = await api.getListing(id);
      setSelectedListing(res.listing);
    } catch (err) {
      console.error('Error fetching listing details:', err);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setStatusFilter('All');
  };

  const isFiltering = searchQuery.trim() !== '' || selectedCategory !== 'All' || statusFilter !== 'All';

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-7">
      {/* Flashy & Vibrant Hero Section with Soft Moving Ambient Light */}
      <div className="relative rounded-3xl p-6 sm:p-10 lg:p-12 overflow-hidden bg-gradient-to-br from-[#0F1D38] via-[#0E1628] to-[#0A0F1D] border border-teal-500/30 shadow-2xl shadow-teal-950/30">
        {/* Soft moving animated ambient glowing orbs */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            x: [0, 25, 0],
            y: [0, -20, 0],
            opacity: [0.35, 0.55, 0.35],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-teal-400/25 via-cyan-500/20 to-transparent blur-3xl pointer-events-none"
        />

        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -30, 0],
            y: [0, 25, 0],
            opacity: [0.25, 0.45, 0.25],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.5,
          }}
          className="absolute -bottom-16 left-1/4 w-96 h-96 rounded-full bg-gradient-to-tr from-amber-500/20 via-orange-600/15 to-purple-600/15 blur-3xl pointer-events-none"
        />

        <motion.div
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scale: [0.9, 1.1, 0.9],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none"
        />

        {/* Content */}
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-400/30 text-xs font-extrabold backdrop-blur-md shadow-[0_0_12px_rgba(45,212,191,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Campus Resource & Skill Network</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Exchange books, notes, and skills{' '}
            <span className="bg-gradient-to-r from-teal-300 via-cyan-200 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(20,184,166,0.3)]">
              within your campus.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-medium">
            Connect directly with verified students to share surplus textbooks, trade handwritten study guides, and discover peer skill tutoring with zero fees.
          </p>

          {/* Interactive Feature Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs font-semibold text-slate-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Student Verified</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs font-semibold text-slate-200">
              <RefreshCw className="w-3.5 h-3.5 text-orange-400" />
              <span>Direct Peer Swaps</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Skills & Notes</span>
            </span>
          </div>

          {/* CTA Buttons with Glow */}
          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <button
              id="btn-hero-publish"
              onClick={onPublishClick}
              className="inline-flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] active:scale-95 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Publish Listing</span>
            </button>

            <button
              onClick={() => {
                setSelectedCategory('Give Away');
              }}
              className="inline-flex items-center gap-2 px-4.5 py-3 bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 text-xs sm:text-sm font-bold rounded-xl backdrop-blur-md border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)] active:scale-95 transition-all cursor-pointer"
            >
              <Gift className="w-4 h-4 text-emerald-400" />
              <span>Browse Free Giveaways</span>
            </button>

            <button
              onClick={() => {
                setSelectedCategory('Share Notes');
              }}
              className="inline-flex items-center gap-2 px-4.5 py-3 bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 text-xs sm:text-sm font-bold rounded-xl backdrop-blur-md border border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.2)] active:scale-95 transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Study Notes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls (Dark Glass Container) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="bg-[#111A2E]/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="w-full md:max-w-md relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              id="input-search-listings"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search textbooks, notes, skills, or student..."
              className="w-full text-xs sm:text-sm pl-10 pr-22 py-2.5 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-3.5 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-bold rounded-lg shadow-[0_0_10px_rgba(20,184,166,0.3)] active:scale-95 transition-all cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Status filter dropdown & refresh */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="select-status-filter" className="text-xs font-bold text-slate-400 whitespace-nowrap">
                Status:
              </label>
              <select
                id="select-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs font-bold px-3 py-2 bg-[#0B1220] text-slate-200 border border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-colors cursor-pointer shadow-inner"
              >
                <option value="All">All Statuses</option>
                <option value="available">Available</option>
                <option value="requested">Pending Requests</option>
                <option value="accepted">Accepted / Closed</option>
              </select>
            </div>

            <button
              id="btn-refresh-browse"
              onClick={fetchListings}
              className="p-2 text-slate-300 hover:text-teal-300 hover:bg-teal-950/60 rounded-xl border border-slate-700/80 active:scale-90 transition-all cursor-pointer shadow-inner"
              title="Refresh listings"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Category Pill Tabs with Vibrant Saturated Colors */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 no-scrollbar border-t border-slate-800">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 shrink-0 mr-1">
            Category:
          </span>
          {CATEGORY_TABS.map((tab) => {
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                id={`cat-filter-${tab.id.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-xl whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
                  isSelected
                    ? tab.id === 'Give Away'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.3)]'
                      : tab.id === 'Exchange'
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-400 shadow-[0_0_14px_rgba(249,115,22,0.3)]'
                      : tab.id === 'Teach a Skill'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-400 shadow-[0_0_14px_rgba(168,85,247,0.3)]'
                      : tab.id === 'Share Notes'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.3)]'
                      : 'bg-teal-500/20 text-teal-300 border border-teal-400 shadow-[0_0_14px_rgba(20,184,166,0.3)]'
                    : 'bg-[#0B1220] text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Listings Grid with Loading Skeletons & Elevated Dark Glass Cards */}
      {isLoading ? (
        <div className="space-y-6">
          {/* Subtle loading pulse bar */}
          <div className="flex items-center justify-center gap-2.5 py-2 text-xs font-semibold text-teal-300">
            <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
            <span>Discovering campus listings...</span>
          </div>

          {/* 6 Skeleton Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={`browse-skeleton-${i}`}
                className="bg-[#121B2F] rounded-2xl border border-slate-800/80 p-5 space-y-4 shadow-lg overflow-hidden relative animate-pulse"
              >
                {/* Header pills skeleton */}
                <div className="flex items-center justify-between">
                  <div className="h-5 w-24 bg-slate-800/90 rounded-full" />
                  <div className="h-5 w-18 bg-slate-800/70 rounded-full" />
                </div>

                {/* Title skeleton */}
                <div className="space-y-2 pt-1">
                  <div className="h-5 w-4/5 bg-slate-800/90 rounded-lg" />
                  <div className="h-5 w-3/5 bg-slate-800/70 rounded-lg" />
                </div>

                {/* Description lines skeleton */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-3 w-full bg-slate-800/60 rounded" />
                  <div className="h-3 w-11/12 bg-slate-800/60 rounded" />
                  <div className="h-3 w-3/4 bg-slate-800/60 rounded" />
                </div>

                {/* Footer bar skeleton */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="h-4 w-28 bg-slate-800/80 rounded" />
                  <div className="h-4 w-20 bg-slate-800/70 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : listings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-[#111A2E] rounded-3xl p-10 sm:p-14 text-center border border-slate-800 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle background glow */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Graphic Illustration */}
          <div className="relative w-20 h-20 mx-auto mb-5">
            <div className="w-20 h-20 rounded-3xl bg-[#0B1220] border border-slate-800/90 flex items-center justify-center text-teal-400 shadow-[0_0_24px_rgba(20,184,166,0.2)]">
              {isFiltering ? (
                <SearchX className="w-10 h-10 text-amber-400" />
              ) : (
                <PackageOpen className="w-10 h-10 text-teal-400" />
              )}
            </div>
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg border-2 border-[#111A2E]"
            >
              <Sparkles className="w-3 h-3 stroke-[2.5]" />
            </motion.div>
          </div>

          <div className="max-w-md mx-auto space-y-2 relative z-10">
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              {isFiltering
                ? 'No matching campus listings found'
                : 'No listings posted on campus yet'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {isFiltering ? (
                <>
                  No results found matching{' '}
                  {searchQuery && <span className="text-teal-300 font-semibold">"{searchQuery}"</span>}
                  {searchQuery && selectedCategory !== 'All' && ' in '}
                  {selectedCategory !== 'All' && (
                    <span className="text-amber-300 font-semibold">{selectedCategory}</span>
                  )}
                  {statusFilter !== 'All' && (
                    <span> with status <span className="text-cyan-300 font-semibold">{statusFilter}</span></span>
                  )}
                  . Try broadening your keywords or resetting filters.
                </>
              ) : (
                'Be the first student to publish a textbook, lecture notes, study guide, or offer peer tutoring.'
              )}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 relative z-10">
            {isFiltering && (
              <button
                id="btn-reset-filters-empty-state"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            )}
            <button
              id="btn-publish-empty-state"
              onClick={onPublishClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Publish a Listing</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item, index) => {
            const isAccepted = item.status === 'accepted';
            const isOwner = user?.id === item.owner_id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4), ease: 'easeOut' }}
                id={`listing-card-${item.id}`}
                onClick={() => handleSelectListing(item.id)}
                className={`bg-[#121B2F] rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-teal-950/40 hover:-translate-y-1.5 hover:scale-[1.02] group ${
                  isAccepted
                    ? 'border-slate-800/80 bg-[#0E1524]/60 opacity-80'
                    : 'border-slate-800/90 hover:border-teal-400/60 hover:bg-[#152037]'
                }`}
              >
                <div className="p-5 space-y-3.5">
                  {/* Category & Status Bar */}
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={item.category} size="sm" />
                    <StatusBadge status={item.status} type="listing" size="sm" />
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-base font-extrabold text-white group-hover:text-teal-300 transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 pt-3.5 border-t border-slate-800/80 bg-[#0F1728]/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold truncate max-w-[60%]">
                    <GraduationCap className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span className="truncate">{item.owner_name}</span>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      ({item.owner_college_id})
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-teal-300 font-bold group-hover:translate-x-1 group-hover:text-amber-300 transition-all shrink-0">
                    <span>{isAccepted ? 'View Details' : 'Request This'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Listing Detail Modal */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onRequestSuccess={() => {
            fetchListings();
            if (onRefreshStats) onRefreshStats();
          }}
          onNavigateToMyListings={onNavigateToMyListings}
          onNavigateToMyRequests={onNavigateToMyRequests}
        />
      )}
    </div>
  );
};
