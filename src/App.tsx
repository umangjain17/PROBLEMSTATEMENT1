import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { Navbar } from './components/Navbar.js';
import { BrowseView } from './components/BrowseView.js';
import { StudentsView } from './components/StudentsView.js';
import { PublishView } from './components/PublishView.js';
import { MyListingsView } from './components/MyListingsView.js';
import { MyRequestsView } from './components/MyRequestsView.js';
import { AuthModal } from './components/AuthModal.js';
import { api } from './services/api.js';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  HeartHandshake, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Gift, 
  RefreshCw, 
  BookOpen 
} from 'lucide-react';

function AppContent() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState<'browse' | 'students' | 'publish' | 'my-listings' | 'my-requests'>('browse');
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);
  const [acceptedRequestsCount, setAcceptedRequestsCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const refreshBadges = useCallback(async () => {
    if (!user) {
      setPendingRequestsCount(0);
      setAcceptedRequestsCount(0);
      return;
    }

    try {
      // Get pending requests on user's listings
      const listingsRes = await api.getMyListings();
      const pendingCount = listingsRes.listings.reduce(
        (acc, l) => acc + (l.requests ? l.requests.filter((r) => r.status === 'pending').length : 0),
        0
      );
      setPendingRequestsCount(pendingCount);

      // Get accepted requests for current user
      const requestsRes = await api.getMyRequests();
      const acceptedCount = requestsRes.requests.filter((r) => r.status === 'accepted').length;
      setAcceptedRequestsCount(acceptedCount);
    } catch (e) {
      // Silent badge update failure
    }
  }, [user]);

  useEffect(() => {
    refreshBadges();
    if (!user) return;
    const interval = setInterval(refreshBadges, 8000);
    return () => clearInterval(interval);
  }, [user, currentTab, refreshBadges]);

  const handlePublishSuccess = (listingId: string) => {
    showToast('🎉 Your listing was successfully published to the campus board!');
    refreshBadges();
    setCurrentTab('browse');
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-slate-100 flex flex-col font-sans antialiased selection:bg-teal-500 selection:text-white relative">
      {/* Background ambient gradient glow spots */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-orange-600/8 rounded-full blur-3xl" />
      </div>

      {/* Top Notification Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 pointer-events-none"
          >
            <div className="bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-teal-500/30 pointer-events-auto">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        pendingRequestsCount={pendingRequestsCount}
        acceptedRequestsCount={acceptedRequestsCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16 relative z-10">
        <AnimatePresence mode="wait">
          {currentTab === 'browse' && (
            <motion.div
              key="browse"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <BrowseView
                onPublishClick={() => setCurrentTab('publish')}
                onNavigateToMyListings={() => setCurrentTab('my-listings')}
                onNavigateToMyRequests={() => setCurrentTab('my-requests')}
                onRefreshStats={refreshBadges}
              />
            </motion.div>
          )}

          {currentTab === 'students' && (
            <motion.div
              key="students"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <StudentsView
                onPublishClick={() => setCurrentTab('publish')}
                onNavigateToMyListings={() => setCurrentTab('my-listings')}
                onNavigateToMyRequests={() => setCurrentTab('my-requests')}
                onRefreshStats={refreshBadges}
              />
            </motion.div>
          )}

          {currentTab === 'publish' && (
            <motion.div
              key="publish"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PublishView
                onSuccess={handlePublishSuccess}
                onCancel={() => setCurrentTab('browse')}
              />
            </motion.div>
          )}

          {currentTab === 'my-listings' && (
            <motion.div
              key="my-listings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <MyListingsView
                onPublishClick={() => setCurrentTab('publish')}
                onRefreshStats={refreshBadges}
              />
            </motion.div>
          )}

          {currentTab === 'my-requests' && (
            <motion.div
              key="my-requests"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <MyRequestsView
                onBrowseClick={() => setCurrentTab('browse')}
                onRefreshStats={refreshBadges}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0E172A]/90 backdrop-blur-md py-6 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 font-extrabold text-xs shadow-md shadow-teal-500/20">
              R
            </div>
            <span className="font-extrabold text-white">RExchange</span>
            <span>— Campus Resource, Notes & Skill Exchange Platform</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Campus Verified Students</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
              <HeartHandshake className="w-4 h-4 text-teal-400" />
              <span>Peer-to-Peer Community</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
