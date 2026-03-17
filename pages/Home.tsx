
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/UI';
import {
  ArrowRight, ShieldCheck, Zap, Globe,
  CheckCircle2, Wallet,
  Search, Star, MapPin, Sparkles, BookOpen, Trophy,
  PenTool, Coffee, Code, GraduationCap,
  School,
  MessageCircle, Users, Layout, CreditCard,
  ChevronRight, Lock
} from 'lucide-react';
import { User } from '../types';

interface HomeProps {
  user: User | null;
  darkMode: boolean;
  toggleTheme: () => void;
}

const COLLEGES = ["IIT Bombay", "Delhi University", "BITS Pilani", "VIT Vellore", "SRM", "Manipal", "Amity", "Christ", "NIFT", "IIT Delhi"];

const CATEGORIES = [
  { icon: <PenTool className="w-6 h-6" />, name: "Writing & Content", count: "1.2k+ tasks", color: "blue" },
  { icon: <Code className="w-6 h-6" />, name: "Coding & Tech", count: "850+ tasks", color: "purple" },
  { icon: <Layout className="w-6 h-6" />, name: "Design & Creative", count: "640+ tasks", color: "pink" },
  { icon: <GraduationCap className="w-6 h-6" />, name: "Academic Help", count: "2.1k+ tasks", color: "indigo" },
  { icon: <Search className="w-6 h-6" />, name: "Research & Data", count: "420+ tasks", color: "amber" },
  { icon: <Globe className="w-6 h-6" />, name: "Translations", count: "310+ tasks", color: "green" },
];

const TESTIMONIALS = [
  {
    quote: "I earned enough to cover my monthly expenses just by helping peers with coding assignments. The platform is seamless.",
    author: "Rahul S.",
    college: "IIT Bombay",
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul"
  },
  {
    quote: "TaskLink made it so easy to find someone to design my project presentation. The escrow system gives me complete peace of mind.",
    author: "Sneha K.",
    college: "VIT Vellore",
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha"
  },
  {
    quote: "The verified peer system is a game changer. I know I'm working with real students from trusted institutions.",
    author: "Aniket M.",
    college: "BITS Pilani",
    rating: 4,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aniket"
  }
];

const FAQS = [
  {
    question: "Is TaskLink free to join?",
    answer: "Yes, joining TaskLink is completely free for all students. We only take a small service fee when a task is successfully completed."
  },
  {
    question: "How do I get paid?",
    answer: "Payments are held in our secure escrow system. Once the task owner approves your work, the funds are instantly released to your TaskLink wallet, which you can withdraw to your bank account."
  },
  {
    question: "What if the work is not satisfactory?",
    answer: "Our dispute resolution team is here to help. If there's an issue with the delivered work, you can raise a dispute, and we'll review the case based on the original task requirements."
  },
  {
    question: "How do I know the other person is a student?",
    answer: "We require all users to verify their identity using their official college email or ID card. This ensures a safe and trusted environment for everyone."
  }
];

const FEATURED_TASKS = [
  {
    title: "Project Presentation Design",
    category: "Design",
    price: "₹800",
    author: "Ishaan P.",
    deadline: "2 days left",
    college: "IIT Delhi",
    icon: <Layout className="w-5 h-5" />,
    color: "pink"
  },
  {
    title: "Python Script Debugging",
    category: "Coding",
    price: "₹1,200",
    author: "Aditi G.",
    deadline: "5 hours left",
    college: "VIT Vellore",
    icon: <Code className="w-5 h-5" />,
    color: "purple"
  },
  {
    title: "Content Writing for Blog",
    category: "Writing",
    price: "₹500",
    author: "Zayan K.",
    deadline: "1 day left",
    college: "MU",
    icon: <PenTool className="w-5 h-5" />,
    color: "blue"
  }
];

// --- Components ---

const SpotlightCard = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] p-8 shadow-sm ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition duration-300 opacity-0 group-hover:opacity-100"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(56, 189, 248, 0.1), transparent 40%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

const FeatureBento = () => {
  return (
    <div id="features" className="max-w-7xl mx-auto px-6 py-24 scroll-mt-20">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Why choose TaskLink?</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Built from the ground up to provide the ultimate student earning experience.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Large Card */}
        <SpotlightCard className="md:col-span-2 md:row-span-2 !p-0 overflow-hidden group border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
          <div className="p-10 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 flex items-center justify-center mb-6 border border-indigo-100 dark:border-indigo-500/30">
              <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">Escrow Secured Payments</h3>
            <p className="text-slate-600 dark:text-slate-400 text-lg max-w-md">
              We hold the funds safely until the work is approved. Neither party can scam the other.
            </p>
          </div>
          <div className="absolute right-0 bottom-0 w-2/3 h-2/3 bg-gradient-to-t from-indigo-50 to-transparent dark:from-indigo-950/50 border-t border-l border-slate-100 dark:border-slate-800 rounded-tl-3xl overflow-hidden translate-y-4 translate-x-4 transition-transform group-hover:translate-x-2 group-hover:translate-y-2">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                  <div className="h-2 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>
                <div className="px-2 py-1 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-bold border border-green-200 dark:border-green-500/30">
                  Funds Locked
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="h-2 w-2/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Tall Card */}
        <SpotlightCard className="md:row-span-2 border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white to-slate-50 dark:from-[#0B101B] dark:to-[#050912]">
          <div className="flex flex-col h-full">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/20 flex items-center justify-center mb-6 border border-blue-100 dark:border-blue-500/30">
              <Zap className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">AI Pricing</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-8 flex-1">
              Our AI analyzes task complexity to suggest fair market rates instantly.
            </p>

            <div className="mt-auto bg-slate-100 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 transition-transform hover:scale-[1.02]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-500">Suggested</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">₹850</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 w-3/4 h-full rounded-full"></div>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* New Card 1 */}
        <SpotlightCard className="border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
           <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-500/20 flex items-center justify-center mb-4 border border-green-100 dark:border-green-500/30">
              <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
           </div>
           <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Verified Peers</h3>
           <p className="text-slate-600 dark:text-slate-400 text-sm">Every user is a verified college student. Work within a trusted academic network.</p>
        </SpotlightCard>

        {/* New Card 2 */}
        <SpotlightCard className="border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
           <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-500/20 flex items-center justify-center mb-4 border border-purple-100 dark:border-purple-500/30">
              <MessageCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
           </div>
           <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Real-time Chat</h3>
           <p className="text-slate-600 dark:text-slate-400 text-sm">Communicate instantly with task owners and freelancers to clarify requirements.</p>
        </SpotlightCard>

        {/* New Card 3 */}
        <SpotlightCard className="border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
           <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-500/20 flex items-center justify-center mb-4 border border-amber-100 dark:border-amber-500/30">
              <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" />
           </div>
           <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Reputation System</h3>
           <p className="text-slate-600 dark:text-slate-400 text-sm">Build your profile with ratings and reviews to unlock higher-paying opportunities.</p>
        </SpotlightCard>

      </div>
    </div>
  );
};

export const Home: React.FC<HomeProps> = ({ user, darkMode, toggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white font-sans selection:bg-indigo-500/30 selection:text-indigo-800 dark:selection:text-indigo-200 overflow-x-hidden relative transition-colors duration-300">

      {/* Premium Grid Background */}
      <div className="fixed inset-0 z-0 bg-grid-premium opacity-60 dark:opacity-40 pointer-events-none"></div>
      <div className="fixed top-0 left-0 right-0 h-32 bg-gradient-to-b from-slate-50 dark:from-[#030712] to-transparent z-10 pointer-events-none transition-colors duration-300"></div>

      {/* Navbar */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b ${scrolled ? 'bg-white/80 dark:bg-[#030712]/80 backdrop-blur-xl border-slate-200 dark:border-white/5 py-4' : 'bg-transparent border-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              <span className="font-bold text-white text-sm">TL</span>
            </div>
            <span className="font-semibold text-lg tracking-tight text-slate-900 dark:text-white">TaskLink</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-400">
            <button onClick={() => scrollToSection('features')} className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-slate-900 dark:hover:text-white transition-colors">How it works</button>
            <Link to="/leaderboard" className="hover:text-slate-900 dark:hover:text-white transition-colors">Leaderboard</Link>
            <Link to="/academy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Academy</Link>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              {darkMode ? '☀️' : '🌙'}
            </button>
            {user ? (
              <Link to="/dashboard">
                <button className="px-4 py-2 rounded-full bg-slate-900 dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/20 text-white text-sm font-medium transition-colors border border-transparent dark:border-white/5">
                  Dashboard
                </button>
              </Link>
            ) : (
              <>
                <Link to="/auth" className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">Sign In</Link>
                <Link to="/auth">
                  <button className="px-5 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors shadow-lg shadow-slate-200 dark:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                    Get Started
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-40 pb-20 lg:pt-52 lg:pb-32 z-10 overflow-hidden">
        {/* Abstract Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/20 rounded-[100%] blur-[120px] -z-10 opacity-60 dark:opacity-30"></div>

        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-indigo-600 dark:text-indigo-300 text-xs font-medium mb-8 backdrop-blur-sm animate-fade-in hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-default shadow-sm dark:shadow-none">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 animate-pulse"></span>
            <span>The Student Economy v2.0 is here</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8 leading-[1.1] text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-b dark:from-white dark:via-white dark:to-slate-400">
            Turn your free time <br />
            into <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:text-white">income.</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            The premium marketplace for students. Outsource tasks securely, find verified peers, and build your reputation on campus.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to={user ? "/post" : "/auth"} className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-8 py-4 rounded-full font-bold text-sm text-white btn-shimmer relative overflow-hidden group border border-transparent dark:border-white/10 shadow-xl shadow-indigo-500/20 dark:shadow-none">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Start Earning Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
            <Link to="/tasks" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-full font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm dark:shadow-none">
                Browse Tasks
              </button>
            </Link>
          </div>

          {/* Social Proof / Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-slate-200 dark:border-white/10 opacity-80 animate-fade-in" style={{animationDelay: "0.2s"}}>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">5k+</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Active Students</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">₹1.2M</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Earned on TaskLink</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">12k+</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Tasks Completed</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">4.9/5</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Average Rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="py-12 border-y border-slate-200 dark:border-white/5 bg-white/50 dark:bg-[#030712]/50 backdrop-blur-sm overflow-hidden relative z-20 scroll-mt-20">
        <div className="flex animate-scroll whitespace-nowrap gap-20 items-center">
          {[...COLLEGES, ...COLLEGES].map((college, i) => (
            <div key={i} className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity cursor-default grayscale hover:grayscale-0">
              <School className="w-5 h-5 text-slate-900 dark:text-white" />
              <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{college}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Features Bento Grid */}
      <FeatureBento />

      {/* Categories Section */}
      <div className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white text-left">Popular Categories</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg text-left">Explore the most in-demand skills in the student economy.</p>
          </div>
          <Link to="/tasks" className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-2 hover:gap-3 transition-all">
            View all tasks <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <div key={i} className="group p-6 rounded-3xl bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/5 transition-all duration-300 cursor-pointer text-center">
              <div className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-transform group-hover:scale-110 duration-300
                ${cat.color === 'blue' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 
                  cat.color === 'purple' ? 'bg-purple-50 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400' :
                  cat.color === 'pink' ? 'bg-pink-50 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400' :
                  cat.color === 'indigo' ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400' :
                  cat.color === 'amber' ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400' :
                  'bg-green-50 dark:bg-green-500/20 text-green-600 dark:text-green-400'}`}>
                {cat.icon}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1 text-sm md:text-base">{cat.name}</h3>
              <p className="text-slate-500 dark:text-slate-500 text-xs">{cat.count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Tasks Section */}
      <div className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Trending Tasks</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-lg">Check out what's happening right now in the marketplace.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURED_TASKS.map((task, i) => (
            <div key={i} className="group relative p-8 rounded-[2rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 overflow-hidden">
              <div className="absolute top-0 right-0 p-6">
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  task.color === 'pink' ? 'bg-pink-50 dark:bg-pink-500/10 text-pink-600' :
                  task.color === 'purple' ? 'bg-purple-50 dark:bg-purple-500/10 text-purple-600' :
                  'bg-blue-50 dark:bg-blue-500/10 text-blue-600'
                }`}>
                  {task.category}
                </div>
              </div>

              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 
                ${task.color === 'pink' ? 'bg-pink-50 dark:bg-pink-500/20 text-pink-600' :
                  task.color === 'purple' ? 'bg-purple-50 dark:bg-purple-500/20 text-purple-600' :
                  'bg-blue-50 dark:bg-blue-500/20 text-blue-600'}`}>
                {task.icon}
              </div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{task.title}</h3>
              
              <div className="flex items-center gap-2 mb-8 text-sm text-slate-500">
                <MapPin className="w-4 h-4" />
                <span>{task.college}</span>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">Budget</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{task.price}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">Ends In</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{task.deadline}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link to="/tasks">
            <button className="px-8 py-3 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400 font-bold transition-all">
              Explore 1,200+ more tasks
            </button>
          </Link>
        </div>
      </div>

      {/* Academy & Leaderboard CTA Section */}
      <div className="py-24 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="p-10 rounded-[3rem] bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden group shadow-2xl shadow-indigo-500/20">
                <div className="relative z-10">
                    <Trophy className="w-12 h-12 mb-6 text-indigo-200" />
                    <h2 className="text-3xl font-bold mb-4">Community Rankings</h2>
                    <p className="text-indigo-100 mb-8 max-w-sm">See who's leading the pack and get inspired by the top earners in our student community.</p>
                    <Link to="/leaderboard">
                        <button className="px-6 py-3 bg-white text-indigo-600 rounded-2xl font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                            View Leaderboard <ChevronRight className="w-4 h-4" />
                        </button>
                    </Link>
                </div>
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
            </div>

            <div className="p-10 rounded-[3rem] bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 relative overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-500">
                <div className="relative z-10">
                    <BookOpen className="w-12 h-12 mb-6 text-indigo-600" />
                    <h2 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">TaskLink Academy</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-sm">Unlock your potential. Learn how to optimize your profile, set fair prices, and deliver top-tier work.</p>
                    <Link to="/academy">
                        <button className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl font-bold flex items-center gap-2 hover:gap-3 transition-all">
                            Start Learning <ChevronRight className="w-4 h-4" />
                        </button>
                    </Link>
                </div>
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors"></div>
            </div>
        </div>
      </div>

      {/* Steps / Process */}
      <div id="how-it-works" className="py-32 px-6 max-w-7xl mx-auto border-t border-slate-200 dark:border-white/5 scroll-mt-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">How it works</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-lg">Your path to earning starts with 3 simple steps.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-[44px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent"></div>
          
          {[
            { step: "01", title: "Find or Post", desc: "Describe what you need, or browse open tasks. Our AI helps price it fairly in seconds.", icon: <Search className="w-8 h-8 text-indigo-600 dark:text-indigo-400" /> },
            { step: "02", title: "Secure Funds", desc: "Deposit money into escrow for peace of mind. It stays safe until you're satisfied.", icon: <Lock className="w-8 h-8 text-indigo-600 dark:text-indigo-400" /> },
            { step: "03", title: "Get it Done", desc: "Collaborate, submit your work, and release payment effortlessly when completed.", icon: <CheckCircle2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" /> }
          ].map((item, i) => (
            <div key={i} className="relative group cursor-default text-center px-4">
              <div className="w-24 h-24 mx-auto bg-white dark:bg-[#0B101B] border-2 border-slate-100 dark:border-slate-800 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-slate-200 dark:shadow-[0_0_30px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:border-indigo-500/50 transition-all duration-300 relative z-10">
                {item.icon}
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-500 mb-3 block tracking-widest uppercase">{`Step ${item.step}`}</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{item.title}</h3>
              <p className="text-slate-600 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-300 transition-colors leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-24 px-6 bg-slate-100/50 dark:bg-[#050912] border-y border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Loved by Students</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-lg">Hear from the thousands of students already using TaskLink.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, index) => (
                    <Star key={index} className={`w-4 h-4 ${index < t.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 dark:text-slate-800'}`} />
                  ))}
                </div>
                <p className="text-slate-700 dark:text-slate-300 mb-8 italic text-lg leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.avatar} alt={t.author} className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800" />
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{t.author}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-500 font-medium uppercase tracking-wider">{t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-32 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Common Questions</h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">Everything you need to know about the platform.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div key={i} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] overflow-hidden transition-all duration-300">
              <details className="group">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <span className="font-bold text-slate-900 dark:text-white text-lg">{faq.question}</span>
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center transition-transform group-open:rotate-180">
                    <ChevronRight className="w-4 h-4 rotate-90" />
                  </div>
                </summary>
                <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4">
                  {faq.answer}
                </div>
              </details>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-50 dark:via-indigo-950/20 to-transparent pointer-events-none"></div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="w-16 h-16 bg-white dark:bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-2xl">
            <Sparkles className="w-8 h-8 text-indigo-600 dark:text-white" />
          </div>
          <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight text-slate-900 dark:text-white">
            Ready to join the <br />
            <span className="text-indigo-600 dark:text-indigo-400">TaskLink</span> network?
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 max-w-xl mx-auto">
            Join thousands of students earning money and getting things done on the most secure campus marketplace.
          </p>
          <Link to="/auth">
            <button className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-black rounded-full font-bold text-base hover:bg-slate-800 dark:hover:bg-slate-200 transition-all hover:scale-105 shadow-xl shadow-slate-200 dark:shadow-[0_0_40px_rgba(255,255,255,0.2)]">
              Join for Free
            </button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#030712]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white dark:bg-white/10 flex items-center justify-center text-slate-900 dark:text-white font-bold text-xs border border-slate-200 dark:border-white/10 shadow-sm">TL</div>
            <span className="font-bold text-sm text-slate-600 dark:text-slate-300">TaskLink &copy; 2026</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-slate-500 dark:text-slate-500">
            <Link to="/safety" className="hover:text-slate-900 dark:hover:text-white transition-colors">Safety Guide</Link>
            <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
