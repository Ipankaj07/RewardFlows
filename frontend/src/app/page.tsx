"use client";

import { useAuth } from "@/context/AuthContext";
import {
    ArrowRight,
    BarChart3,
    Gift,
    Globe,
    Layers,
    Menu,
    ShieldCheck,
    Star,
    TrendingUp,
    Users,
    X,
    Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Scroll Reveal Hook ──────────────────────────────────────────────────────

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

function RevealSection({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

// ─── Feature Data ────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: TrendingUp,
    title: "Commission Tracking",
    desc: "Automatically calculate and track consultant commissions with tiered rates, overrides, and real-time balance updates.",
    color: "text-green-600 bg-green-50",
  },
  {
    icon: Star,
    title: "Loyalty Points",
    desc: "Reward customers with points on every purchase. Configurable earning rates and automatic balance management.",
    color: "text-yellow-600 bg-yellow-50",
  },
  {
    icon: Gift,
    title: "Redemption Catalog",
    desc: "Let users redeem points for products, vouchers, or cash. Full catalog management with admin controls.",
    color: "text-purple-600 bg-purple-50",
  },
  {
    icon: Globe,
    title: "Multi-Tenant SaaS",
    desc: "Each organization gets an isolated workspace. One platform, unlimited businesses, complete data separation.",
    color: "text-blue-600 bg-blue-50",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    desc: "Admin, Consultant, and Customer roles with granular permissions. Everyone sees exactly what they need.",
    color: "text-red-600 bg-red-50",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Interactive dashboards with revenue trends, sales charts, goal tracking, and performance insights.",
    color: "text-indigo-600 bg-indigo-50",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Create Your Organization",
    desc: "Sign up in seconds. Your isolated workspace is ready instantly with default settings.",
    icon: Layers,
  },
  {
    num: "02",
    title: "Configure & Invite",
    desc: "Set commission rates, loyalty rules, and invite your team. Add products and catalog items.",
    icon: Users,
  },
  {
    num: "03",
    title: "Grow & Reward",
    desc: "Record purchases, track commissions, award points, and watch your business scale effortlessly.",
    icon: Zap,
  },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { user } = useAuth();
  const ctaHref = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Go to Dashboard" : "Get Started";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Smooth scroll for "Learn More"
  const scrollToFeatures = useCallback(() => {
    document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs sm:text-sm">
              RF
            </div>
            <span className="font-bold text-gray-900 text-base sm:text-lg">RewardFlow</span>
          </Link>

          {/* Desktop menu */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="btn-primary text-sm flex items-center gap-2"
              >
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="btn-primary text-sm flex items-center gap-2"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3 shadow-lg">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary text-sm flex items-center justify-center gap-2 w-full"
              >
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary text-sm flex items-center justify-center gap-2 w-full"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
            <button
              onClick={scrollToFeatures}
              className="block w-full text-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors py-2"
            >
              Features
            </button>
          </div>
        )}
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-[10%] w-48 sm:w-72 h-48 sm:h-72 bg-brand-200 rounded-full blur-3xl opacity-50 animate-float" />
          <div className="absolute top-40 right-[10%] w-64 sm:w-96 h-64 sm:h-96 bg-blue-200 rounded-full blur-3xl opacity-40 animate-float-delayed" />
          <div className="hidden sm:block absolute bottom-20 left-[20%] w-64 h-64 bg-purple-200 rounded-full blur-3xl opacity-30 animate-pulse-slow" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>

        {/* Floating accent shapes - hidden on mobile */}
        <div className="hidden md:block absolute top-28 right-[15%] animate-float opacity-30">
          <Star className="h-10 w-10 text-yellow-500 drop-shadow-lg" fill="currentColor" />
        </div>
        <div className="hidden md:block absolute top-48 left-[12%] animate-float-delayed opacity-25">
          <Gift className="h-12 w-12 text-purple-500 drop-shadow-lg" />
        </div>
        <div className="hidden lg:block absolute bottom-20 right-[20%] animate-bounce-slow opacity-25">
          <TrendingUp className="h-10 w-10 text-green-500 drop-shadow-lg" />
        </div>
        <div className="hidden lg:block absolute top-60 right-[8%] animate-pulse-slow opacity-20">
          <BarChart3 className="h-8 w-8 text-brand-500" />
        </div>
        <div className="hidden lg:block absolute bottom-32 left-[8%] animate-float opacity-20">
          <Users className="h-9 w-9 text-blue-500" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="animate-fade-in-up inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs sm:text-sm font-medium mb-4 sm:mb-6 shadow-sm hover:shadow-md transition-shadow cursor-default">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            <span className="hidden xs:inline">Commission & Loyalty</span>
            <span className="xs:hidden">Rewards</span> Platform
          </div>

          {/* Headline */}
          <h1 className="animate-fade-in-up delay-100 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-[1.15] sm:leading-[1.1] tracking-tight">
            Automate Commissions.{" "}
            <span className="bg-gradient-to-r from-brand-600 via-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient-x bg-[length:200%_auto]">
              Reward Loyalty.
            </span>{" "}
            <span className="hidden sm:inline">Grow Your Business.</span>
            <span className="sm:hidden">Grow.</span>
          </h1>

          {/* Subtitle */}
          <p className="animate-fade-in-up delay-200 mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed px-2">
            The all-in-one platform for managing consultant commissions, customer
            loyalty points, and redemption programs.
          </p>

          {/* CTAs */}
          <div className="animate-fade-in-up delay-300 mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 sm:px-0">
            <Link
              href={ctaHref}
              className="group btn-primary text-sm sm:text-base px-6 sm:px-8 py-2.5 sm:py-3 flex items-center gap-2 shadow-lg shadow-brand-600/20 hover:shadow-xl hover:shadow-brand-600/30 transition-all hover:-translate-y-0.5 w-full sm:w-auto justify-center"
            >
              {ctaLabel} <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              onClick={scrollToFeatures}
              className="btn-secondary text-sm sm:text-base px-6 sm:px-8 py-2.5 sm:py-3 hover:-translate-y-0.5 transition-all w-full sm:w-auto"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* ── Trust Indicators Section ───────────────────────────────────────── */}
      <section className="py-10 sm:py-16 bg-white border-y border-gray-100 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-48 sm:w-64 h-48 sm:h-64 bg-brand-50 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-0 right-1/4 w-48 sm:w-64 h-48 sm:h-64 bg-blue-50 rounded-full blur-3xl opacity-50" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {[
              {
                icon: ShieldCheck,
                title: "Enterprise Security",
                desc: "Bank-grade encryption, role-based access, and complete data isolation per organization.",
                color: "text-green-600 bg-green-50 group-hover:bg-green-100",
              },
              {
                icon: Globe,
                title: "Multi-Currency Support",
                desc: "Accept payments and track commissions in INR, USD, GBP, EUR and more currencies.",
                color: "text-blue-600 bg-blue-50 group-hover:bg-blue-100",
              },
              {
                icon: Zap,
                title: "Get Started Free",
                desc: "No credit card required. Set up your organization in minutes and start tracking.",
                color: "text-purple-600 bg-purple-50 group-hover:bg-purple-100",
              },
            ].map((item, i) => (
              <RevealSection key={item.title} delay={i * 0.1}>
                <div className="group flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 cursor-default">
                  <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl ${item.color} flex items-center justify-center transition-all duration-300 group-hover:scale-110`}>
                    <item.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-0.5 sm:mb-1 group-hover:text-brand-600 transition-colors">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Platform Stats Section ─────────────────────────────────────────── */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <RevealSection className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
              Trusted by growing businesses
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Join organizations that have simplified their commission and loyalty management
            </p>
          </RevealSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {[
              { value: "10K+", label: "Organizations", icon: Layers },
              { value: "₹50M+", label: "Commissions", icon: TrendingUp },
              { value: "1M+", label: "Points Awarded", icon: Star },
              { value: "99.9%", label: "Uptime SLA", icon: ShieldCheck },
            ].map((stat, i) => (
              <RevealSection key={stat.label} delay={i * 0.1}>
                <div className="text-center p-4 sm:p-5 lg:p-6 rounded-xl sm:rounded-2xl bg-white/5 backdrop-blur border border-white/10 hover:bg-white/10 transition-colors">
                  <stat.icon className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-brand-400 mx-auto mb-2 sm:mb-3" />
                  <p className="text-xl sm:text-2xl lg:text-4xl font-bold text-white mb-0.5 sm:mb-1">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview Section ──────────────────────────────────────── */}
      <section className="py-12 sm:py-20 lg:py-28 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center mb-8 sm:mb-12">
            <p className="text-brand-600 font-semibold text-xs sm:text-sm uppercase tracking-wider mb-2 sm:mb-3">
              Dashboard Preview
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
              Everything at a glance
            </h2>
            <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto px-4">
              Real-time insights into revenue, commissions, and loyalty points
            </p>
          </RevealSection>

          <RevealSection>
            <div className="relative mx-auto max-w-5xl">
              <div className="rounded-2xl border border-gray-200 shadow-2xl shadow-gray-900/10 overflow-hidden bg-white">
                {/* Browser chrome */}
                <div className="bg-gray-100 px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 border-b border-gray-200">
                  <div className="flex gap-1 sm:gap-1.5">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-400" />
                    <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-yellow-400" />
                    <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white rounded-md px-2 sm:px-4 py-0.5 sm:py-1 text-[10px] sm:text-xs text-gray-400 border border-gray-200">
                      app.rewardflow.io
                    </div>
                  </div>
                </div>
                {/* Dashboard content */}
                <div className="p-3 sm:p-4 lg:p-6 bg-gray-50">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-6">
                    {[
                      { label: "Total Revenue", value: "₹142K", change: "+12.5%", color: "text-green-600", icon: TrendingUp },
                      { label: "Commission", value: "₹28K", change: "+8.2%", color: "text-green-600", icon: Users },
                      { label: "Points", value: "284K", change: "+24.3%", color: "text-green-600", icon: Star },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-1 sm:mb-2 lg:mb-3">
                          <p className="text-xs sm:text-sm font-medium text-gray-500">{stat.label}</p>
                          <stat.icon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                        </div>
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{stat.value}</p>
                        <p className={`text-xs sm:text-sm font-medium mt-0.5 sm:mt-1 ${stat.color}`}>{stat.change}</p>
                      </div>
                    ))}
                  </div>
                  {/* Revenue Chart */}
                  <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 border border-gray-200">
                    <div className="flex items-center justify-between mb-2 sm:mb-4">
                      <p className="text-xs sm:text-sm font-medium text-gray-700">Revenue Overview</p>
                      <span className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded bg-brand-50 text-brand-600 font-medium">Monthly</span>
                    </div>
                    <div className="h-20 sm:h-32 lg:h-44 flex items-end gap-0.5 sm:gap-2 lg:gap-3">
                      {[40, 65, 45, 80, 55, 75, 90, 60, 85, 70, 95, 78].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-0.5 sm:gap-1">
                          <span className="hidden lg:block text-[8px] sm:text-[10px] font-medium text-gray-500">
                            ₹{Math.round(h * 1.5)}k
                          </span>
                          <div
                            className="w-full rounded-sm sm:rounded-md bg-gradient-to-t from-brand-600 to-brand-400 hover:from-brand-700 hover:to-brand-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                            style={{ height: `${h * 0.7}px`, minHeight: '8px' }}
                          />
                          <span className="text-[6px] sm:text-[8px] lg:text-[10px] text-gray-400">
                            {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][i]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────────── */}
      <section id="features" className="py-12 sm:py-20 lg:py-28 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center mb-10 sm:mb-16">
            <p className="text-brand-600 font-semibold text-xs sm:text-sm uppercase tracking-wider mb-2 sm:mb-3">
              Features
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
              Everything you need to manage rewards
            </h2>
            <p className="mt-3 sm:mt-4 text-gray-500 max-w-2xl mx-auto text-sm sm:text-base lg:text-lg px-4">
              From commission calculations to loyalty redemptions, RewardFlow
              handles the complexity so you can focus on growth.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {FEATURES.map((f, i) => (
              <RevealSection key={f.title} delay={i * 0.08}>
                <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-100 p-4 sm:p-5 lg:p-6 h-full hover:shadow-lg hover:border-gray-200 transition-all duration-300 group">
                  <div
                    className={`inline-flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl ${f.color} mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <f.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1.5 sm:mb-2">
                    {f.title}
                  </h3>
                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">{f.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────────── */}
      <section className="py-12 sm:py-20 lg:py-28 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center mb-8 sm:mb-12 lg:mb-16">
            <p className="text-brand-600 font-semibold text-xs sm:text-sm uppercase tracking-wider mb-2 sm:mb-3">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
              Up and running in minutes
            </h2>
          </RevealSection>

          {/* Steps with proper connector */}
          <div className="relative">
            {/* Connector line - positioned behind the icons */}
            <div className="hidden md:block absolute top-10 left-[16.67%] right-[16.67%] h-0.5">
              <div className="h-full bg-gradient-to-r from-brand-200 via-brand-300 to-brand-200 rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative z-10">
              {STEPS.map((step, i) => (
                <RevealSection key={step.num} delay={i * 0.12}>
                  <div className="text-center">
                    {/* Icon container with white background to cover the line */}
                    <div className="inline-flex flex-col items-center">
                      <div className="relative bg-white p-1 sm:p-2">
                        <div className="relative h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20 rounded-xl sm:rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
                          <step.icon className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8" />
                          <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 rounded-full bg-brand-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center shadow-lg">
                            {step.num}
                          </span>
                        </div>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mt-5 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                      {step.desc}
                    </p>
                  </div>
                </RevealSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Platform Highlights ────────────────────────────────────────────── */}
      <section className="py-12 sm:py-20 lg:py-28 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <RevealSection>
            <div className="bg-gradient-to-br from-brand-600 to-blue-700 rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-16 text-center text-white relative overflow-hidden">
              {/* Background decorations */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-12 -mb-12" />

              <h2 className="text-xl sm:text-2xl lg:text-4xl font-bold mb-3 sm:mb-4 relative z-10">
                Built for scale. Designed for simplicity.
              </h2>
              <p className="text-blue-100 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto mb-6 sm:mb-8 lg:mb-10 relative z-10 px-2">
                Whether you manage 10 consultants or 10,000, RewardFlow scales
                with your business. Multi-tenant architecture ensures every
                organization gets enterprise-grade performance.
              </p>

              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
                {[
                  { v: "3", l: "User Roles" },
                  { v: "4+", l: "Payout Methods" },
                  { v: "Real-Time", l: "Balance Updates" },
                  { v: "100%", l: "Multi-Tenant" },
                ].map((s) => (
                  <div
                    key={s.l}
                    className="bg-white/10 backdrop-blur rounded-xl p-4"
                  >
                    <p className="text-2xl font-bold">{s.v}</p>
                    <p className="text-xs text-blue-200 mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────────── */}
      <section className="py-12 sm:py-20 lg:py-28 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <RevealSection>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Ready to streamline your reward program?
            </h2>
            <p className="text-gray-500 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 lg:mb-10 px-2">
              Join businesses that use RewardFlow to automate commissions, engage
              customers, and drive growth.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href={ctaHref}
                className="btn-primary text-base px-10 py-3.5 flex items-center gap-2 shadow-lg shadow-brand-600/20 hover:shadow-xl hover:shadow-brand-600/30 transition-all"
              >
                {ctaLabel} <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
        {/* Large translucent background text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <span className="text-[8rem] sm:text-[12rem] lg:text-[16rem] font-black text-gray-100 tracking-tight whitespace-nowrap">
            RewardFlow
          </span>
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 lg:py-16">
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-brand-500/30">
                RF
              </div>
              <span className="font-bold text-xl text-gray-900">RewardFlow</span>
            </div>
            <p className="text-sm text-gray-500 text-center max-w-md">
              The complete platform for commission tracking, loyalty programs, and reward management.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-brand-600 transition-colors">Privacy</a>
              <a href="#" className="text-gray-400 hover:text-brand-600 transition-colors">Terms</a>
              <a href="#" className="text-gray-400 hover:text-brand-600 transition-colors">Contact</a>
            </div>
            <p className="text-xs text-gray-400">
              &copy; {new Date().getFullYear()} RewardFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
