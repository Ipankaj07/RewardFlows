"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [loginMethod, setLoginMethod] = useState<"mobile" | "email">("mobile");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loginMethod === "mobile" && !mobile) return toast.error("Please enter your mobile number");
    if (loginMethod === "email" && !email) return toast.error("Please enter your email");
    if (!password) return toast.error("Please enter your password");
    setBusy(true);
    try {
      if (loginMethod === "mobile") {
        await login({ mobile, password });
      } else {
        await login({ email, password });
      }
      toast.success("Logged in successfully!");
      router.replace("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-blue-100 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-brand-600 text-white text-2xl font-bold mb-3">
            RF
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Sign in to RewardFlow</h1>
          <p className="text-gray-500 mt-1">Commission & Loyalty Management</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-5">
          {/* Login Method Toggle */}
          <div className="flex rounded-lg bg-gray-100 p-1">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                loginMethod === "mobile"
                  ? "bg-white shadow text-brand-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setLoginMethod("mobile")}
            >
              Mobile
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                loginMethod === "email"
                  ? "bg-white shadow text-brand-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setLoginMethod("email")}
            >
              Email
            </button>
          </div>

          {loginMethod === "mobile" ? (
            <div>
              <label className="label">Mobile Number</label>
              <input
                type="tel"
                className="input"
                placeholder="9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
            </div>
          ) : (
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign In"}
          </button>

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-brand-600 hover:underline font-medium">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
