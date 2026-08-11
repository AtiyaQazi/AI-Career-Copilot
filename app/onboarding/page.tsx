"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const goals = [
  "Get my first job",
  "Switch my career",
  "Get an internship",
  "Become a better developer",
];

const roles = [
  "AI Engineer",
  "Full Stack Developer",
  "Software Engineer",
  "Data Scientist",
  "ML Engineer",
];

export default function OnboardingPage() {
  const router = useRouter();

  const [goal, setGoal] = useState("");
  const [role, setRole] = useState("");
  const [skills, setSkills] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("karynto-career-profile");
      if (!saved) return;
      const parsed = JSON.parse(saved);
      setGoal(parsed.goal || "");
      setRole(parsed.role || "");
      setSkills(Array.isArray(parsed.skills) ? parsed.skills.join(", ") : "");
    } catch {
      // Ignore invalid local profile and let the user create a fresh one.
    }
  }, []);

  function handleSubmit() {
    setError("");

    if (!goal) {
      setError("Please select your career goal.");
      return;
    }

    if (!role) {
      setError("Please select your target role.");
      return;
    }

    if (!skills.trim()) {
      setError("Please add at least one skill.");
      return;
    }

    const careerProfile = {
      goal,
      role,
      skills: skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    // Keep one canonical profile shape across the entire app.
    localStorage.setItem(
      "karynto-career-profile",
      JSON.stringify(careerProfile)
    );

    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="mb-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold">
              K
            </div>

            <span className="text-lg font-semibold">
              Karynto
            </span>
          </Link>

          <div className="text-sm text-zinc-600">
            Career Twin Setup
          </div>
        </div>

        {/* INTRO */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-300">
            KARYNTO · CAREER TWIN
          </p>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
            Let&apos;s understand
            <span className="block text-zinc-500">
              where you&apos;re heading.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-zinc-500 md:text-lg">
            Tell us about your career goals, target role, and current
            skills. We&apos;ll use this information to build your
            personalized Career Twin.
          </p>
        </div>

        {/* FORM */}
        <div className="mx-auto mt-16 max-w-3xl space-y-8">

          {/* GOAL */}
          <section className="rounded-3xl border border-white/10 bg-[#111113] p-7 md:p-9">

            <div className="flex gap-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-medium text-violet-300">
                01
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  What are you trying to achieve?
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Choose the outcome you&apos;re currently working toward.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {goals.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setGoal(item)}
                      className={`rounded-2xl border px-5 py-4 text-left text-sm transition ${
                        goal === item
                          ? "border-violet-400/50 bg-violet-500/10 text-white"
                          : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{item}</span>

                        {goal === item && (
                          <span className="text-violet-300">
                            ✓
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ROLE */}
          <section className="rounded-3xl border border-white/10 bg-[#111113] p-7 md:p-9">

            <div className="flex gap-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/10 text-sm font-medium text-fuchsia-300">
                02
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  What role are you targeting?
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Pick the role you want Karynto to optimize your career
                  path around.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {roles.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setRole(item)}
                      className={`rounded-2xl border px-5 py-4 text-left text-sm transition ${
                        role === item
                          ? "border-fuchsia-400/50 bg-fuchsia-500/10 text-white"
                          : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{item}</span>

                        {role === item && (
                          <span className="text-fuchsia-300">
                            ✓
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SKILLS */}
          <section className="rounded-3xl border border-white/10 bg-[#111113] p-7 md:p-9">

            <div className="flex gap-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-sm font-medium text-amber-300">
                03
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  What skills do you already have?
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Add your programming languages, frameworks, tools,
                  databases, AI/ML skills, or anything else you know.
                </p>

                <textarea
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="Python, JavaScript, React, Node.js, SQL, MongoDB, Machine Learning..."
                  rows={5}
                  className="mt-6 w-full resize-none rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-sm leading-7 text-white outline-none placeholder:text-zinc-700 focus:border-violet-400/40"
                />

                <p className="mt-2 text-xs text-zinc-600">
                  Separate multiple skills with commas.
                </p>
              </div>
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* CTA */}
          <div className="pb-16 pt-2 text-center">
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 py-4 font-semibold shadow-xl shadow-violet-500/20 transition hover:scale-[1.02] hover:opacity-95"
            >
              Build My Career Twin →
            </button>

            <p className="mt-4 text-xs text-zinc-600">
              You can update your career profile later.
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}