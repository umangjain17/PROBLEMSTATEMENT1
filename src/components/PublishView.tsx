import React, { useState } from 'react';
import { PlusCircle, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Gift, RefreshCw, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { CategoryType } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import { CategoryBadge } from './CategoryBadge.js';

interface PublishViewProps {
  onSuccess: (newListingId: string) => void;
  onCancel: () => void;
}

const CATEGORIES: { value: CategoryType; label: string; icon: any; description: string; activeBg: string; activeBorder: string; activeText: string }[] = [
  {
    value: 'Give Away',
    label: 'Give Away',
    icon: Gift,
    description: 'Free items (textbooks, stationery, calculators, dorm essentials) you no longer need.',
    activeBg: 'bg-emerald-950/70',
    activeBorder: 'border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
    activeText: 'text-emerald-300',
  },
  {
    value: 'Exchange',
    label: 'Exchange',
    icon: RefreshCw,
    description: 'Barter or swap items (e.g. trading textbook for course equipment or other books).',
    activeBg: 'bg-orange-950/70',
    activeBorder: 'border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.25)]',
    activeText: 'text-orange-300',
  },
  {
    value: 'Teach a Skill',
    label: 'Teach a Skill',
    icon: Sparkles,
    description: 'Peer tutoring, coding mentorship, music lessons, language practice, or tool workshops.',
    activeBg: 'bg-purple-950/70',
    activeBorder: 'border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.25)]',
    activeText: 'text-purple-300',
  },
  {
    value: 'Share Notes',
    label: 'Share Notes',
    icon: BookOpen,
    description: 'Lecture notes, cheat sheets, exam study guides, formula sheets, and past lab manuals.',
    activeBg: 'bg-cyan-950/70',
    activeBorder: 'border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]',
    activeText: 'text-cyan-300',
  },
];

export const PublishView: React.FC<PublishViewProps> = ({ onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [category, setCategory] = useState<CategoryType>('Give Away');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a listing title.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a detailed description of what you are sharing or exchanging.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await api.createListing(category, title.trim(), description.trim());
      onSuccess(res.listing.id);
    } catch (err: any) {
      setError(err.message || 'Failed to publish listing.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-400 hover:text-teal-300 active:scale-95 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse</span>
        </button>
      </div>

      <div className="bg-[#111A2E] rounded-3xl shadow-2xl border border-slate-800 overflow-hidden text-slate-100">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#0F1D38] via-[#0E1628] to-[#0A0F1D] p-6 text-white relative overflow-hidden border-b border-slate-800">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 shadow-[0_0_12px_rgba(20,184,166,0.3)]">
              <PlusCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">Publish a Campus Listing</h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Share excess items, notes, or offer peer tutoring to students in your college community.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 flex items-start gap-2 text-xs text-rose-300 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Category selection */}
          <div>
            <label htmlFor="category-select" className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
              Select Category <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <select
                id="category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full text-xs sm:text-sm font-semibold px-4 py-2.5 bg-[#0B1220] text-slate-200 border border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 cursor-pointer shadow-inner"
              >
                <option value="Give Away">Give Away — (Free items, surplus resources)</option>
                <option value="Exchange">Exchange — (Trade, barter for another item/book)</option>
                <option value="Teach a Skill">Teach a Skill — (Peer tutoring, workshops, coding)</option>
                <option value="Share Notes">Share Notes — (Lecture notes, study guides, exam prep)</option>
              </select>
            </div>

            {/* Category Quick Chips preview with distinct neon colors */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`p-3 rounded-2xl border text-left active:scale-95 transition-all cursor-pointer ${
                      isSelected
                        ? cat.activeBorder + ' ' + cat.activeBg
                        : 'bg-[#0B1220] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <cat.icon
                        className={`w-3.5 h-3.5 ${
                          isSelected
                            ? cat.value === 'Give Away'
                              ? 'text-emerald-400'
                              : cat.value === 'Exchange'
                              ? 'text-orange-400'
                              : cat.value === 'Teach a Skill'
                              ? 'text-purple-400'
                              : 'text-cyan-400'
                            : 'text-slate-500'
                        }`}
                      />
                      <span
                        className={`text-xs font-bold ${
                          isSelected ? cat.activeText : 'text-slate-300'
                        }`}
                      >
                        {cat.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title input */}
          <div>
            <label htmlFor="listing-title-input" className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
              Listing Title <span className="text-amber-400">*</span>
            </label>
            <input
              id="listing-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Data Structures (CS201) Final Exam Comprehensive Notes"
              className="w-full text-xs sm:text-sm px-4 py-2.5 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
            />
            <p className="text-[11px] text-slate-400 mt-1">Be clear and specific so classmates can easily search and find it.</p>
          </div>

          {/* Description input */}
          <div>
            <label htmlFor="listing-desc-input" className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
              Description & Exchange Details <span className="text-amber-400">*</span>
            </label>
            <textarea
              id="listing-desc-input"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the item condition, topics covered in notes, skill format, or what you want in exchange..."
              className="w-full text-xs sm:text-sm px-4 py-2.5 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
            />
          </div>

          {/* Owner details pill */}
          <div className="p-3.5 bg-[#0B1220] rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Publishing as Student:</span>
            <span className="font-bold text-white">
              {user?.name} <span className="font-mono text-teal-400/90">({user?.college_id})</span>
            </span>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl active:scale-95 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-publish-listing"
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 active:scale-95 disabled:opacity-50 rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Publishing...' : 'Publish Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
