"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function SigninPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  async function handleSignin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setNeedsVerification(false);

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

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const credential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      await credential.user.reload();

      // EMAIL NOT VERIFIED
      if (!credential.user.emailVerified) {
        setNeedsVerification(true);

        setError(
          "Your email address has not been verified yet."
        );

        await signOut(auth);

        return;
      }

      // SUCCESS: continue the existing Career Twin when available.
      const hasProfile = Boolean(localStorage.getItem("karynto-career-profile"));
      window.location.href = hasProfile ? "/career-twin" : "/onboarding";

    } catch (err: any) {
      console.error("SIGNIN ERROR:", err.code);

      if (err.code === "auth/too-many-requests") {
        setError(
          "Too many attempts. Please wait a few minutes before trying again."
        );
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        /*
         * Firebase may intentionally return the same error
         * for an unknown email and an incorrect password.
         */
        setError(
          "The email or password is incorrect."
        );
      } else if (err.code === "auth/network-request-failed") {
        setError(
          "Network error. Please check your internet connection."
        );
      } else {
        setError(
          "Unable to sign in. Please check your details and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function resendVerification() {
    try {
      setLoading(true);
      setError("");

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );

      await sendEmailVerification(credential.user);

      await signOut(auth);

      setError(
        "A new verification email has been sent. Check your inbox."
      );

      setNeedsVerification(false);

    } catch (err: any) {
      console.error("RESEND ERROR:", err.code);

      await signOut(auth).catch(() => {});

      setError(
        "We couldn't resend the verification email. Please try again later."
      );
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

            <div className="text-center">
              <p className="text-sm uppercase tracking-[0.2em] text-violet-300">
                Welcome back
              </p>

              <h1 className="mt-3 text-3xl font-semibold">
                Sign in to Karynto
              </h1>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Continue building your personalized career path.
              </p>
            </div>

            <form
              onSubmit={handleSignin}
              className="mt-8 space-y-5"
            >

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
    placeholder="Your password"
    autoComplete="current-password"
    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
  />

  <div className="mt-2 flex justify-end">
    <Link
      href="/forgot-password"
      className="text-sm text-violet-300 hover:text-violet-200"
    >
      Forgot password?
    </Link>
  </div>
</div>

              {/* ERROR */}
              {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm leading-6 text-red-300">
                  {error}
                </div>
              )}

              {/* RESEND */}
              {needsVerification && (
                <button
                  type="button"
                  onClick={resendVerification}
                  disabled={loading}
                  className="w-full rounded-xl border border-violet-400/20 bg-violet-400/[0.06] px-4 py-3 text-sm font-medium text-violet-300 hover:bg-violet-400/[0.1]"
                >
                  Resend verification email
                </button>
              )}

              {/* SIGN IN */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3.5 font-semibold shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-zinc-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-violet-300 hover:text-violet-200"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}