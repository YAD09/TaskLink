
import React from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Privacy: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white transition-colors duration-300">
            <div className="max-w-4xl mx-auto px-6 py-12">
                <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-6">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>
                <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

                <div className="bg-white dark:bg-[#0B101B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <p className="text-slate-600 dark:text-slate-400">Last updated: February 2026</p>

                    <section>
                        <h2 className="text-xl font-bold mb-3">1. Information We Collect</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            We collect information you provide directly to us, such as your name, university email, college name, and student ID for verification. We also collect transaction data related to tasks and payments.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">2. How We Use Information</h2>
                        <ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
                            <li>To provide, maintain, and improve our services.</li>
                            <li>To verify your student status and identity.</li>
                            <li>To process payments and prevent fraud.</li>
                            <li>To send you important notices and updates.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">3. Data Sharing</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            We do not sell your personal data. We may share data with third-party service providers (like payment processors) solely for the purpose of providing our services.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">4. Security</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-3">5. Contact Us</h2>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@tasklink.in" className="text-indigo-600 dark:text-indigo-400 hover:underline">privacy@tasklink.in</a>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};
