import React, { useState, useEffect } from 'react';
import { 
  PackageCheck, 
  PlusCircle, 
  Check, 
  X, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  GraduationCap, 
  MessageSquare, 
  Calendar,
  Sparkles,
  RefreshCw,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ListingWithRequests } from '../types.js';
import { api } from '../services/api.js';
import { CategoryBadge } from './CategoryBadge.js';
import { StatusBadge } from './StatusBadge.js';
import { CelebrationModal } from './CelebrationModal.js';
import { RejectConfirmModal } from './RejectConfirmModal.js';

interface MyListingsViewProps {
  onPublishClick: () => void;
  onRefreshStats?: () => void;
}

export const MyListingsView: React.FC<MyListingsViewProps> = ({
  onPublishClick,
  onRefreshStats,
}) => {
  const [listings, setListings] = useState<ListingWithRequests[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending-requests' | 'accepted'>('all');
  
  // Celebratory modal state
  const [celebrationData, setCelebrationData] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    recipientName: string;
    listingTitle: string;
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    recipientName: '',
    listingTitle: '',
  });

  // Rejection Confirmation Modal state
  const [rejectConfirmData, setRejectConfirmData] = useState<{
    isOpen: boolean;
    requestId: string;
    requesterName: string;
    listingTitle: string;
  } | null>(null);

  const fetchMyListings = async () => {
    try {
      setIsLoading(true);
      const res = await api.getMyListings();
      setListings(res.listings);
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load your listings.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleAcceptRequest = async (requestId: string, listingTitle: string, requesterName: string) => {
    setActionLoadingId(requestId);
    setFeedback(null);
    try {
      await api.acceptRequest(requestId);

      // Trigger the celebratory checkmark & confetti animation
      setCelebrationData({
        isOpen: true,
        title: 'Exchange Accepted!',
        subtitle: `You successfully accepted ${requesterName}'s request. This listing is now marked Accepted.`,
        recipientName: requesterName,
        listingTitle: listingTitle,
      });

      setFeedback({
        type: 'success',
        message: `Accepted request from ${requesterName} for "${listingTitle}". Listing marked as Accepted.`,
      });
      await fetchMyListings();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to accept request.' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectRequest = async (requestId: string, requesterName: string) => {
    setActionLoadingId(requestId);
    setFeedback(null);
    try {
      await api.rejectRequest(requestId);
      setFeedback({
        type: 'success',
        message: `Declined request from ${requesterName}.`,
      });
      await fetchMyListings();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to reject request.' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectConfirmData) return;
    await handleRejectRequest(rejectConfirmData.requestId, rejectConfirmData.requesterName);
    setRejectConfirmData(null);
  };

  const handleDeleteListing = async (listingId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to remove "${title}"?`)) return;
    try {
      await api.deleteListing(listingId);
      setFeedback({ type: 'success', message: `Listing "${title}" removed.` });
      await fetchMyListings();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete listing.' });
    }
  };

  const filteredListings = listings.filter((l) => {
    if (activeFilter === 'pending-requests') {
      return l.requests.some((r) => r.status === 'pending');
    }
    if (activeFilter === 'accepted') {
      return l.status === 'accepted';
    }
    return true;
  });

  const totalPendingRequests = listings.reduce(
    (acc, l) => acc + l.requests.filter((r) => r.status === 'pending').length,
    0
  );

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111A2E] p-6 rounded-2xl shadow-xl border border-slate-800 text-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/30 shadow-[0_0_12px_rgba(20,184,166,0.3)]">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">My Campus Listings</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Review and accept student requests for your posted resources, skills, and notes.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-refresh-my-listings"
            onClick={fetchMyListings}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl border border-slate-700/80 active:scale-90 transition-all cursor-pointer"
            title="Refresh listings"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            id="btn-add-from-my-listings"
            onClick={onPublishClick}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Listing</span>
          </button>
        </div>
      </div>

      {/* Feedback message */}
      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl flex items-start gap-3 text-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-500/40'
              : 'bg-rose-950/70 text-rose-200 border border-rose-500/40'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span className="font-semibold">{feedback.message}</span>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(20,184,166,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          All Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveFilter('pending-requests')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            activeFilter === 'pending-requests'
              ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <span>Pending Decisions</span>
          {totalPendingRequests > 0 && (
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              activeFilter === 'pending-requests' ? 'bg-slate-950 text-amber-400' : 'bg-amber-950 text-amber-300 border border-amber-500/40'
            }`}>
              {totalPendingRequests}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveFilter('accepted')}
          className={`px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            activeFilter === 'accepted'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          Accepted & Completed ({listings.filter((l) => l.status === 'accepted').length})
        </button>
      </div>

      {/* Listings List */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-teal-400 border-t-transparent rounded-full animate-spin mx-auto shadow-[0_0_12px_rgba(45,212,191,0.5)]" />
          <p className="text-xs text-slate-400 font-medium">Loading your listings and student requests...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-[#111A2E] rounded-3xl p-10 sm:p-12 text-center border border-slate-800 space-y-4 shadow-2xl relative overflow-hidden"
        >
          {/* Background subtle glow */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Graphic Icon */}
          <div className="w-16 h-16 rounded-2xl bg-[#0B1220] border border-slate-800 flex items-center justify-center mx-auto text-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.2)] relative z-10">
            {activeFilter === 'pending-requests' ? (
              <Clock className="w-8 h-8 text-amber-400" />
            ) : activeFilter === 'accepted' ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            ) : (
              <PackageCheck className="w-8 h-8 text-teal-400" />
            )}
          </div>

          <div className="max-w-md mx-auto space-y-1.5 relative z-10">
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              {activeFilter === 'pending-requests'
                ? 'No pending requests to review'
                : activeFilter === 'accepted'
                ? 'No accepted exchanges yet'
                : 'You have not published any listings yet'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {activeFilter === 'pending-requests'
                ? 'All incoming exchange requests are reviewed. Check back when peers submit new requests.'
                : activeFilter === 'accepted'
                ? 'When you accept an exchange with a classmate, the finalized listing will appear here.'
                : 'Have extra textbooks, lecture notes, calculators, or skills to teach? Share them with classmates on RExchange.'}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 relative z-10">
            {activeFilter !== 'all' && (
              <button
                id="btn-view-all-my-listings"
                onClick={() => setActiveFilter('all')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all cursor-pointer"
              >
                <span>View All Listings ({listings.length})</span>
              </button>
            )}
            <button
              id="btn-publish-from-empty-listings"
              onClick={onPublishClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Publish a Listing</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {filteredListings.map((listing) => {
            const isListingAccepted = listing.status === 'accepted';
            const pendingReqs = listing.requests.filter((r) => r.status === 'pending');
            const acceptedReq = listing.requests.find((r) => r.status === 'accepted');

            return (
              <div
                key={listing.id}
                id={`my-listing-${listing.id}`}
                className="bg-[#111A2E] rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl hover:border-slate-700 transition-all text-slate-100"
              >
                {/* Listing Header */}
                <div className="p-5 border-b border-slate-800/80 bg-[#0E1524] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryBadge category={listing.category} size="sm" />
                      <StatusBadge status={listing.status} type="listing" size="sm" />
                      <span className="text-[11px] text-slate-400">
                        Posted {new Date(listing.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white">{listing.title}</h3>
                    <p className="text-xs text-slate-300 line-clamp-2">{listing.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isListingAccepted && (
                      <button
                        onClick={() => handleDeleteListing(listing.id, listing.title)}
                        className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-xl active:scale-90 transition-all cursor-pointer"
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Requests Section */}
                <div className="p-5 bg-[#111A2E]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-teal-400" />
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                        Student Requests ({listing.requests.length})
                      </h4>
                    </div>
                    {isListingAccepted && acceptedReq && (
                      <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-950/70 px-2.5 py-1 rounded-lg border border-emerald-500/40 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Finalized with {acceptedReq.requester_name}</span>
                      </span>
                    )}
                  </div>

                  {listing.requests.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#0B1220] border border-slate-800 text-center">
                      <p className="text-xs text-slate-400">
                        No requests received yet for this listing. It is currently visible to students on the Browse page.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {listing.requests.map((request) => {
                        const isActionLoading = actionLoadingId === request.id;
                        const isThisAccepted = request.status === 'accepted';
                        const isThisRejected = request.status === 'rejected';
                        const isThisPending = request.status === 'pending';

                        return (
                          <div
                            key={request.id}
                            id={`request-item-${request.id}`}
                            className={`p-4 rounded-xl border transition-all ${
                              isThisAccepted
                                ? 'bg-emerald-950/60 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                : isThisRejected
                                ? 'bg-[#0B1220] border-slate-800/80 opacity-50'
                                : 'bg-[#0B1220] border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              {/* Requester Info */}
                              <div className="space-y-1 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                   <div className="flex items-center gap-1.5 font-extrabold text-xs text-white">
                                     <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
                                     <span>{request.requester_name}</span>
                                     <span className="font-mono text-teal-400/90 font-normal">({request.requester_college_id})</span>
                                   </div>
                                  <StatusBadge status={request.status} type="request" size="sm" />
                                  <span className="text-[11px] text-slate-400">
                                    {new Date(request.created_at).toLocaleDateString()}
                                  </span>
                                </div>

                                {request.message ? (
                                  <div className="flex items-start gap-1.5 text-xs text-slate-300 bg-[#0E172A] p-2.5 rounded-lg border border-slate-800 shadow-inner">
                                    <MessageSquare className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                                    <span>"{request.message}"</span>
                                  </div>
                                ) : (
                                  <p className="text-[11px] text-slate-500 italic">No custom note included.</p>
                                )}
                              </div>

                              {/* Actions with press animations */}
                              <div className="flex items-center gap-2 shrink-0">
                                {isThisPending && !isListingAccepted && (
                                  <>
                                    <button
                                      id={`btn-accept-${request.id}`}
                                      disabled={isActionLoading}
                                      onClick={() =>
                                        handleAcceptRequest(
                                          request.id,
                                          listing.title,
                                          request.requester_name
                                        )
                                      }
                                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 active:scale-95 text-slate-950 text-xs font-black rounded-xl shadow-[0_0_12px_rgba(16,185,129,0.35)] transition-all disabled:opacity-50 cursor-pointer"
                                      title="Accept this request and finalize the exchange"
                                    >
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                      <span>Accept</span>
                                    </button>
                                    <button
                                      id={`btn-reject-${request.id}`}
                                      disabled={isActionLoading}
                                      onClick={() =>
                                        setRejectConfirmData({
                                          isOpen: true,
                                          requestId: request.id,
                                          requesterName: request.requester_name,
                                          listingTitle: listing.title,
                                        })
                                      }
                                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 text-xs font-bold rounded-xl border border-slate-700 transition-all disabled:opacity-50 cursor-pointer"
                                      title="Decline this request"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {isThisAccepted && (
                                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/40">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    <span>Accepted Recipient</span>
                                  </div>
                                )}

                                {isThisRejected && (
                                  <span className="text-xs text-slate-500 italic">
                                    Declined
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Celebratory Acceptance Modal */}
      <CelebrationModal
        isOpen={celebrationData.isOpen}
        onClose={() => setCelebrationData((prev) => ({ ...prev, isOpen: false }))}
        title={celebrationData.title}
        subtitle={celebrationData.subtitle}
        recipientName={celebrationData.recipientName}
        listingTitle={celebrationData.listingTitle}
      />

      {/* Reject Request Confirmation Modal */}
      {rejectConfirmData && (
        <RejectConfirmModal
          isOpen={rejectConfirmData.isOpen}
          onClose={() => setRejectConfirmData(null)}
          onConfirm={handleConfirmReject}
          requesterName={rejectConfirmData.requesterName}
          listingTitle={rejectConfirmData.listingTitle}
          isLoading={actionLoadingId === rejectConfirmData.requestId}
        />
      )}
    </div>
  );
};
