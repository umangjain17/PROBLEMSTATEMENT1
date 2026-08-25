import React, { useState, useEffect } from 'react';
import { 
  Users, 
  GraduationCap, 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  BookOpen, 
  PackageCheck, 
  Send, 
  ShieldCheck, 
  Calendar, 
  Lock, 
  LogIn, 
  PackageOpen, 
  SearchX, 
  RotateCcw,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Listing, StudentDirectoryItem } from '../types.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { CategoryBadge } from './CategoryBadge.js';
import { StatusBadge } from './StatusBadge.js';
import { ListingDetailModal } from './ListingDetailModal.js';

interface StudentsViewProps {
  onPublishClick?: () => void;
  onNavigateToMyListings?: () => void;
  onNavigateToMyRequests?: () => void;
  onRefreshStats?: () => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  onPublishClick,
  onNavigateToMyListings,
  onNavigateToMyRequests,
  onRefreshStats,
}) => {
  const { user, openAuthModal } = useAuth();

  const [students, setStudents] = useState<StudentDirectoryItem[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<{
    student: User;
    listings: Listing[];
  } | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Fetch all registered students
  const fetchStudents = async () => {
    if (!user) return;
    try {
      setIsLoadingStudents(true);
      const res = await api.getStudents();
      setStudents(res.students);
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  // Fetch specific student's profile & active listings
  const handleSelectStudent = async (studentId: string) => {
    setSelectedStudentId(studentId);
    try {
      setIsLoadingProfile(true);
      const res = await api.getStudentProfile(studentId);
      setSelectedStudentProfile({
        student: res.student,
        listings: res.listings.filter((l) => l.status !== 'accepted'),
      });
    } catch (err) {
      console.error('Error fetching student profile:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleBackToDirectory = () => {
    setSelectedStudentId(null);
    setSelectedStudentProfile(null);
    // Refresh student counts in case listings changed
    fetchStudents();
  };

  const handleSelectListing = async (listingId: string) => {
    try {
      const res = await api.getListing(listingId);
      setSelectedListing(res.listing);
    } catch (err) {
      console.error('Error fetching listing detail:', err);
    }
  };

  const handleRequestSuccess = async () => {
    if (selectedStudentId) {
      const res = await api.getStudentProfile(selectedStudentId);
      setSelectedStudentProfile({
        student: res.student,
        listings: res.listings.filter((l) => l.status !== 'accepted'),
      });
    }
    if (onRefreshStats) onRefreshStats();
  };

  // Helper for student initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Filter students by name or college ID
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.college_id.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  // Calculate statistics
  const totalStudents = students.length;
  const activeContributors = students.filter((s) => s.active_listing_count > 0).length;

  // ----------------------------------------------------
  // Unauthenticated State View
  // ----------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111A2E] rounded-3xl p-8 sm:p-12 text-center border border-slate-800 shadow-2xl relative overflow-hidden space-y-6"
        >
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-20 h-20 rounded-3xl bg-[#0B1220] border border-slate-800/90 flex items-center justify-center text-teal-400 mx-auto shadow-[0_0_24px_rgba(20,184,166,0.25)] relative z-10">
            <Users className="w-10 h-10" />
          </div>

          <div className="max-w-md mx-auto space-y-2 relative z-10">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Campus Student Directory
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              The student directory and peer listings are accessible to registered college students. Log in with your College ID to discover classmates and exchange resources.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 relative z-10 pt-2">
            <button
              id="btn-students-login"
              onClick={() => openAuthModal('login')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_16px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In to View Directory</span>
            </button>
            <button
              id="btn-students-signup"
              onClick={() => openAuthModal('signup')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all cursor-pointer"
            >
              <span>Register Student ID</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-center gap-6 text-xs text-slate-400 relative z-10">
            <div className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified College IDs</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <UserCheck className="w-4 h-4 text-teal-400" />
              <span>Peer Resource Profiles</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ----------------------------------------------------
  // Student Profile Subview
  // ----------------------------------------------------
  if (selectedStudentId) {
    const student = selectedStudentProfile?.student;
    const listings = selectedStudentProfile?.listings || [];
    const isSelf = user.id === selectedStudentId;

    return (
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Back navigation button */}
        <div>
          <button
            id="btn-back-to-directory"
            onClick={handleBackToDirectory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#121B2F] hover:bg-[#18243E] text-slate-300 hover:text-white text-xs font-bold rounded-xl border border-slate-800 shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Students Directory</span>
          </button>
        </div>

        {/* Student Profile Header Card */}
        {isLoadingProfile || !student ? (
          <div className="bg-[#111A2E] rounded-3xl p-8 border border-slate-800 text-center animate-pulse space-y-4">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl mx-auto" />
            <div className="h-6 w-48 bg-slate-800 rounded-lg mx-auto" />
            <div className="h-4 w-32 bg-slate-800/70 rounded-lg mx-auto" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#121E38] via-[#0E1628] to-[#0A0F1D] border border-teal-500/30 shadow-2xl overflow-hidden"
          >
            {/* Background Glow */}
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-teal-400/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 left-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-4 sm:gap-5">
                {/* Avatar Badge */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-black text-xl sm:text-2xl flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.4)] shrink-0 border-2 border-teal-300/40">
                  {getInitials(student.name)}
                </div>

                {/* Info */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {student.name}
                    </h2>
                    {isSelf && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/20 text-teal-300 border border-teal-400/40 shadow-sm">
                        You
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified Student</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold">
                      <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
                      <span className="font-mono text-teal-300 font-semibold">{student.college_id}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Joined {new Date(student.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Listings Counter Badge */}
              <div className="flex items-center gap-3 bg-[#0B1220]/80 px-4.5 py-3 rounded-2xl border border-slate-800/90 shadow-inner shrink-0">
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-300 border border-teal-500/30 flex items-center justify-center font-black text-base">
                  {listings.length}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Active Resources</p>
                  <p className="text-[11px] text-slate-400">Available or Requested</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Listings Section Header */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <h3 className="text-lg font-extrabold text-white">
              Active Listings by {student?.name || 'Student'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Available textbooks, notes, and skills open for student exchange
            </p>
          </div>
          {isSelf && onPublishClick && (
            <button
              onClick={onPublishClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_12px_rgba(245,158,11,0.3)] active:scale-95 transition-all cursor-pointer"
            >
              <span>+ Post New Resource</span>
            </button>
          )}
        </div>

        {/* Listings Grid */}
        {isLoadingProfile ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={`profile-skeleton-${i}`}
                className="bg-[#121B2F] rounded-2xl border border-slate-800/80 p-5 space-y-4 shadow-lg animate-pulse"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-24 bg-slate-800 rounded-full" />
                  <div className="h-5 w-16 bg-slate-800 rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-slate-800 rounded-lg" />
                <div className="h-12 w-full bg-slate-800/60 rounded" />
                <div className="h-6 w-full bg-slate-800/80 rounded" />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111A2E] rounded-3xl p-10 text-center border border-slate-800 space-y-4 shadow-2xl relative overflow-hidden"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#0B1220] border border-slate-800 flex items-center justify-center mx-auto text-slate-400 shadow-inner">
              <PackageOpen className="w-8 h-8 text-teal-400/80" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h4 className="text-base font-extrabold text-white">
                No active listings currently available
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {isSelf
                  ? 'You do not have any active listings posted right now. Publish a textbook, note set, or tutoring skill!'
                  : `${student?.name || 'This student'} does not have any active listings right now. Check back later or browse other students.`}
              </p>
            </div>
            {isSelf && onPublishClick && (
              <button
                onClick={onPublishClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_14px_rgba(245,158,11,0.4)] active:scale-95 transition-all cursor-pointer"
              >
                <span>Publish a Listing</span>
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item, index) => {
              const isOwner = user?.id === item.owner_id;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                  id={`student-listing-card-${item.id}`}
                  onClick={() => handleSelectListing(item.id)}
                  className="bg-[#121B2F] rounded-2xl border border-slate-800/90 hover:border-teal-400/60 hover:bg-[#152037] transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-teal-950/40 hover:-translate-y-1.5 hover:scale-[1.02] group"
                >
                  <div className="p-5 space-y-3.5">
                    {/* Category & Status Bar */}
                    <div className="flex items-center justify-between gap-2">
                      <CategoryBadge category={item.category} size="sm" />
                      <StatusBadge status={item.status} type="listing" size="sm" />
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h4 className="text-base font-extrabold text-white group-hover:text-teal-300 transition-colors line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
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
                      <span>{isOwner ? 'View Details' : 'Request This'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Listing Detail Modal for Requesting */}
        {selectedListing && (
          <ListingDetailModal
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
            onRequestSuccess={handleRequestSuccess}
            onNavigateToMyListings={onNavigateToMyListings}
            onNavigateToMyRequests={onNavigateToMyRequests}
          />
        )}
      </div>
    );
  }

  // ----------------------------------------------------
  // Main Directory Grid View
  // ----------------------------------------------------
  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-7">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 overflow-hidden bg-gradient-to-br from-[#0F1D38] via-[#0E1628] to-[#0A0F1D] border border-teal-500/30 shadow-2xl shadow-teal-950/30">
        {/* Soft Animated Ambient Lights */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            x: [0, 20, 0],
            y: [0, -15, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-teal-400/20 via-cyan-500/15 to-transparent blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-extrabold shadow-[0_0_10px_rgba(20,184,166,0.2)]">
              <Users className="w-3.5 h-3.5" />
              <span>Campus Student Network</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              Students Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Explore registered classmates across departments, discover what resources or tutoring skills they are actively sharing, and click any profile to browse and request items.
            </p>
          </div>

          {/* Directory Stats Counter Cards */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-[#0B1220]/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-800/90 shadow-xl text-center">
              <span className="text-xl sm:text-2xl font-black text-teal-300 block leading-none">
                {totalStudents}
              </span>
              <span className="text-[11px] text-slate-400 font-semibold mt-1 block">Registered Peers</span>
            </div>
            <div className="bg-[#0B1220]/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-800/90 shadow-xl text-center">
              <span className="text-xl sm:text-2xl font-black text-amber-400 block leading-none">
                {activeContributors}
              </span>
              <span className="text-[11px] text-slate-400 font-semibold mt-1 block">Active Sharers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#10192D] rounded-2xl p-4 border border-slate-800/90 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-students"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search students by name, College ID (e.g. CS-2024), or email..."
            className="w-full pl-10 pr-10 py-2.5 bg-[#0B1220] rounded-xl text-xs font-semibold text-white placeholder-slate-500 border border-slate-700/80 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Results Counter */}
        <div className="text-xs text-slate-400 font-medium shrink-0 flex items-center gap-2">
          <span>Showing <strong className="text-teal-300 font-extrabold">{filteredStudents.length}</strong> student{filteredStudents.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* Students Directory Grid */}
      {isLoadingStudents ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={`student-skeleton-${i}`}
              className="bg-[#121B2F] rounded-2xl border border-slate-800 p-5 space-y-3 shadow-lg animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-800 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 w-32 bg-slate-800 rounded" />
                  <div className="h-3 w-20 bg-slate-800/70 rounded" />
                </div>
              </div>
              <div className="h-6 w-28 bg-slate-800/60 rounded-full" />
            </div>
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#111A2E] rounded-3xl p-12 text-center border border-slate-800 shadow-2xl relative overflow-hidden space-y-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#0B1220] border border-slate-800 flex items-center justify-center mx-auto text-amber-400 shadow-inner">
            <SearchX className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-extrabold text-white">No students match your search</h3>
            <p className="text-xs text-slate-400">
              No registered students found matching <span className="text-teal-300 font-semibold">"{searchQuery}"</span>. Try a different name or College ID.
            </p>
          </div>
          <button
            onClick={() => setSearchQuery('')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 active:scale-95 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Search</span>
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((studentItem, index) => {
            const isSelf = user.id === studentItem.id;
            const hasListings = studentItem.active_listing_count > 0;

            return (
              <motion.div
                key={studentItem.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
                id={`student-card-${studentItem.id}`}
                onClick={() => handleSelectStudent(studentItem.id)}
                className="bg-[#121B2F] rounded-2xl border border-slate-800/90 hover:border-teal-400/60 hover:bg-[#152037] transition-all duration-300 p-5 flex flex-col justify-between gap-4 cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-teal-950/40 hover:-translate-y-1 hover:scale-[1.02] group"
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Avatar & Student Name */}
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform shrink-0">
                      {getInitials(studentItem.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-extrabold text-white group-hover:text-teal-300 transition-colors leading-snug">
                          {studentItem.name}
                        </h3>
                        {isSelf && (
                          <span className="px-1.5 py-0.2 rounded-md text-[10px] font-extrabold bg-teal-500/20 text-teal-300 border border-teal-400/40">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-400">
                        <GraduationCap className="w-3 h-3 text-teal-400" />
                        <span className="font-mono text-teal-400/90 font-semibold">{studentItem.college_id}</span>
                      </div>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800/80 text-slate-400 border border-slate-700/60 shrink-0">
                    Campus
                  </span>
                </div>

                {/* Card Footer: Active Listings Pill + Action Link */}
                <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div>
                    {hasListings ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30 text-[11px] font-extrabold shadow-[0_0_8px_rgba(20,184,166,0.2)]">
                        <BookOpen className="w-3 h-3 text-teal-400" />
                        <span>{studentItem.active_listing_count} Active Resource{studentItem.active_listing_count === 1 ? '' : 's'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 text-[11px] font-medium">
                        <span>No Active Resources</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 font-bold group-hover:text-teal-300 group-hover:translate-x-1 transition-all">
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
