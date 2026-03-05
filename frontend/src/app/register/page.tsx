"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface RegisterFormState {
  organizationName: string;
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const INITIAL_FORM_STATE: RegisterFormState = {
  organizationName: "",
  firstName: "",
  lastName: "",
  mobile: "",
  email: "",
  password: "",
  confirmPassword: "",
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<RegisterFormState>(INITIAL_FORM_STATE);
  const [busy, setBusy] = useState(false);

  const update = (field: keyof RegisterFormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.mobile.length < 10) {
      return toast.error("Mobile number must be at least 10 digits");
    }
    if (form.password !== form.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    if (form.password.length < 8) {
      return toast.error("Password must be at least 8 characters");
    }
    setBusy(true);
    try {
      await register({
        organizationName: form.organizationName,
        firstName: form.firstName,
        lastName: form.lastName,
        mobile: form.mobile,
        email: form.email || undefined,
        password: form.password,
      });
      toast.success("Account created!");
      router.replace("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Registration failed";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-600 via-brand-700 to-blue-800 overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-[10%] w-72 h-72 bg-brand-400/30 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-[10%] w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center font-bold text-lg">
              RF
            </div>
            <span className="font-bold text-xl">RewardFlow</span>
          </Link>

          {/* Main content */}
          <div className="max-w-md">
            <h1 className="text-4xl font-bold leading-tight">
              Start Your Journey
              <span className="block text-brand-200">Today</span>
            </h1>
            <p className="mt-6 text-brand-100 text-lg leading-relaxed">
              Join thousands of organizations using RewardFlow to automate commissions, reward loyalty, and scale their business.
            </p>

            {/* Feature highlights */}
            <div className="mt-10 space-y-4">
              {[
                "Free to get started",
                "No credit card required",
                "Up and running in minutes",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-400/20 flex items-center justify-center">
                    <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-brand-100">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            {[
              { value: "10K+", label: "Organizations" },
              { value: "$50M+", label: "Commissions Processed" },
              { value: "99.9%", label: "Uptime" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-brand-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - Register form */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-4 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-lg">
                RF
              </div>
              <span className="text-xl font-bold text-gray-900">RewardFlow</span>
            </Link>
          </div>

          {/* Form header */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Create your account</h2>
            <p className="text-gray-500 mt-2">Start managing commissions & rewards</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-4">
            <div>
              <label className="label">Organization Name</label>
              <input
                className="input"
                placeholder="Acme Corp"
                value={form.organizationName}
                onChange={update("organizationName")}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name</label>
                <input
                  className="input"
                  placeholder="John"
                  value={form.firstName}
                  onChange={update("firstName")}
                  required
                />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input
                  className="input"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={update("lastName")}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Mobile Number <span className="text-red-500">*</span></label>
              <input
                type="tel"
                className="input"
                placeholder="9876543210"
                value={form.mobile}
                onChange={update("mobile")}
                required
              />
            </div>

            <div>
              <label className="label">Email <span className="text-gray-400 text-xs">(Optional)</span></label>
              <input
                type="email"
                className="input"
                placeholder="you@company.com"
                value={form.email}
                onChange={update("email")}
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                placeholder="Min 8 characters"
                value={form.password}
                onChange={update("password")}
                required
              />
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input
                type="password"
                className="input"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              disabled={busy}
            >
              {busy ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating account…
                </>
              ) : (
                <>
                  Create Account
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link href="/login" className="text-brand-600 hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </form>

          {/* Back to home */}
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-brand-600 transition-colors inline-flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
