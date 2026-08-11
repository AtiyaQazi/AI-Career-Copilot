"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // NAME
    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    // EMAIL FORMAT
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // PASSWORD
    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // CONFIRM PASSWORD
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      await updateProfile(credential.user, {
        displayName: cleanName,
      });

      await sendEmailVerification(credential.user);

      setSuccess(true);
    } catch (err: any) {
      console.error("SIGNUP ERROR:", err.code);

      if (err.code === "auth/email-already-in-use") {
        setError(
          "An account with this email already exists. Please sign in instead."
        );
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password must be at least 6 characters.");
      } else if (err.code === "auth/too-many-requests") {
        setError(
          "Too many signup attempts. Please wait a few minutes and try again."
        );
      } else if (err.code === "auth/network-request-failed") {
        setError(
          "Network error. Please check your internet connection and try again."
        );
      } else {
        setError(
          "We couldn't create your account. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  // EMAIL VERIFICATION SCREEN
  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 flex items-center justify-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold">
              K
            </div>

            <span className="text-xl font-semibold">
              Karynto
            </span>
          </Link>

          <div className="rounded-3xl border border-white/10 bg-[#111113] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl">
              ✉
            </div>

            <p className="mt-7 text-sm uppercase tracking-[0.2em] text-violet-300">
              Almost there
            </p>

            <h1 className="mt-3 text-3xl font-semibold">
              Verify your email
            </h1>

            <p className="mt-4 text-zinc-400">
              We sent a verification link to:
            </p>

            <p className="mt-3 break-all font-medium text-violet-300">
              {email}
            </p>

            <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left">
              <p className="font-medium text-zinc-200">
                Next steps
              </p>

              <div className="mt-3 space-y-2 text-sm text-zinc-500">
                <p>01 — Open your email.</p>
                <p>02 — Click the Karynto verification link.</p>
                <p>03 — Return here and sign in.</p>
              </div>
            </div>

            <Link
              href="/signin"
              className="mt-7 block rounded-xl bg-white px-5 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
            >
              Continue to Sign In →
            </Link>

            <p className="mt-5 text-xs text-zinc-600">
              Check your spam or junk folder if you don't see the email.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // SIGNUP FORM
  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
      <div className="mx-auto flex min-h-[90vh] max-w-md items-center justify-center">
        <div className="w-full">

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

            <div className="text-center">
              <p className="text-sm uppercase tracking-[0.2em] text-violet-300">
                Career Intelligence
              </p>

              <h1 className="mt-3 text-3xl font-semibold">
                Create your Career Twin
              </h1>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Create your account and start building your personalized
                career path.
              </p>
            </div>

            <form
              onSubmit={handleSignup}
              className="mt-8 space-y-5"
            >

              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Full name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </div>

              {/* EMAIL */}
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

                <p className="mt-2 text-xs text-zinc-600">
                  You must have access to this email to verify your account.
                </p>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Confirm password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </div>

              {/* ERROR */}
              {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm leading-6 text-red-300">
                  {error}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3.5 font-semibold shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Creating your account..."
                  : "Create My Career Twin →"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-zinc-500">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-medium text-violet-300 hover:text-violet-200"
              >
                Sign in
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-600">
            Your email must be verified before you can access Karynto.
          </p>
        </div>
      </div>
    </main>
  );
}