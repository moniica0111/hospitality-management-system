
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GuestSignup() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Signup failed");
        return;
      }

      alert("Account created successfully. Please login.");
      router.push("/guest/login");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F1F5F7] px-4 py-12">

      {/* Background decoration */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#168A89]/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#183B56]/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* Left branding section */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#183B56] p-12 text-white md:flex">

          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-wide">
              GrandStay<span className="text-[#35B9AE]">.</span>
            </h1>
            <p className="mt-2 text-sm tracking-widest text-gray-300">
              COMFORT MEETS HOSPITALITY
            </p>
          </div>

          <div className="relative z-10 py-12">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[3px] text-[#35B9AE]">
              Your journey begins here
            </p>

            <h2 className="text-4xl font-bold leading-tight">
              Discover a stay that feels like home.
            </h2>

            <p className="mt-6 max-w-sm leading-7 text-gray-300">
              Create your account to explore our rooms, manage your
              reservations and enjoy a comfortable hotel experience.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-6 text-sm text-gray-300">
            Experience comfort. Experience GrandStay.
          </div>
        </section>

        {/* Signup form */}
        <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">

          <div className="mb-8">
            <p className="mb-3 text-sm font-bold uppercase tracking-[2px] text-[#168A89]">
              Create your account
            </p>

            <h2 className="text-3xl font-bold text-[#183B56]">
              Welcome to GrandStay
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Enter your details below to get started with your booking experience.
            </p>
          </div>

          <form onSubmit={handleSignup} className="space-y-5">

            {/* Full name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                Full Name
              </label>

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-gray-300 bg-[#FAFCFD] px-4 py-3.5 text-sm text-[#172B3A] placeholder:text-gray-400 outline-none transition focus:border-[#168A89] focus:ring-2 focus:ring-[#168A89]/15"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-gray-300 bg-[#FAFCFD] px-4 py-3.5 text-sm text-[#172B3A] placeholder:text-gray-400 outline-none transition focus:border-[#168A89] focus:ring-2 focus:ring-[#168A89]/15"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-gray-300 bg-[#FAFCFD] px-4 py-3.5 pr-20 text-sm text-[#172B3A] placeholder:text-gray-400 outline-none transition focus:border-[#168A89] focus:ring-2 focus:ring-[#168A89]/15"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#168A89] hover:text-[#183B56]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Password must contain at least 6 characters.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#183B56] py-4 text-sm font-bold text-white shadow-md transition hover:bg-[#168A89] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating your account..." : "Create Account"}
            </button>

          </form>

          {/* Login link */}
          <p className="mt-7 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <a
              href="/guest/login"
              className="font-bold text-[#168A89] hover:text-[#183B56]"
            >
              Login
            </a>
          </p>

          <a
            href="/"
            className="mt-5 text-center text-sm font-medium text-gray-500 transition hover:text-[#168A89]"
          >
            ← Back to Home
          </a>

        </section>
      </div>
    </main>
  );
}
