
import React from 'react';
import { Shield, AlertTriangle, Lock, Eye, Flag, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const Safety: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white transition-colors duration-300">
            <div className="max-w-4xl mx-auto px-6 py-12">
                <div className="mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-6">
                        <ArrowLeft className="w-4 h-4" /> Back to Home
                    </Link>
                    <h1 className="text-4xl font-bold mb-4">Safety Guide</h1>
                    <p className="text-lg text-slate-600 dark:text-slate-400">Your safety is our top priority. Here's how we keep TaskLink secure and what you can do to stay safe.</p>
                </div>

                <div className="space-y-8">
                    {/* Escrow Section */}
                    <div className="bg-white dark:bg-[#0B101B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shrink-0">
                                <Lock className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-3">Escrow Protection</h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                                    Never pay outside the platform. TaskLink uses an Escrow system to hold funds securely.
                                    The money is deducted from the Poster's wallet when a task is assigned but is only released to the Tasker
                                    when the work is marked as completed and approved.
                                </p>
                                <ul className="space-y-2">
                                    <li className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <CheckCircle className="w-4 h-4 text-green-500" /> Payment is guaranteed for completed work.
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <CheckCircle className="w-4 h-4 text-green-500" /> Refunds are available for cancelled tasks.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Offline Safety */}
                    <div className="bg-white dark:bg-[#0B101B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/20 flex items-center justify-center border border-amber-100 dark:border-amber-500/30 shrink-0">
                                <Eye className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-3">Meeting in Person</h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                                    For offline tasks (like delivery or physical help), always prioritize your personal safety.
                                </p>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                        <h3 className="font-semibold mb-2">Public Places</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Always meet in well-lit, public locations like campus centers, libraries, or coffee shops.</p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                        <h3 className="font-semibold mb-2">Verify Identity</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Ask to see their Student ID card to confirm it matches their TaskLink profile.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Reporting */}
                    <div className="bg-white dark:bg-[#0B101B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-500/20 flex items-center justify-center border border-red-100 dark:border-red-500/30 shrink-0">
                                <Flag className="w-6 h-6 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-3">Reporting Suspicious Activity</h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                                    If you encounter suspicious behavior, scams, or harassment, report it immediately.
                                </p>
                                <p className="text-slate-600 dark:text-slate-400">
                                    Use the "Report" button on the task or user profile, or email us directly at <a href="mailto:safety@tasklink.in" className="text-indigo-600 dark:text-indigo-400 hover:underline">safety@tasklink.in</a>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
