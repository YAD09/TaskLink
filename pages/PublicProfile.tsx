
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, VerificationStatus } from '../types';
import { API } from '../services/api';
import { supabase } from '../services/supabase';
import { Card, Badge, StarRating, Button, Modal, TextArea } from '../components/UI';
import { Shield, School, Calendar, ArrowLeft, Star, User as UserIcon, Loader2, CheckCircle, Award, Quote, MapPin, Sparkles, AlertTriangle, Flag } from 'lucide-react';
import { clsx } from 'clsx';

export const PublicProfile = () => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<User | null>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Report State
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [isReporting, setIsReporting] = useState(false);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            const user = await API.auth.getCurrentUser();
            setCurrentUser(user);
        };
        fetchCurrentUser();

        if (userId) {
            loadProfile();

            // Realtime subscription for Profile (User) and Reviews
            const channel = supabase.channel(`public:profile:${userId}`)
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${userId}` },
                    (payload) => {
                        // Refresh profile data when user table updates (e.g. avatar change, bio change, rating update)
                        loadProfile(false); // Pass false to avoid full loading spinner
                    }
                )
                .on(
                    'postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'reviews', filter: `reviewee_id=eq.${userId}` },
                    () => {
                        // Refresh when new review is added
                        loadProfile(false);
                    }
                )
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [userId]);

    const loadProfile = async (showLoading = true) => {
        if (showLoading) setLoading(true);
        try {
            const user = await API.users.get(userId!);
            const userReviews = await API.users.getReviews(userId!);
            setProfile(user);
            setReviews(userReviews);
        } catch (e) {
            console.error(e);
        } finally {
            if (showLoading) setLoading(false);
        }
    }

    const handleReportUser = async () => {
        if (!reportReason.trim() || !currentUser || !profile) return;
        setIsReporting(true);
        try {
            await API.users.reportUser(profile.id, reportReason);
            setShowReportModal(false);
            setReportReason('');
            alert("Report submitted successfully. Our team will review it.");
        } catch (e) {
            console.error(e);
            alert("Failed to submit report.");
        } finally {
            setIsReporting(false);
        }
    };

    if (loading && !profile) return <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-slate-950"><Loader2 className="w-10 h-10 animate-spin text-primary-500" /></div>;

    if (!profile) return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center bg-surface dark:bg-slate-950 p-4">
            <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                <UserIcon className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">User not found</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-xs mx-auto">The profile you are looking for might have been removed or is temporarily unavailable.</p>
            <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
    );

    const isOwnProfile = currentUser?.id === profile.id;

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 relative overflow-hidden pb-20">
            {/* Premium Mesh Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/50 dark:bg-blue-900/20 blur-[120px] rounded-full"></div>
                <div className="absolute top-[20%] -right-[5%] w-[35%] h-[35%] bg-indigo-100/40 dark:bg-indigo-900/15 blur-[100px] rounded-full"></div>
                <div className="absolute -bottom-[5%] left-[20%] w-[30%] h-[30%] bg-purple-100/30 dark:bg-purple-900/10 blur-[80px] rounded-full"></div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 relative z-10">
                {/* Back Button */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate(-1)}
                        className="group flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all text-sm font-bold border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-x-1"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:scale-110" />
                        <span>Return to previous</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* LEFT COLUMN: IDENTITY CARD */}
                    <div className="lg:col-span-4 sticky top-8">
                        <div className="bg-white dark:bg-slate-900/40 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-slate-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 relative overflow-hidden group">
                            {/* Inner Glow */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary-500/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                            <div className="relative flex flex-col items-center">
                                {/* Avatar Container */}
                                <div className="relative mb-6">
                                    <div className="w-40 h-40 md:w-48 md:h-48 rounded-[2.5rem] p-1.5 bg-gradient-to-br from-primary-500 via-indigo-500 to-purple-500 shadow-2xl transition-transform duration-500 hover:scale-[1.02]">
                                        <div className="w-full h-full rounded-[2.3rem] overflow-hidden bg-white dark:bg-slate-900 p-1">
                                            <img
                                                src={profile.avatarUrl}
                                                alt={profile.name}
                                                className="w-full h-full rounded-[2.1rem] object-cover bg-slate-100 dark:bg-slate-800 transition-transform duration-700 hover:scale-110"
                                            />
                                        </div>
                                    </div>
                                    {profile.verificationStatus === VerificationStatus.VERIFIED && (
                                        <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-900 p-1 rounded-2xl shadow-xl">
                                            <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 text-white p-2.5 rounded-xl flex items-center justify-center transform transition-all hover:scale-110 hover:rotate-6" title="Verified Professional">
                                                <Shield className="w-5 h-5 fill-current" />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Identity Info */}
                                <div className="text-center space-y-1 mb-6">
                                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">{profile.name}</h1>
                                    <p className="text-primary-600 dark:text-primary-400 font-bold text-sm bg-primary-500/10 px-3 py-1 rounded-full inline-block">@{profile.username}</p>
                                </div>

                                {/* Main Stats */}
                                <div className="w-full grid grid-cols-2 gap-3 mb-8">
                                    <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-3xl border border-slate-100 dark:border-white/5 text-center transition-colors hover:bg-white dark:hover:bg-slate-800/60">
                                        <div className="flex items-center justify-center gap-1.5 text-amber-500 mb-1">
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="text-xl font-black">{profile.rating.toFixed(1)}</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-3xl border border-slate-100 dark:border-white/5 text-center transition-colors hover:bg-white dark:hover:bg-slate-800/60">
                                        <div className="flex items-center justify-center gap-1.5 text-indigo-500 dark:text-indigo-400 mb-1">
                                            <CheckCircle className="w-4 h-4" />
                                            <span className="text-xl font-black">{profile.tasksCompleted}</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasks</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                {!isOwnProfile && (
                                    <div className="w-full space-y-3">
                                        <Button
                                            onClick={() => setShowReportModal(true)}
                                            variant="danger"
                                            className="w-full rounded-2xl py-4 font-bold text-sm shadow-lg shadow-red-500/10 hover:shadow-red-500/20 transition-all active:scale-95"
                                        >
                                            <Flag className="w-4 h-4 mr-2" /> Report Violation
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: CONTENT & DETAILS */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Header Stats Bar */}
                        <div className="flex flex-wrap gap-4">
                            {profile.college && (
                                <div className="flex items-center gap-3 px-6 py-4 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all hover:-translate-y-1">
                                    <div className="p-2.5 bg-blue-500/10 dark:bg-blue-400/10 rounded-2xl text-blue-600 dark:text-blue-400">
                                        <School className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Institution</p>
                                        <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{profile.college}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-3 px-6 py-4 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all hover:-translate-y-1">
                                <div className="p-2.5 bg-purple-500/10 dark:bg-purple-400/10 rounded-2xl text-purple-600 dark:text-purple-400">
                                    <Award className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reputation</p>
                                    <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Top Rated Tier</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 px-6 py-4 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all hover:-translate-y-1">
                                <div className="p-2.5 bg-emerald-500/10 dark:bg-emerald-400/10 rounded-2xl text-emerald-600 dark:text-emerald-400">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Member Since</p>
                                    <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                        {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Bio / About */}
                        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-100 dark:border-white/5 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group">
                            <div className="relative z-10">
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                                    <UserIcon className="w-6 h-6 text-primary-500" />
                                    About {profile.name.split(' ')[0]}
                                </h2>
                                <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                    {profile.bio || `A dedicated student from ${profile.college} specializing in academic tasks and collaborative projects. Committed to delivering high-quality results within specified timelines.`}
                                </p>
                            </div>
                            {/* Subtle Abstract Shape */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 blur-3xl rounded-full"></div>
                        </div>

                        {/* Reviews Section */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-4">
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tight">
                                    Feedback
                                    <span className="text-xs font-black bg-slate-100 dark:bg-slate-800 text-slate-500 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">{reviews.length}</span>
                                </h2>
                            </div>

                            {reviews.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-24 px-8 bg-white dark:bg-slate-900/60 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800/60 shadow-inner">
                                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-slate-100 dark:border-slate-700">
                                        <Sparkles className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                                    </div>
                                    <h4 className="text-xl font-black text-slate-800 dark:text-slate-200">New Portfolio</h4>
                                    <p className="text-slate-500 dark:text-slate-400 text-center max-w-sm mt-2 font-medium">This user is currently building their reputation. Be the first to provide feedback!</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6">
                                    {reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="group bg-white dark:bg-slate-900/80 backdrop-blur-md p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/40 dark:shadow-none hover:shadow-2xl hover:shadow-primary-500/5 transition-all duration-500 relative overflow-hidden"
                                        >
                                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                                                <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/u/${review.reviewerId}`)}>
                                                    <div className="relative">
                                                        <img
                                                            src={review.reviewerAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.reviewerName}`}
                                                            alt="reviewer"
                                                            className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 object-cover ring-4 ring-white dark:ring-slate-900 group-hover:ring-primary-100 dark:group-hover:ring-primary-900/30 transition-all duration-500"
                                                        />
                                                        <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-1">
                                                            <div className="w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></div>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors uppercase tracking-tight">{review.reviewerName}</p>
                                                        <p className="text-xs font-bold text-slate-400">{new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-slate-50 dark:bg-slate-800/60 px-4 py-2 rounded-2xl border border-slate-100 dark:border-white/5 flex items-center gap-2">
                                                    <StarRating rating={review.rating} readOnly size="sm" />
                                                </div>
                                            </div>

                                            <div className="relative pl-10">
                                                <Quote className="absolute top-0 left-0 w-8 h-8 text-primary-500/10 dark:text-primary-500/5 -scale-x-100" />
                                                <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium italic">
                                                    "{review.comment}"
                                                </p>
                                            </div>

                                            {/* Subtle Decorative Gradient */}
                                            <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl from-primary-500/5 to-transparent rounded-tl-[100%]"></div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Report Modal */}
            <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title={`Report ${profile.name}`}>
                <div className="space-y-6">
                    <div className="flex items-start gap-4 p-5 bg-red-50 dark:bg-red-500/5 rounded-2xl border border-red-100 dark:border-red-500/10 text-red-700 dark:text-red-400 text-sm">
                        <AlertTriangle className="w-6 h-6 shrink-0" />
                        <div>
                            <p className="font-bold mb-1">Strict Moderation Policy</p>
                            <p className="font-medium opacity-90">Your report will be reviewed by our compliance team within 24 hours. False reports may result in account suspension.</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <TextArea
                            label="Evidence & Description"
                            placeholder="Please provide specific details about the violation..."
                            rows={5}
                            value={reportReason}
                            onChange={(e) => setReportReason(e.target.value)}
                            className="rounded-2xl border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900"
                        />
                    </div>
                    <div className="flex gap-3">
                        <Button
                            onClick={() => setShowReportModal(false)}
                            variant="ghost"
                            className="flex-1 rounded-2xl py-4"
                            disabled={isReporting}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleReportUser}
                            variant="danger"
                            className="flex-2 rounded-2xl py-4 font-black uppercase tracking-widest shadow-xl shadow-red-500/20"
                            isLoading={isReporting}
                            disabled={!reportReason.trim()}
                        >
                            Submit Protocol
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
