
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ShieldCheck, Zap, Globe,
  CheckCircle2, Wallet, Search, Star, Sparkles,
  PenTool, Code, GraduationCap, Layout,
  ChevronRight, ChevronDown, Lock, Heart,
  Shield, Fingerprint, Clock, MessageCircle,
  Users, Smartphone, Menu, Sun, Moon, X,
  BookOpen, Award, TrendingUp
} from 'lucide-react';
import { User } from '../types';

interface HomeProps {
  user: User | null;
  darkMode: boolean;
  toggleTheme: () => void;
}

/* ═══════════════════════════════════════
   REUSABLE COMPONENTS
   ═══════════════════════════════════════ */

const FloatingElement: React.FC<{ icon: React.ReactNode; className: string; delay?: string; duration?: string }> = ({ icon, className, delay = "0s", duration = "6s" }) => (
  <div 
    className={`absolute pointer-events-none opacity-20 dark:opacity-10 animate-float ${className}`}
    style={{ animationDelay: delay, animationDuration: duration }}
  >
    {icon}
  </div>
);

const GlassCard: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className = "", delay = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`glass-card rounded-3xl p-8 ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(30px)',
        transition: `all 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

const SectionHeading: React.FC<{ badge?: string; title: React.ReactNode; subtitle: string; align?: "center" | "left" }> = ({ badge, title, subtitle, align = "center" }) => (
  <div className={`mb-16 ${align === "center" ? "text-center" : "text-left"}`}>
    {badge && (
      <div className={`pill-badge bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20 mb-6 ${align === "center" ? "mx-auto" : ""} w-fit hover-scale-105 cursor-default`}>
        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        <span>{badge}</span>
      </div>
    )}
    <h2 className="text-3xl md:text-5xl font-extrabold mb-5 tracking-tight text-slate-900 dark:text-white leading-[1.15]">
      {title}
    </h2>
    <p className={`text-slate-500 dark:text-slate-400 text-lg leading-relaxed ${align === "center" ? "max-w-2xl mx-auto" : "max-w-xl"}`}>
      {subtitle}
    </p>
  </div>
);

const FAQItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => (
  <details className="group rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06] overflow-hidden transition-all hover:border-violet-200 dark:hover:border-violet-500/20">
    <summary className="flex items-center justify-between p-6 cursor-pointer list-none select-none">
      <span className="font-semibold text-slate-800 dark:text-white text-[15px] pr-4">{question}</span>
      <div className="w-7 h-7 rounded-full bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center shrink-0 transition-transform group-open:rotate-180">
        <ChevronDown className="w-4 h-4 text-violet-500" />
      </div>
    </summary>
    <div className="px-6 pb-6 text-slate-500 dark:text-slate-400 text-sm leading-relaxed border-t border-slate-50 dark:border-white/[0.04] pt-4">
      {answer}
    </div>
  </details>
);


/* ═══════════════════════════════════════
   MAIN HOME COMPONENT
   ═══════════════════════════════════════ */

export const Home: React.FC<HomeProps> = ({ user, darkMode, toggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#fafbfe] dark:bg-[#0a0a1a] text-slate-900 dark:text-white font-sans selection:bg-violet-500/20 selection:text-violet-900 dark:selection:text-violet-200 overflow-x-hidden relative transition-colors duration-400">

      {/* ═══ Ambient Blobs ═══ */}
      <div className="blob-ambient w-[500px] h-[500px] bg-violet-400 top-[-100px] left-[-100px]" />
      <div className="blob-ambient w-[400px] h-[400px] bg-pink-400 top-[200px] right-[-150px]" style={{ animationDelay: '5s' }} />
      <div className="blob-ambient w-[300px] h-[300px] bg-amber-300 bottom-[400px] left-[20%]" style={{ animationDelay: '10s' }} />

      {/* ═══ Dot Grid ═══ */}
      <div className="fixed inset-0 z-0 bg-grid-premium opacity-50 dark:opacity-30 pointer-events-none" />

      {/* ═══════════════════════════════════
          NAVBAR
         ═══════════════════════════════════ */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass-nav-scrolled py-2'
          : 'bg-transparent py-5'
      }`}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-all group-hover:scale-105">
              <span className="font-black text-white text-sm">TL</span>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              Task<span className="gradient-text-purple">Link</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {[
              { label: 'Features', id: 'features' },
              { label: 'How it Works', id: 'how-it-works' },
              { label: 'Security', id: 'security' },
              { label: 'FAQ', id: 'faq' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="px-4 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-all"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-violet-50 dark:hover:bg-white/5 transition-all text-slate-400 hover:text-violet-500 dark:hover:text-violet-400"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/post">
                  <button className="hidden sm:flex px-5 py-2.5 btn-shimmer rounded-xl font-semibold text-sm items-center gap-2">
                    Post Task <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link to="/dashboard">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 p-0.5">
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                      className="w-full h-full rounded-[inherit] object-cover"
                    />
                  </div>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/auth" className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  Log In
                </Link>
                <Link to="/auth">
                  <button className="px-6 py-2.5 btn-shimmer rounded-xl font-semibold text-sm">
                    Get Started
                  </button>
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 md:hidden flex items-center justify-center rounded-xl hover:bg-violet-50 dark:hover:bg-white/5 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white/95 dark:bg-[#0a0a1a]/95 backdrop-blur-2xl border-t border-violet-100/50 dark:border-violet-500/10 px-6 py-4 space-y-1">
            {['features', 'how-it-works', 'security', 'faq'].map(id => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="block w-full text-left px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-xl transition-all capitalize"
              >
                {id.replace(/-/g, ' ')}
              </button>
            ))}
            {!user && (
              <Link to="/auth" className="block">
                <button className="w-full mt-2 px-6 py-3 btn-shimmer rounded-xl font-semibold text-sm">
                  Get Started
                </button>
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* ═══════════════════════════════════
          HERO SECTION
         ═══════════════════════════════════ */}
      <section className="relative pt-36 pb-20 lg:pt-48 lg:pb-32 z-10 overflow-hidden">
        {/* Floating Icons Background */}
        <FloatingElement icon={<Code className="w-12 h-12" />} className="top-20 left-[10%]" delay="0s" duration="7s" />
        <FloatingElement icon={<PenTool className="w-8 h-8" />} className="top-40 right-[15%]" delay="1s" duration="5s" />
        <FloatingElement icon={<Globe className="w-10 h-10" />} className="bottom-20 left-[15%]" delay="2s" duration="8s" />
        <FloatingElement icon={<Award className="w-14 h-14" />} className="bottom-40 right-[10%]" delay="0.5s" duration="6s" />
        <FloatingElement icon={<Zap className="w-6 h-6" />} className="top-[60%] left-[5%]" delay="3s" duration="4s" />
        <FloatingElement icon={<Layout className="w-9 h-9" />} className="top-[30%] right-[5%]" delay="1.5s" duration="9s" />

        {/* Hero glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-violet-500/20 via-pink-500/15 to-amber-500/10 rounded-[100%] blur-[100px] -z-10" />

        <div className="max-w-4xl mx-auto px-6 text-center relative">
          {/* Badge */}
          <div className="animate-fade-in-up inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/5 border border-violet-100 dark:border-violet-500/15 text-violet-600 dark:text-violet-300 text-xs font-semibold mb-10 backdrop-blur-md shadow-sm cursor-default" style={{ animationDelay: '0ms' }}>
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 animate-pulse-soft" />
            <span>The Student Marketplace, Reimagined ✨</span>
          </div>

          {/* Main Heading */}
          <h1 className="animate-fade-in-up text-5xl md:text-7xl lg:text-[5.5rem] font-extrabold tracking-tight mb-8 leading-[1.08]" style={{ animationDelay: '100ms' }}>
            <span className="text-slate-900 dark:text-white">Your skills </span>
            <span className="gradient-text">deserve </span>
            <br />
            <span className="text-slate-900 dark:text-white">to be </span>
            <span className="gradient-text">rewarded.</span>
          </h1>

          {/* Subheading */}
          <p className="animate-fade-in-up text-lg md:text-xl text-slate-500 dark:text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed" style={{ animationDelay: '200ms' }}>
            The secure, student-only marketplace where you can outsource tasks, showcase talent, and earn — all within your campus network.
          </p>

          {/* CTA Buttons */}
          <div className="animate-fade-in-up flex flex-col sm:flex-row gap-4 justify-center items-center" style={{ animationDelay: '300ms' }}>
            <Link to={user ? "/post" : "/auth"} className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-[15px] btn-shimmer btn-premium-shine relative overflow-hidden group hover:scale-105 active:scale-95 transition-all">
                <span className="relative z-10 flex items-center justify-center gap-2.5">
                  Start Earning <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
            <Link to={user ? "/tasks" : "/auth"} className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-violet-300 dark:hover:border-violet-500/30 text-slate-700 dark:text-slate-300 rounded-2xl font-bold text-[15px] transition-all flex items-center justify-center gap-2.5 shadow-sm hover:shadow-xl hover:scale-105 active:scale-95">
                Browse Tasks
              </button>
            </Link>
          </div>

          {/* Trust badges */}
          <div className="animate-fade-in-up mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 dark:text-slate-500 text-sm" style={{ animationDelay: '500ms' }}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>Escrow Protected</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-500" />
              <span>Verified Students Only</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Instant Payouts</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          FEATURES BENTO GRID
         ═══════════════════════════════════ */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24 scroll-mt-24">
        <SectionHeading
          badge="Why TaskLink"
          title={<>Built for students, <br /><span className="gradient-text">by students.</span></>}
          subtitle="Everything you need to earn, learn, and connect — wrapped in a secure, beautiful experience."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Feature 1 — Large */}
          <GlassCard className="md:col-span-2 md:row-span-2 !p-0 overflow-hidden" delay={0}>
            <div className="p-10 md:p-12 relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-violet-50 dark:from-violet-500/20 dark:to-violet-500/10 flex items-center justify-center mb-7">
                <ShieldCheck className="w-7 h-7 text-violet-600 dark:text-violet-400" />
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
                Escrow-Secured Payments
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-lg max-w-lg leading-relaxed mb-8">
                Your money stays safe in our escrow vault until you approve the delivered work. No scams, no surprises — just peace of mind.
              </p>

              {/* Mini visual */}
              <div className="bg-slate-50 dark:bg-white/[0.03] rounded-2xl p-6 border border-slate-100 dark:border-white/[0.06] max-w-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Escrow Vault</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 text-[11px] font-semibold border border-green-100 dark:border-green-500/20">
                    Secured ✓
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">Funds release upon approval</p>
              </div>
            </div>
          </GlassCard>

          {/* Feature 2 */}
          <GlassCard delay={100}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-pink-50 dark:from-pink-500/20 dark:to-pink-500/10 flex items-center justify-center mb-5">
              <Zap className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Smart Pricing</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Our AI analyzes task complexity and market rates to suggest fair pricing instantly.
            </p>
          </GlassCard>

          {/* Feature 3 */}
          <GlassCard delay={200}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-500/20 dark:to-emerald-500/10 flex items-center justify-center mb-5">
              <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Verified Peers</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Every user is a verified college student. Your network is trusted and safe.
            </p>
          </GlassCard>

          {/* Feature 4 */}
          <GlassCard delay={300}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-500/20 dark:to-amber-500/10 flex items-center justify-center mb-5">
              <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Reputation System</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Build your profile with ratings and reviews to unlock premium opportunities.
            </p>
          </GlassCard>

          {/* Feature 5 */}
          <GlassCard delay={400}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-100 to-sky-50 dark:from-sky-500/20 dark:to-sky-500/10 flex items-center justify-center mb-5">
              <MessageCircle className="w-6 h-6 text-sky-600 dark:text-sky-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Real-time Chat</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Communicate instantly with task owners to clarify requirements and updates.
            </p>
          </GlassCard>

          {/* Feature 6 */}
          <GlassCard delay={500}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-50 dark:from-violet-500/20 dark:to-indigo-500/10 flex items-center justify-center mb-5">
              <Globe className="w-6 h-6 text-violet-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Campus Network</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Connect across colleges — find help from the hostel next door or nationwide.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* ═══════════════════════════════════
          CATEGORIES
         ═══════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <SectionHeading
          badge="Explore Skills"
          title={<>Popular <span className="gradient-text">categories.</span></>}
          subtitle="Discover the most in-demand skills in the student marketplace."
        />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { icon: <PenTool className="w-5 h-5" />, name: "Writing", gradient: "from-blue-500 to-cyan-500", bg: "from-blue-50 to-cyan-50 dark:from-blue-500/10 dark:to-cyan-500/10" },
            { icon: <Code className="w-5 h-5" />, name: "Coding", gradient: "from-violet-500 to-purple-500", bg: "from-violet-50 to-purple-50 dark:from-violet-500/10 dark:to-purple-500/10" },
            { icon: <Layout className="w-5 h-5" />, name: "Design", gradient: "from-pink-500 to-rose-500", bg: "from-pink-50 to-rose-50 dark:from-pink-500/10 dark:to-rose-500/10" },
            { icon: <GraduationCap className="w-5 h-5" />, name: "Academic", gradient: "from-indigo-500 to-blue-500", bg: "from-indigo-50 to-blue-50 dark:from-indigo-500/10 dark:to-blue-500/10" },
            { icon: <Search className="w-5 h-5" />, name: "Research", gradient: "from-amber-500 to-orange-500", bg: "from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10" },
            { icon: <Globe className="w-5 h-5" />, name: "Translation", gradient: "from-emerald-500 to-teal-500", bg: "from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10" },
          ].map((cat, i) => (
            <GlassCard key={i} className="!p-6 cursor-pointer group text-center hover-scale-105" delay={i * 80}>
              <div className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-gradient-to-br ${cat.bg} transition-all group-hover:rotate-6 duration-300`}>
                <span className={`bg-gradient-to-r ${cat.gradient} bg-clip-text transition-all group-hover:scale-110`}>{cat.icon}</span>
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm transition-colors group-hover:text-violet-600 dark:group-hover:text-violet-400">{cat.name}</h3>
            </GlassCard>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to={user ? "/tasks" : "/auth"} className="inline-flex items-center gap-2 text-violet-600 dark:text-violet-400 font-semibold text-sm hover:gap-3 transition-all">
            Explore all categories <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════
          HOW IT WORKS
         ═══════════════════════════════════ */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-6 py-24 scroll-mt-24">
        <SectionHeading
          badge="Simple Process"
          title={<>Three steps to <span className="gradient-text">earning.</span></>}
          subtitle="Getting started takes less than a minute. Here's your path to earning."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector */}
          <div className="hidden md:block absolute top-[56px] left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-transparent via-violet-300/40 dark:via-violet-500/20 to-transparent" />

          {[
            { step: "01", title: "Find or Post", desc: "Describe what you need or browse open tasks. Smart pricing helps you set fair rates.", icon: <Search className="w-7 h-7" />, color: "violet" },
            { step: "02", title: "Secure Payment", desc: "Deposit into escrow. Funds stay locked until you're fully satisfied with the work.", icon: <Lock className="w-7 h-7" />, color: "pink" },
            { step: "03", title: "Get it Done", desc: "Collaborate, deliver, and release payment seamlessly. Build your reputation.", icon: <CheckCircle2 className="w-7 h-7" />, color: "emerald" },
          ].map((item, i) => (
            <GlassCard key={i} className="!p-8 text-center relative" delay={i * 150}>
              <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 
                ${item.color === 'violet' ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400' :
                  item.color === 'pink' ? 'bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400' :
                  'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'}
                shadow-lg ${item.color === 'violet' ? 'shadow-violet-100 dark:shadow-violet-500/5' :
                  item.color === 'pink' ? 'shadow-pink-100 dark:shadow-pink-500/5' :
                  'shadow-emerald-100 dark:shadow-emerald-500/5'}`}
              >
                {item.icon}
              </div>
              <span className="text-[11px] font-bold text-violet-500 dark:text-violet-400 mb-3 block tracking-[0.2em] uppercase">
                Step {item.step}
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{item.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {item.desc}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════
          SECURITY SECTION
         ═══════════════════════════════════ */}
      <section id="security" className="py-24 px-6 scroll-mt-24">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-[2.5rem] bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.06] p-10 md:p-20 relative overflow-hidden">
            {/* Glow */}
            <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
              <div>
                <SectionHeading
                  badge="Enterprise Security"
                  title={<>Your trust is our <br /><span className="gradient-text">greatest asset.</span></>}
                  subtitle="Multi-layered security ensures every transaction and interaction is verified and protected."
                  align="left"
                />

                <div className="space-y-5 mt-10">
                  {[
                    { icon: <Fingerprint className="w-5 h-5" />, title: "Identity Verification", desc: "Every user verified via official student credentials." },
                    { icon: <Lock className="w-5 h-5" />, title: "Secure Escrow Vault", desc: "Funds locked safely until both parties agree on deliverables." },
                    { icon: <Shield className="w-5 h-5" />, title: "Active Moderation", desc: "Our team monitors platform activity to maintain community standards." },
                  ].map((item, i) => (
                    <GlassCard key={i} className="!p-5 !rounded-2xl flex gap-4 items-start" delay={i * 100}>
                      <div className="w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center shrink-0 text-violet-600 dark:text-violet-400">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800 dark:text-white mb-1">{item.title}</h4>
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>

              {/* Trust visual */}
              <div className="relative hidden lg:block">
                <div className="absolute -inset-6 bg-gradient-to-br from-violet-500/10 to-pink-500/10 rounded-[2.5rem] blur-3xl" />
                <div className="relative rounded-[2rem] bg-white/80 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06] backdrop-blur-xl p-10 space-y-5">
                  {/* Transaction visual */}
                  <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-white/[0.06]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">P</div>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase">Poster</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">Task Owner</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase text-right">Tasker</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">Freelancer</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">F</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                      <span className="text-sm font-semibold text-slate-800 dark:text-white">Funds in Escrow</span>
                    </div>
                    <span className="text-sm font-bold text-violet-600 dark:text-violet-400">Secured ✓</span>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm font-semibold text-slate-800 dark:text-white">Work Approved</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Released ✓</span>
                  </div>

                  <div className="pt-4 text-center">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                      🔒 End-to-end protection
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          COMMUNITY CTA
         ═══════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600 p-12 md:p-20 relative overflow-hidden shadow-2xl shadow-violet-500/20">
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                Join the student <br />movement. 🚀
              </h2>
              <p className="text-lg text-violet-100 mb-10 max-w-md leading-relaxed">
                We're more than a marketplace — we're a community building the future of peer-to-peer economies on campus.
              </p>
              <Link to={user ? "/dashboard" : "/auth"}>
                <button className="px-8 py-4 bg-white text-violet-700 rounded-2xl font-bold text-sm hover:bg-violet-50 transition-all shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]">
                  {user ? 'Go to Dashboard' : 'Join TaskLink for Free'}
                </button>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Students Verified", value: "Growing 🌱" },
                { label: "Tasks Available", value: "Explore →" },
                { label: "Avg. Completion", value: "Fast ⚡" },
                { label: "Satisfaction", value: "High 💜" },
              ].map((stat, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all cursor-default">
                  <p className="text-2xl font-extrabold text-white mb-1">{stat.value}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-100">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          MOBILE APP TEASER
         ═══════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-slate-50 via-violet-50/30 to-pink-50/30 dark:from-[#0f0f25] dark:via-[#0d0d20] dark:to-[#0a0a1a] border border-slate-100 dark:border-white/[0.06] p-12 md:p-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-violet-500/5 blur-[100px] rounded-full translate-x-1/2 pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="pill-badge bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20 mb-8 w-fit">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Coming Soon</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight">
                TaskLink in <br /><span className="gradient-text">your pocket.</span>
              </h2>
              <p className="text-lg text-slate-500 dark:text-slate-400 mb-10 leading-relaxed max-w-md">
                Get instant notifications, chat on the go, and manage your tasks effortlessly with our upcoming mobile experience.
              </p>

              <div className="flex flex-wrap gap-3">
                <div className="px-5 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center gap-3 cursor-pointer hover:scale-[1.03] transition-transform shadow-lg">
                  <div className="text-left">
                    <p className="text-[10px] font-semibold uppercase opacity-60">Coming to</p>
                    <p className="text-sm font-bold">App Store</p>
                  </div>
                </div>
                <div className="px-5 py-3 rounded-2xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 flex items-center gap-3 cursor-pointer hover:scale-[1.03] transition-transform">
                  <div className="text-left">
                    <p className="text-[10px] font-semibold uppercase opacity-60 text-slate-500">Coming to</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Play Store</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Phone mockup */}
            <div className="relative hidden lg:flex justify-center">
              <div className="absolute inset-0 bg-violet-500/10 rounded-full blur-[80px] scale-75" />
              <div className="relative w-[280px] h-[560px] bg-slate-900 rounded-[2.5rem] border-[6px] border-slate-800 shadow-2xl shadow-violet-500/10 overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-6 bg-slate-800 flex justify-center items-end pb-1">
                  <div className="w-20 h-[5px] bg-slate-700 rounded-full" />
                </div>
                <div className="p-5 pt-10 h-full bg-gradient-to-b from-[#fafbfe] to-violet-50 dark:from-[#0a0a1a] dark:to-[#0f0f25]">
                  <div className="w-full h-7 bg-violet-100 dark:bg-violet-500/10 rounded-lg mb-4" />
                  <div className="grid grid-cols-2 gap-2 mb-5">
                    <div className="h-16 bg-white dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5" />
                    <div className="h-16 bg-white dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5" />
                  </div>
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center">
                          <Zap className="w-4 h-4 text-violet-500" />
                        </div>
                        <div className="flex-1">
                          <div className="h-2 w-3/4 bg-slate-100 dark:bg-white/10 rounded mb-1.5" />
                          <div className="h-2 w-1/2 bg-slate-50 dark:bg-white/5 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          FAQ
         ═══════════════════════════════════ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-24 scroll-mt-24">
        <SectionHeading
          badge="Got Questions?"
          title={<>Frequently asked <span className="gradient-text">questions.</span></>}
          subtitle="Everything you need to know about the platform."
        />

        <div className="space-y-3">
          {[
            {
              question: "Is TaskLink free to join?",
              answer: "Yes! Joining TaskLink is completely free for all students. We only charge a small service fee when a task is successfully completed and payment is released."
            },
            {
              question: "How do payments work?",
              answer: "Payments are held in our secure escrow system. Once the task poster approves your delivered work, funds are instantly released to your TaskLink wallet, which you can withdraw to your bank account."
            },
            {
              question: "What if I'm not satisfied with the work?",
              answer: "You can raise a dispute through our resolution center. Our team reviews each case based on the original task requirements and ensures fair outcomes for both parties."
            },
            {
              question: "How is identity verified?",
              answer: "We require all users to verify their identity using their official college email or student ID card. This ensures a safe and trusted environment exclusively for students."
            },
            {
              question: "Can I use TaskLink across campuses?",
              answer: "Absolutely! TaskLink connects students across campuses nationwide. You can collaborate with peers from any verified institution."
            },
          ].map((faq, i) => (
            <FAQItem key={i} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════
          FINAL CTA
         ═══════════════════════════════════ */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-50/50 dark:via-violet-950/10 to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/10 dark:to-pink-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-violet-100 dark:shadow-violet-500/5">
            <Sparkles className="w-8 h-8 text-violet-600 dark:text-violet-400" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-slate-900 dark:text-white leading-tight">
            Ready to start your <br />
            <span className="gradient-text">journey?</span>
          </h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed">
            Join your campus peers on the most secure student marketplace. Sign up in seconds.
          </p>
          <Link to={user ? "/dashboard" : "/auth"}>
            <button className="px-10 py-4 btn-shimmer rounded-2xl font-semibold text-base hover:scale-[1.02] active:scale-[0.98] transition-transform">
              {user ? 'Go to Dashboard' : 'Create Free Account'}
            </button>
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════
          FOOTER
         ═══════════════════════════════════ */}
      <footer className="py-12 border-t border-slate-100 dark:border-white/[0.04] bg-white/50 dark:bg-[#0a0a1a]/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-md">
                <span className="font-bold text-white text-xs">TL</span>
              </div>
              <span className="font-semibold text-sm text-slate-500 dark:text-slate-400">
                TaskLink &copy; 2026
              </span>
            </div>
            <div className="flex gap-8 text-sm font-medium text-slate-400 dark:text-slate-500">
              <Link to="/safety" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Safety</Link>
              <Link to="/terms" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Terms</Link>
              <Link to="/privacy" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Privacy</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/[0.04] text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Made with 💜 for students, by students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
