
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Zap, Star, Play, Lightbulb, ArrowLeft, ChevronRight, Code, PenTool, Layout } from 'lucide-react';

export const Academy: React.FC = () => {
    const COURSES = [
        {
            title: "Mastering the Student Economy",
            desc: "Learn how to build a high-rating profile and land your first high-paying task.",
            icon: <Star className="w-6 h-6 text-amber-500" />,
            level: "Beginner",
            time: "15 mins",
            id: 1
        },
        {
            title: "Coding for Cash",
            desc: "Expert tips on delivering top-tier code for student projects and assignments.",
            icon: <Code className="w-6 h-6 text-purple-500" />,
            level: "Intermediate",
            time: "45 mins",
            id: 2
        },
        {
            title: "Effective Content Writing",
            desc: "How to write blogs and research papers that get approved instantly.",
            icon: <PenTool className="w-6 h-6 text-blue-500" />,
            level: "Beginner",
            time: "30 mins",
            id: 3
        }
    ];

    const TIPS = [
        "Always communicate clearly before starting a task.",
        "Submit work before the deadline for better ratings.",
        "Keep your portfolio updated with your best work.",
        "Be polite and professional in the chat."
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
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">TaskLink Academy</h1>
                            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl">Learn the skills you need to dominate the student marketplace and maximize your earnings.</p>
                        </div>
                        <div className="bg-indigo-600 px-6 py-4 rounded-3xl text-white shadow-xl shadow-indigo-500/20">
                            <p className="text-sm font-bold uppercase tracking-widest mb-1 opacity-80">Your Progress</p>
                            <div className="flex items-center gap-4">
                                <span className="text-3xl font-black">24%</span>
                                <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                                    <div className="w-1/4 h-full bg-white"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                             <BookOpen className="w-6 h-6 text-indigo-500" /> Featured Courses
                        </h2>
                        
                        <div className="grid gap-6">
                            {COURSES.map(course => (
                                <div key={course.id} className="group p-6 rounded-[2rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 cursor-pointer">
                                    <div className="flex items-start gap-6">
                                        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-100 dark:border-slate-800 shrink-0 group-hover:scale-110 transition-transform">
                                            {course.icon}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{course.level}</span>
                                                <span className="text-xs text-slate-400">{course.time}</span>
                                            </div>
                                            <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{course.title}</h3>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">{course.desc}</p>
                                            <div className="flex items-center text-indigo-600 dark:text-indigo-400 text-sm font-bold gap-1">
                                                Start Learning <ChevronRight className="w-4 h-4" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                         <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                            <div className="relative z-10">
                                <Zap className="w-10 h-10 mb-6 text-indigo-200" />
                                <h3 className="text-2xl font-bold mb-4">Quick Tips</h3>
                                <ul className="space-y-4">
                                    {TIPS.map((tip, i) => (
                                        <li key={i} className="flex gap-3 text-sm leading-relaxed text-indigo-50">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-1.5 shrink-0"></div>
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12 blur-2xl"></div>
                        </div>

                        <div className="p-8 rounded-[2rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800">
                             <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                                <Lightbulb className="w-5 h-5 text-amber-500" /> Did You Know?
                             </h3>
                             <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                                Students who complete at least 2 courses in the Academy earn <strong>3x more</strong> on average and have <strong>40% higher ratings</strong>.
                             </p>
                             <button className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-900 font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                                Browse All Resources
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
