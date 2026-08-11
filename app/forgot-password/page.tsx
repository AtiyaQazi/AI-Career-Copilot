"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess(false);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(auth, cleanEmail);

      setSuccess(true);
    } catch (err: any) {
      console.error("PASSWORD RESET ERROR:", err.code);

      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError(
          "Too many reset attempts. Please wait a few minutes and try again."
        );
      } else if (err.code === "auth/network-request-failed") {
        setError(
          "Network error. Please check your internet connection and try again."
        );
      } else if (
        err.code === "auth/user-not-found"
      ) {
        setError(
          "No Karynto account was found with this email."
        );
      } else {
        setError(
          "We couldn't send the password reset email. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
      <div className="mx-auto flex min-h-[90vh] max-w-md items-center justify-center">
        <div className="w-full">

          {/* LOGO */}
          <Link
            href="/"
            className="mb-10 flex items-center justify-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold">
              K
            </div>

            <span className="text-xl font-semibold">
              Karynto
            </span>
          </Link>

          <div className="rounded-3xl border border-white/10 bg-[#111113] p-8 shadow-2xl">

            {!success ? (
              <>
                <div className="text-center">
                  <p className="text-sm uppercase tracking-[0.2em] text-violet-300">
                    Account recovery
                  </p>

                  <h1 className="mt-3 text-3xl font-semibold">
                    Forgot your password?
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-zinc-500">
                    Enter the email address associated with your Karynto
                    account. We&apos;ll send you a secure password reset link.
                  </p>
                </div>

                <form
                  onSubmit={handleReset}
                  className="mt-8 space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-sm text-zinc-300">
                      Email address
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm leading-6 text-red-300">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3.5 font-semibold shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading
                      ? "Sending reset link..."
                      : "Send Reset Link →"}
                  </button>
                </form>

                <div className="mt-7 text-center">
                  <Link
                    href="/signin"
                    className="text-sm text-violet-300 hover:text-violet-200"
                  >
                    ← Back to Sign In
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 text-2xl">
                    ✓
                  </div>

                  <p className="mt-7 text-sm uppercase tracking-[0.2em] text-emerald-300">
                    Check your inbox
                  </p>

                  <h1 className="mt-3 text-3xl font-semibold">
                    Reset link sent
                  </h1>

                  <p className="mt-4 text-sm leading-6 text-zinc-400">
                    If an account exists for this email, you&apos;ll receive a
                    secure password reset link.
                  </p>

                  <p className="mt-4 break-all font-medium text-violet-300">
                    {email}
                  </p>

                  <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left">
                    <p className="font-medium text-zinc-200">
                      What to do next
                    </p>

                    <div className="mt-3 space-y-2 text-sm text-zinc-500">
                      <p>01 — Open the email from Karynto.</p>
                      <p>02 — Click the secure reset link.</p>
                      <p>03 — Create your new password.</p>
                      <p>04 — Return to Karynto and sign in.</p>
                    </div>
                  </div>

                  <Link
                    href="/signin"
                    className="mt-7 block rounded-xl bg-white px-5 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
                  >
                    Back to Sign In →
                  </Link>

                  <p className="mt-5 text-xs text-zinc-600">
                    Didn&apos;t receive it? Check your spam or junk folder.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}