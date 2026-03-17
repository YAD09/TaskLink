
import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal, Star, TrendingUp, Users, ArrowLeft, ChevronRight, Crown } from 'lucide-react';

export const Leaderboard: React.FC = () => {
    const TOP_EARNERS = [
        { name: "Rahul S.", tasks: 48, rating: 5.0, earned: "₹12,400", college: "IIT Bombay", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul" },
        { name: "Sneha K.", tasks: 35, rating: 4.9, earned: "₹9,800", college: "VIT Vellore", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha" },
        { name: "Aniket M.", tasks: 31, rating: 5.0, earned: "₹9,200", college: "BITS Pilani", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aniket" },
        { name: "Priya V.", tasks: 28, rating: 4.8, earned: "₹8,500", college: "MU", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" },
        { name: "Ishaan P.", tasks: 25, rating: 4.9, earned: "₹7,200", college: "IIT Delhi", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ishaan" },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white transition-colors duration-300">
            <div className="max-w-6xl mx-auto px-6 py-12">
                <div className="mb-12">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-6">
                        <ArrowLeft className="w-4 h-4" /> Back to Home
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight flex items-center gap-4">
                                <Trophy className="w-10 h-10 text-amber-500" /> Top Students
                            </h1>
                            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl">Recognizing the most dedicated and high-performing students in the TaskLink community.</p>
                        </div>
                        <div className="flex items-center gap-4">
                             <div className="p-4 rounded-3xl bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 text-center px-8 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Students</p>
                                <p className="text-2xl font-black">5,200+</p>
                             </div>
                             <div className="p-4 rounded-3xl bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 text-center px-8 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Payout</p>
                                <p className="text-2xl font-black">₹1.2M+</p>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Top 3 Podium */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {/* Rank 2 */}
                    <div className="md:mt-12 p-8 rounded-[3rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 relative text-center group">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-xl">
                            <span className="text-2xl font-black text-slate-400">#2</span>
                        </div>
                        <img src={TOP_EARNERS[1].avatar} className="w-24 h-24 rounded-full mx-auto mb-6 bg-slate-50 dark:bg-slate-900 shadow-inner group-hover:scale-105 transition-transform" />
                        <h3 className="text-xl font-bold mb-1">{TOP_EARNERS[1].name}</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{TOP_EARNERS[1].college}</p>
                        <div className="flex justify-center gap-4 mb-6">
                            <div className="text-center">
                                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{TOP_EARNERS[1].tasks}</p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tasks</p>
                            </div>
                            <div className="w-px h-8 bg-slate-100 dark:bg-slate-800 mt-1"></div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{TOP_EARNERS[1].rating}</p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Rating</p>
                            </div>
                        </div>
                        <p className="text-3xl font-black text-slate-900 dark:text-white">{TOP_EARNERS[1].earned}</p>
                    </div>

                    {/* Rank 1 */}
                    <div className="p-10 rounded-[4rem] bg-indigo-600 text-white relative text-center shadow-2xl shadow-indigo-500/30 group scale-105">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-amber-500 border-8 border-indigo-600 flex items-center justify-center shadow-2xl">
                             <Crown className="w-10 h-10 text-white fill-current" />
                        </div>
                        <img src={TOP_EARNERS[0].avatar} className="w-32 h-32 rounded-full mx-auto mb-8 bg-white/10 shadow-inner group-hover:scale-110 transition-transform" />
                        <h3 className="text-2xl font-bold mb-1">{TOP_EARNERS[0].name}</h3>
                        <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-6">{TOP_EARNERS[0].college}</p>
                        <div className="flex justify-center gap-8 mb-8">
                            <div className="text-center">
                                <p className="text-2xl font-black text-white">{TOP_EARNERS[0].tasks}</p>
                                <p className="text-[10px] uppercase font-medium text-indigo-200 tracking-wider">Tasks</p>
                            </div>
                            <div className="w-px h-10 bg-white/20 mt-1"></div>
                            <div className="text-center">
                                <p className="text-2xl font-black text-white">{TOP_EARNERS[0].rating}</p>
                                <p className="text-[10px] uppercase font-medium text-indigo-200 tracking-wider">Rating</p>
                            </div>
                        </div>
                        <p className="text-5xl font-black text-white">{TOP_EARNERS[0].earned}</p>
                        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-indigo-200">Total Career Earnings</p>
                    </div>

                    {/* Rank 3 */}
                    <div className="md:mt-16 p-8 rounded-[3rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 relative text-center group">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-950 border-4 border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-xl">
                            <span className="text-xl font-black text-amber-700">#3</span>
                        </div>
                        <img src={TOP_EARNERS[2].avatar} className="w-20 h-20 rounded-full mx-auto mb-6 bg-slate-50 dark:bg-slate-900 shadow-inner group-hover:scale-105 transition-transform" />
                        <h3 className="text-lg font-bold mb-1">{TOP_EARNERS[2].name}</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{TOP_EARNERS[2].college}</p>
                        <div className="flex justify-center gap-4 mb-6">
                            <div className="text-center">
                                <p className="text-md font-bold text-indigo-600 dark:text-indigo-400">{TOP_EARNERS[2].tasks}</p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tasks</p>
                            </div>
                            <div className="text-center">
                                <p className="text-md font-bold text-indigo-600 dark:text-indigo-400">{TOP_EARNERS[2].rating}</p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Rating</p>
                            </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900 dark:text-white">{TOP_EARNERS[2].earned}</p>
                    </div>
                </div>

                {/* Rest of the List */}
                <div className="bg-white dark:bg-[#0B101B] rounded-[3rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-white/5">
                        <h2 className="text-xl font-bold flex items-center gap-3">
                            <TrendingUp className="w-5 h-5 text-indigo-600" /> Top Rising Stars
                        </h2>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Updated 2 mins ago</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {TOP_EARNERS.slice(3).map((student, i) => (
                            <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group cursor-default">
                                <div className="flex items-center gap-6">
                                    <span className="text-xl font-black text-slate-300 dark:text-slate-800 w-8">{i + 4}</span>
                                    <img src={student.avatar} className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 group-hover:scale-105 transition-transform" />
                                    <div>
                                        <h4 className="font-bold text-slate-900 dark:text-white">{student.name}</h4>
                                        <p className="text-xs text-slate-400 uppercase font-medium tracking-wider">{student.college}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-12">
                                     <div className="text-center hidden md:block">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">{student.tasks}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasks</p>
                                     </div>
                                     <div className="text-center flex items-center justify-center gap-1 bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-full">
                                        <Star className="w-3 h-3 text-amber-500 fill-current" />
                                        <p className="text-sm font-bold text-amber-600">{student.rating}</p>
                                     </div>
                                     <div className="text-right w-24">
                                        <p className="text-lg font-black text-slate-900 dark:text-white">{student.earned}</p>
                                     </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-8 text-center bg-slate-50/50 dark:bg-white/5">
                        <button className="text-indigo-600 dark:text-indigo-400 font-bold text-sm flex items-center gap-2 mx-auto hover:gap-3 transition-all">
                            View Full Community Rankings <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
