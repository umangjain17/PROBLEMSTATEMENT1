import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X, Ban, Trash2 } from 'lucide-react';

interface RejectConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  requesterName: string;
  listingTitle?: string;
  isLoading?: boolean;
}

export const RejectConfirmModal: React.FC<RejectConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  requesterName,
  listingTitle,
  isLoading = false,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isLoading ? undefined : onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative z-10 bg-[#111A2E] rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-700/90 overflow-hidden text-slate-100"
          >
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-rose-500/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Close Button */}
            <button
              id="btn-close-reject-modal"
              disabled={isLoading}
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon & Title */}
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(244,63,94,0.35)]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-white">Decline Student Request?</h3>
                <p className="text-xs text-slate-400">Confirmation needed before updating request status</p>
              </div>
            </div>

            {/* Request Summary Box */}
            <div className="p-3.5 bg-[#0B1220] rounded-2xl border border-slate-800 text-xs space-y-1.5 mb-5 shadow-inner">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Student:</span>
                <span className="font-extrabold text-white">{requesterName}</span>
              </div>
              {listingTitle && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-400 shrink-0">Resource:</span>
                  <span className="font-semibold text-teal-300 truncate text-right max-w-[70%]">
                    {listingTitle}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Are you sure you want to reject this request? The student will see that their request was declined, and you will still be able to accept requests from other peers.
            </p>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                id="btn-cancel-reject-request"
                disabled={isLoading}
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
              >
                Keep Request
              </button>
              <button
                id="btn-confirm-reject-request"
                disabled={isLoading}
                type="button"
                onClick={onConfirm}
                className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white text-xs font-black rounded-xl shadow-[0_0_16px_rgba(244,63,94,0.4)] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Declining...</span>
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Yes, Decline Request</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
