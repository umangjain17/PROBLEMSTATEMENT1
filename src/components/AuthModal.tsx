import React, { useState } from 'react';
import { X, LogIn, UserPlus, GraduationCap, Mail, Lock, User, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext.js';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, closeAuthModal, openAuthModal, login, signup, demoUsers, quickSwitchUser } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(authModalMode === 'login');

  // Login form state
  const [loginCollegeId, setLoginCollegeId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [name, setName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync mode with context
  React.useEffect(() => {
    setIsLoginMode(authModalMode === 'login');
    setError(null);
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginCollegeId || !loginPassword) {
      setError('Please provide your College ID and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await login(loginCollegeId, loginPassword);
    } catch (err: any) {
      setError(err.message || 'Failed to log in. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !collegeId || !email || !signupPassword) {
      setError('Please fill in all registration fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await signup(name, collegeId, email, signupPassword);
    } catch (err: any) {
      setError(err.message || 'Failed to sign up.');
    } finally {
      setIsLoading(false);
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
        onClick={closeAuthModal}
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 320 }}
        id="auth-modal"
        className="relative bg-[#111A2E] w-full max-w-md rounded-3xl shadow-2xl border border-slate-700/80 overflow-hidden z-10 text-slate-100"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#0E1524]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-[0_0_12px_rgba(20,184,166,0.4)]">
              <GraduationCap className="w-4 h-4 font-bold" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white leading-tight">
                {isLoginMode ? 'Student Sign In' : 'Create Student Account'}
              </h2>
              <p className="text-[11px] font-medium text-slate-400">RExchange Campus Community</p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl active:scale-90 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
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

          {isLoginMode ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-college-id" className="block text-xs font-extrabold text-slate-300 mb-1">
                  College ID or Campus Email
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-teal-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="login-college-id"
                    type="text"
                    required
                    value={loginCollegeId}
                    onChange={(e) => setLoginCollegeId(e.target.value)}
                    placeholder="e.g. CS-2024-8841"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-extrabold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <button
                id="btn-submit-login"
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 active:scale-95 disabled:opacity-50 shadow-[0_0_16px_rgba(20,184,166,0.35)] transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{isLoading ? 'Signing In...' : 'Log In'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-extrabold text-slate-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Taylor"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-college-id" className="block text-xs font-extrabold text-slate-300 mb-1">
                  College ID
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-teal-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="signup-college-id"
                    type="text"
                    required
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    placeholder="e.g. CS-2025-5501"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 uppercase transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-extrabold text-slate-300 mb-1">
                  Campus Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@campus.edu"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-extrabold text-slate-300 mb-1">
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="signup-password"
                    type="password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-[#0B1220] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:bg-[#0E172A] focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <button
                id="btn-submit-signup"
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 active:scale-95 disabled:opacity-50 shadow-[0_0_16px_rgba(245,158,11,0.4)] transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isLoading ? 'Creating Account...' : 'Sign Up'}</span>
              </button>
            </form>
          )}

          {/* Toggle Mode */}
          <div className="text-center pt-2">
            <button
              id="btn-toggle-auth-mode"
              type="button"
              onClick={() => setIsLoginMode(!isLoginMode)}
              className="text-xs text-teal-300 hover:text-white font-bold active:scale-95 transition-all cursor-pointer"
            >
              {isLoginMode
                ? "Don't have an account? Sign up with College ID"
                : 'Already registered? Log in with College ID'}
            </button>
          </div>

          {/* Demo Accounts Quick-Fill Section */}
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Quick Demo Accounts (1-Click)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {demoUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => quickSwitchUser(u.college_id)}
                  className="p-2 rounded-xl bg-[#0B1220] hover:bg-teal-950/60 border border-slate-800 hover:border-teal-500/40 text-left active:scale-95 transition-all cursor-pointer shadow-inner"
                >
                  <p className="text-xs font-bold text-white truncate">{u.name}</p>
                  <p className="text-[10px] font-mono text-teal-400/90">{u.college_id}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
