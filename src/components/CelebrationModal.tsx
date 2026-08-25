import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  recipientName?: string;
  listingTitle?: string;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  recipientName,
  listingTitle,
}) => {
  useEffect(() => {
    if (isOpen) {
      // Trigger multi-angle celebratory campus confetti burst
      const count = 200;
      const defaults = {
        origin: { y: 0.7 },
        zIndex: 9999,
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
        colors: ['#0d9488', '#f97316', '#3b82f6', '#10b981'],
      });
      fire(0.2, {
        spread: 60,
        colors: ['#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899'],
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
        colors: ['#14b8a6', '#fb923c', '#6366f1'],
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });

      // Auto dismiss timer after 3.2 seconds if not manually clicked
      const timer = setTimeout(() => {
        onClose();
      }, 3600);

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -20 }}
            transition={{ type: 'spring', damping: 22, stiffness: 300 }}
            className="relative z-10 bg-[#111A2E] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-700/80 text-center overflow-hidden text-slate-100"
          >
            {/* Background Glow */}
            <div className="absolute -top-16 -left-16 w-36 h-36 bg-teal-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-orange-500/20 rounded-full blur-2xl pointer-events-none" />

            {/* Self-drawing Animated SVG Checkmark */}
            <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 14, stiffness: 200, delay: 0.1 }}
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 opacity-20 animate-ping"
              />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 16, stiffness: 220, delay: 0.15 }}
                className="w-18 h-18 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-400 flex items-center justify-center shadow-[0_0_24px_rgba(20,184,166,0.5)] text-slate-950"
              >
                <svg
                  className="w-10 h-10 text-slate-950"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3.5}
                >
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, ease: 'easeOut', delay: 0.25 }}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </motion.div>
            </div>

            {/* Title & Description */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-2"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 text-xs font-extrabold border border-emerald-500/40">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Exchange Confirmed</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
                {subtitle}
              </p>

              {(recipientName || listingTitle) && (
                <div className="mt-4 p-3.5 bg-[#0B1220] rounded-2xl border border-slate-800 text-left text-xs space-y-1.5">
                  {listingTitle && (
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Resource:</span>
                      <span className="font-semibold text-white text-right truncate max-w-[65%]">
                        {listingTitle}
                      </span>
                    </div>
                  )}
                  {recipientName && (
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Accepted Student:</span>
                      <span className="font-bold text-teal-400">{recipientName}</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>

            {/* Action Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6"
            >
              <button
                onClick={onClose}
                className="w-full py-3 px-4 bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_16px_rgba(20,184,166,0.35)] active:scale-95 transition-all cursor-pointer"
              >
                Awesome, Continue
              </button>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
