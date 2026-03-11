
import React from 'react';
import { FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Terms: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white transition-colors duration-300">
            <div className="max-w-4xl mx-auto px-6 py-12">
                <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-6">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>
                <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>

                <div className="bg-white dark:bg-[#0B101B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <p className="text-slate-600 dark:text-slate-400">Last updated: February 2026</p>

                    <section>
                        <h2 className="text-xl font-bold mb-3">1. Acceptance of Terms</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            By accessing or using TaskLink, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">2. User Eligibility</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            TaskLink is exclusive to university students. You must have a valid university email address (.edu or equivalent) and Student ID to verify your account and use the full features of the platform.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">3. User Responsibilities</h2>
                        <ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
                            <li>You are responsible for maintaining the confidentiality of your account.</li>
                            <li>You agree to provide accurate and complete information.</li>
                            <li>You agree not to post illegal, offensive, or harmful content.</li>
                            <li>You agree to complete tasks to the best of your ability once accepted.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">4. Payments and Fees</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            TaskLink charges a small platform fee on completed tasks to maintain the service.
                            All payments are processed securely through our Escrow system.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">5. Termination</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            We reserve the right to terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};
