import React, { useState } from 'react';
import { 
  Building2, 
  PlusCircle, 
  Compass, 
  PackageCheck, 
  Send, 
  LogIn, 
  LogOut, 
  UserCircle2, 
  ChevronDown, 
  GraduationCap,
  Users,
  Menu,
  X,
  RefreshCw,
  Sparkles,
  ArrowLeftRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext.js';

interface NavbarProps {
  currentTab: 'browse' | 'students' | 'publish' | 'my-listings' | 'my-requests';
  onSelectTab: (tab: 'browse' | 'students' | 'publish' | 'my-listings' | 'my-requests') => void;
  pendingRequestsCount?: number;
  acceptedRequestsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  pendingRequestsCount = 0,
  acceptedRequestsCount = 0,
}) => {
  const { user, logout, openAuthModal, demoUsers, quickSwitchUser } = useAuth();
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B1220]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl shadow-slate-950/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name with Glowing Pulse & Looping Swap/Cycle Animation */}
          <div className="flex items-center gap-3">
            <button
              id="btn-nav-logo"
              onClick={() => onSelectTab('browse')}
              className="flex items-center gap-3 text-left group focus:outline-none cursor-pointer active:scale-95 transition-transform"
            >
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 via-cyan-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-[0_0_16px_rgba(20,184,166,0.45)] group-hover:shadow-[0_0_24px_rgba(6,182,212,0.65)] transition-all duration-300">
                <Building2 className="w-5 h-5 relative z-10 text-slate-950 font-bold" />
                {/* Glowing rotating swap icon with pulsing halo */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.8)] border-2 border-[#0B1220]"
                  title="Campus Swap Network"
                >
                  <RefreshCw className="w-2.5 h-2.5 stroke-[2.8]" />
                </motion.div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg text-white tracking-tight">
                    R<span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">Exchange</span>
                  </span>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-400/30 shadow-[0_0_8px_rgba(45,212,191,0.2)]">
                    Campus
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:flex items-center gap-1">
                  <span>Peer Resource & Skill Exchange</span>
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#10192D] p-1.5 rounded-2xl border border-slate-800/90 shadow-inner">
            <button
              id="nav-tab-browse"
              onClick={() => onSelectTab('browse')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer ${
                currentTab === 'browse'
                  ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/40 shadow-[0_0_12px_rgba(20,184,166,0.25)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Browse</span>
            </button>

            <button
              id="nav-tab-students"
              onClick={() => onSelectTab('students')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer ${
                currentTab === 'students'
                  ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/40 shadow-[0_0_12px_rgba(20,184,166,0.25)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Students</span>
            </button>

            <button
              id="nav-tab-publish"
              onClick={() => {
                if (!user) {
                  openAuthModal('login');
                } else {
                  onSelectTab('publish');
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer ${
                currentTab === 'publish'
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-[0_0_16px_rgba(249,115,22,0.4)]'
                  : 'text-amber-300 hover:text-white hover:bg-amber-500/20'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Publish Listing</span>
            </button>

            {user && (
              <>
                <button
                  id="nav-tab-my-listings"
                  onClick={() => onSelectTab('my-listings')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all relative active:scale-95 cursor-pointer ${
                    currentTab === 'my-listings'
                      ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/40 shadow-[0_0_12px_rgba(20,184,166,0.25)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>My Listings</span>
                  {pendingRequestsCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_0_8px_rgba(249,115,22,0.5)] animate-pulse">
                      {pendingRequestsCount}
                    </span>
                  )}
                </button>

                <button
                  id="nav-tab-my-requests"
                  onClick={() => onSelectTab('my-requests')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all relative active:scale-95 cursor-pointer ${
                    currentTab === 'my-requests'
                      ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/40 shadow-[0_0_12px_rgba(20,184,166,0.25)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>My Requests</span>
                  {acceptedRequestsCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-emerald-500 text-slate-950 shadow-[0_0_8px_rgba(16,185,129,0.5)]">
                      {acceptedRequestsCount}
                    </span>
                  )}
                </button>
              </>
            )}
          </nav>

          {/* Right Action & Profile Area */}
          <div className="flex items-center gap-2.5">
            {/* Quick Demo Student Switcher */}
            <div className="relative">
              <button
                id="btn-demo-switcher"
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 bg-[#121D33] hover:bg-teal-950/60 hover:text-teal-300 hover:border-teal-500/40 rounded-xl border border-slate-800/90 active:scale-95 transition-all cursor-pointer"
                title="Switch demo student to test exchange and accept flows"
              >
                <Users className="w-3.5 h-3.5 text-teal-400" />
                <span className="hidden sm:inline">Demo Students</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {demoMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setDemoMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-[#111A2E] rounded-2xl shadow-2xl border border-slate-700/80 py-2 z-30 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2 border-b border-slate-800 mb-1">
                      <p className="text-xs font-bold text-white">Switch Demo Student</p>
                      <p className="text-[11px] text-slate-400">Test requesting, accepting & listing flows</p>
                    </div>
                    {demoUsers.map((u) => (
                      <button
                        key={u.id}
                        onClick={async () => {
                          await quickSwitchUser(u.college_id);
                          setDemoMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-teal-950/60 active:scale-98 transition-all cursor-pointer ${
                          user?.id === u.id ? 'bg-teal-950/80 font-bold text-teal-300 border-l-2 border-teal-400' : 'text-slate-300'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-white">{u.name}</p>
                          <p className="text-[11px] text-teal-400/90 font-mono">{u.college_id}</p>
                        </div>
                        {user?.id === u.id && (
                          <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-400/30 font-bold px-2 py-0.5 rounded-full">
                            Active
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* User Profile or Login/Signup */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <div className="hidden lg:block text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
                    <span className="text-xs font-bold text-white leading-tight">{user.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-teal-400/90 block leading-tight">{user.college_id}</span>
                </div>
                <button
                  id="btn-logout"
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors active:scale-90 cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="btn-nav-login"
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Log In
                </button>
                <button
                  id="btn-nav-signup"
                  onClick={() => openAuthModal('signup')}
                  className="px-3.5 py-1.5 text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] hover:shadow-[0_0_24px_rgba(245,158,11,0.6)] active:scale-95 transition-all cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 active:scale-95 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0F172A] px-4 pt-2 pb-4 space-y-1">
          <button
            onClick={() => {
              onSelectTab('browse');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl active:scale-98 cursor-pointer ${
              currentTab === 'browse' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-300'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Browse All Listings</span>
          </button>
          <button
            onClick={() => {
              onSelectTab('students');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl active:scale-98 cursor-pointer ${
              currentTab === 'students' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-300'
            }`}
          >
            <Users className="w-4 h-4 text-teal-400" />
            <span>Students Directory</span>
          </button>
          <button
            onClick={() => {
              if (!user) {
                openAuthModal('login');
              } else {
                onSelectTab('publish');
              }
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl active:scale-98 cursor-pointer ${
              currentTab === 'publish' ? 'bg-orange-500/20 text-orange-300' : 'text-slate-300'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-orange-400" />
            <span>Publish New Listing</span>
          </button>

          {user && (
            <>
              <button
                onClick={() => {
                  onSelectTab('my-listings');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-xl active:scale-98 cursor-pointer ${
                  currentTab === 'my-listings' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <PackageCheck className="w-4 h-4" />
                  <span>My Listings</span>
                </div>
                {pendingRequestsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_0_8px_rgba(249,115,22,0.5)]">
                    {pendingRequestsCount} requests
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  onSelectTab('my-requests');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-xl active:scale-98 cursor-pointer ${
                  currentTab === 'my-requests' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Send className="w-4 h-4" />
                  <span>My Requests</span>
                </div>
                {acceptedRequestsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-slate-950">
                    {acceptedRequestsCount} accepted
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
