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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-blue-100 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-brand-600 text-white text-2xl font-bold mb-3">
            RF
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 mt-1">Start managing commissions & rewards</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-4">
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

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? "Creating account…" : "Create Account"}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-brand-600 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
