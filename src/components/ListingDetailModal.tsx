import React, { useState } from 'react';
import { X, User, GraduationCap, Calendar, Send, CheckCircle2, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Listing } from '../types.js';
import { CategoryBadge } from './CategoryBadge.js';
import { StatusBadge } from './StatusBadge.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

interface ListingDetailModalProps {
  listing: (Listing & { is_owner?: boolean; user_request_status?: string | null; user_request_id?: string | null }) | null;
  onClose: () => void;
  onRequestSuccess?: () => void;
  onNavigateToMyListings?: () => void;
  onNavigateToMyRequests?: () => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  onClose,
  onRequestSuccess,
  onNavigateToMyListings,
  onNavigateToMyRequests,
}) => {
  const { user, openAuthModal } = useAuth();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!listing) return null;

  const isOwner = user?.id === listing.owner_id;
  const isAccepted = listing.status === 'accepted';
  const hasRequested = Boolean(listing.user_request_status);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await api.createRequest(listing.id, message);
      setSuccess(res.message || 'Request successfully sent to the listing owner!');
      if (onRequestSuccess) {
        onRequestSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Modal Dialog with Spring Animation */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 320 }}
        id="listing-detail-modal"
        className="relative bg-[#111A2E] w-full max-w-xl rounded-3xl shadow-2xl border border-slate-700/80 overflow-hidden z-10 max-h-[90vh] flex flex-col text-slate-100"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#0E1524]">
          <div className="flex items-center gap-2">
            <CategoryBadge category={listing.category} size="md" />
            <StatusBadge status={listing.status} type="listing" size="sm" />
          </div>
          <button
            id="btn-close-detail-modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl active:scale-90 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Title */}
          <div>
            <h2 className="text-xl font-extrabold text-white leading-snug">{listing.title}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
                <span>Posted by {listing.owner_name}</span>
                <span className="font-mono text-teal-400/90">({listing.owner_college_id})</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatDate(listing.created_at)}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-[#0B1220] rounded-2xl p-4 border border-slate-800">
            <p className="text-[11px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">Description & Details</p>
            <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* Error Notice */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-300 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Notice */}
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 space-y-2 text-emerald-200"
            >
              <div className="flex items-start gap-2.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{success}</span>
              </div>
              <p className="text-xs text-emerald-300/90 pl-6.5">
                The listing owner has been notified and can review your request in their My Listings dashboard.
              </p>
              {onNavigateToMyRequests && (
                <div className="pl-6.5 pt-1">
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToMyRequests();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 hover:text-teal-200 underline underline-offset-2 active:scale-95 transition-all cursor-pointer"
                  >
                    View in My Requests <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Action Zone */}
          {!success && (
            <div className="pt-2">
              {isOwner ? (
                <div className="p-4 rounded-2xl bg-teal-950/60 border border-teal-500/40 text-teal-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-teal-300">This is your listing</p>
                    <p className="text-xs text-teal-200/90">You can manage incoming student requests on your My Listings page.</p>
                  </div>
                  {onNavigateToMyListings && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToMyListings();
                      }}
                      className="px-3.5 py-1.5 text-xs font-extrabold bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 rounded-xl shadow-[0_0_12px_rgba(20,184,166,0.3)] active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                    >
                      Manage Requests
                    </button>
                  )}
                </div>
              ) : isAccepted ? (
                <div className="p-4 rounded-2xl bg-[#0B1220] border border-slate-800 text-slate-300">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Listing Accepted & Closed</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    This exchange has been finalized with another student. No further requests can be accepted.
                  </p>
                </div>
              ) : hasRequested ? (
                <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-300">You have requested this item</span>
                    <StatusBadge status={listing.user_request_status as any} type="request" size="sm" />
                  </div>
                  <p className="text-xs text-amber-200/90">
                    Your request is waiting for review by {listing.owner_name}. Check the status anytime in your My Requests tab.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRequest} className="space-y-3">
                  <div>
                    <label htmlFor="req-message-input" className="block text-xs font-extrabold text-slate-300 mb-1">
                      Optional note or proposed time/location to {listing.owner_name}:
                    </label>
                    <textarea
                      id="req-message-input"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Hi! I'm interested in this, can meet near library or science block tomorrow."
                      className="w-full text-xs px-3 py-2 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                    />
                  </div>

                  <button
                    id="btn-submit-request"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 active:scale-95 disabled:opacity-50 shadow-[0_0_16px_rgba(245,158,11,0.4)] transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending Request...' : 'Request This'}</span>
                  </button>
                  {!user && (
                    <p className="text-center text-[11px] text-slate-400 font-medium">
                      You will be asked to log in or register before your request is sent.
                    </p>
                  )}
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#0E1524] border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl active:scale-95 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
