import React, { useState, useEffect } from 'react';
import { 
  Send, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  GraduationCap, 
  Calendar, 
  MessageSquare, 
  Compass, 
  RefreshCw, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { ExchangeRequest, CategoryType } from '../types.js';
import { api } from '../services/api.js';
import { CategoryBadge } from './CategoryBadge.js';
import { StatusBadge } from './StatusBadge.js';

interface EnrichedRequest extends ExchangeRequest {
  listing_status: string;
  owner_name: string;
  owner_college_id: string;
  listing_description: string;
}

interface MyRequestsViewProps {
  onBrowseClick: () => void;
  onRefreshStats?: () => void;
}

export const MyRequestsView: React.FC<MyRequestsViewProps> = ({
  onBrowseClick,
  onRefreshStats,
}) => {
  const [requests, setRequests] = useState<EnrichedRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'accepted' | 'pending' | 'rejected'>('all');

  const fetchMyRequests = async () => {
    try {
      setIsLoading(true);
      const res = await api.getMyRequests();
      setRequests(res.requests as EnrichedRequest[]);
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      setError(err.message || 'Failed to load your requests.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const filteredRequests = requests.filter((r) => {
    if (statusFilter === 'accepted') return r.status === 'accepted';
    if (statusFilter === 'pending') return r.status === 'pending';
    if (statusFilter === 'rejected') return r.status === 'rejected';
    return true;
  });

  const acceptedCount = requests.filter((r) => r.status === 'accepted').length;
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111A2E] p-6 rounded-2xl shadow-xl border border-slate-800 text-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/30 shadow-[0_0_12px_rgba(20,184,166,0.3)]">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">My Sent Requests</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Track real-time status updates on resources, tutoring, and notes you requested.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-refresh-my-requests"
            onClick={fetchMyRequests}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl border border-slate-700/80 active:scale-90 transition-all cursor-pointer"
            title="Refresh requests"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            id="btn-browse-from-requests"
            onClick={onBrowseClick}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Browse More Resources</span>
          </button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-rose-950/70 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-300 font-semibold"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(20,184,166,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          All Requests ({requests.length})
        </button>
        <button
          onClick={() => setStatusFilter('accepted')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            statusFilter === 'accepted'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <span>Accepted</span>
          {acceptedCount > 0 && (
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              statusFilter === 'accepted' ? 'bg-slate-950 text-emerald-400' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
            }`}>
              {acceptedCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            statusFilter === 'pending'
              ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <span>Pending</span>
          {pendingCount > 0 && (
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              statusFilter === 'pending' ? 'bg-slate-950 text-amber-400' : 'bg-amber-950 text-amber-300 border border-amber-500/40'
            }`}>
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all active:scale-95 cursor-pointer ${
            statusFilter === 'rejected'
              ? 'bg-slate-700 text-white shadow-xs'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          Declined ({requests.filter((r) => r.status === 'rejected').length})
        </button>
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-teal-400 border-t-transparent rounded-full animate-spin mx-auto shadow-[0_0_12px_rgba(45,212,191,0.5)]" />
          <p className="text-xs text-slate-400 font-medium">Loading your requests and exchange statuses...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-[#111A2E] rounded-3xl p-10 sm:p-12 text-center border border-slate-800 space-y-4 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle background glow */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Graphic Icon */}
          <div className="w-16 h-16 rounded-2xl bg-[#0B1220] border border-slate-800 flex items-center justify-center mx-auto text-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.2)] relative z-10">
            {statusFilter === 'accepted' ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            ) : statusFilter === 'pending' ? (
              <Clock className="w-8 h-8 text-amber-400" />
            ) : statusFilter === 'rejected' ? (
              <XCircle className="w-8 h-8 text-slate-400" />
            ) : (
              <Send className="w-8 h-8 text-teal-400" />
            )}
          </div>

          <div className="max-w-md mx-auto space-y-1.5 relative z-10">
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              {statusFilter === 'accepted'
                ? 'No accepted requests yet'
                : statusFilter === 'pending'
                ? 'No pending requests'
                : statusFilter === 'rejected'
                ? 'No declined requests'
                : 'You haven’t requested any resources yet'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {statusFilter === 'accepted'
                ? 'When a resource owner accepts your exchange request, it will appear here with full confirmation.'
                : statusFilter === 'pending'
                ? 'You do not have any requests currently awaiting decision from resource owners.'
                : statusFilter === 'rejected'
                ? 'None of your requests have been declined.'
                : 'Browse textbooks, notes, tutoring skills, and items offered by classmates and send a request!'}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 relative z-10">
            {statusFilter !== 'all' && (
              <button
                id="btn-view-all-my-requests"
                onClick={() => setStatusFilter('all')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all cursor-pointer"
              >
                <span>View All Requests ({requests.length})</span>
              </button>
            )}
            <button
              id="btn-explore-empty-requests"
              onClick={onBrowseClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Campus Listings</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => {
            const isAccepted = request.status === 'accepted';
            const isPending = request.status === 'pending';
            const isRejected = request.status === 'rejected';

            return (
              <div
                key={request.id}
                id={`my-request-${request.id}`}
                className={`bg-[#111A2E] rounded-2xl border transition-all overflow-hidden shadow-xl text-slate-100 ${
                  isAccepted
                    ? 'border-emerald-500/50 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                    : isRejected
                    ? 'border-slate-800 opacity-60'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Accepted Success Banner */}
                {isAccepted && (
                  <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-5 py-3 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                      <span>🎉 Request Accepted! Your exchange request was approved by the owner.</span>
                    </div>
                    <span className="text-[11px] font-black bg-slate-950/40 px-2.5 py-0.5 rounded-full text-emerald-200 border border-emerald-400/30">
                      Status Finalized
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={request.listing_category} size="sm" />
                        <StatusBadge status={request.status} type="request" size="sm" />
                        <span className="text-[11px] text-slate-400">
                          Requested {new Date(request.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-white">{request.listing_title}</h3>
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{request.listing_description}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-200 justify-start sm:justify-end">
                        <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
                        <span>Owner: {request.owner_name}</span>
                        <span className="font-mono text-teal-400/90 font-normal">({request.owner_college_id})</span>
                      </div>
                    </div>
                  </div>

                  {/* Message if sent */}
                  {request.message && (
                    <div className="flex items-start gap-2 bg-[#0B1220] p-3 rounded-xl border border-slate-800 text-xs text-slate-300 shadow-inner">
                      <MessageSquare className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-teal-300">Your note: </span>
                        <span>"{request.message}"</span>
                      </div>
                    </div>
                  )}

                  {/* Status update description */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    {isAccepted ? (
                      <p className="text-emerald-400 font-extrabold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Listing is marked Accepted. You can connect with {request.owner_name} on campus.</span>
                      </p>
                    ) : isPending ? (
                      <p className="text-amber-400 font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Awaiting decision from {request.owner_name}. You will see the update here when reviewed.</span>
                      </p>
                    ) : (
                      <p className="text-slate-500 flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>This request was not accepted or another student was selected.</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
