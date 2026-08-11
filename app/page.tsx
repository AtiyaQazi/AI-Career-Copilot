import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Career Twin",
    description:
      "Build an AI-powered version of your career profile that understands your skills, goals, experience, and target roles.",
  },
  {
    number: "02",
    title: "Resume Intelligence",
    description:
      "Go beyond an ATS score. Discover weak sections, missing signals, and exactly how to improve your resume.",
  },
  {
    number: "03",
    title: "Skill Gap Radar",
    description:
      "See the distance between your current skills and the skills required for the role you actually want.",
  },
  {
    number: "04",
    title: "Career Simulator",
    description:
      "Compare different career paths and see which skills, projects, and actions can move you forward.",
  },
  {
    number: "05",
    title: "AI Interview Lab",
    description:
      "Practice realistic technical and behavioral interviews and receive structured AI feedback.",
  },
  {
    number: "06",
    title: "90-Day Roadmap",
    description:
      "Turn your career goals into a personalized action plan with measurable milestones.",
  },
];

const journey = [
  {
    step: "01",
    title: "Know yourself",
    text: "Karynto understands your current skills, experience, education and goals.",
  },
  {
    step: "02",
    title: "Find the gap",
    text: "AI compares your profile against the career path you want to pursue.",
  },
  {
    step: "03",
    title: "Build the path",
    text: "You receive projects, skills and milestones designed around your target.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09090b] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute left-1/4 top-[-20%] h-[500px] w-[500px] rounded-full bg-violet-500/[0.08] blur-[140px]" />
        <div className="absolute right-[-10%] top-[30%] h-[400px] w-[400px] rounded-full bg-fuchsia-500/[0.05] blur-[120px]" />
      </div>

      {/* NAVBAR */}
      <nav className="relative z-20 border-b border-white/[0.07] bg-[#09090b]/80 px-6 py-5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold shadow-lg shadow-violet-500/20">
              K
            </div>

            <span className="text-xl font-semibold tracking-tight">
              Karynto
            </span>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#features"
              className="text-sm text-zinc-400 transition hover:text-white"
            >
              Intelligence
            </a>

            <a
              href="#how-it-works"
              className="text-sm text-zinc-400 transition hover:text-white"
            >
              How it works
            </a>

            <a
              href="#career-twin"
              className="text-sm text-zinc-400 transition hover:text-white"
            >
              Career Twin
            </a>
          </div>

          <div className="flex items-center gap-3">
            {/* SIGN IN */}
            <Link
              href="/signin"
              className="hidden px-4 py-2 text-sm text-zinc-300 transition hover:text-white sm:block"
            >
              Sign in
            </Link>

            {/* GET STARTED */}
            <Link
              href="/signup"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative z-10 px-6 pb-24 pt-24 md:pb-32 md:pt-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2 text-sm text-violet-200">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
                AI career intelligence
              </div>

              <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-7xl lg:text-[82px]">
                Build the career
                <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
                  you&apos;re capable of.
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-zinc-400 md:text-xl">
                Karynto maps where you are, where you want to go, and the
                smartest path between them — powered by AI.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                {/* BUILD CAREER TWIN */}
                <Link
                  href="/signup"
                  className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 py-4 text-center font-semibold shadow-xl shadow-violet-500/20 transition hover:scale-[1.02]"
                >
                  Build My Career Twin →
                </Link>

                <a
                  href="#features"
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-7 py-4 text-center font-semibold text-zinc-200 backdrop-blur transition hover:bg-white/[0.07]"
                >
                  Explore Karynto
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-500">
                <span>✦ Resume intelligence</span>
                <span>✦ Skill mapping</span>
                <span>✦ AI interviews</span>
              </div>
            </div>

            {/* CAREER TWIN PREVIEW */}
            <div id="career-twin" className="relative">
              <div className="absolute -inset-5 rounded-[32px] bg-violet-500/10 blur-3xl" />

              <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#111113] shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                      Your Career Twin
                    </p>

                    <p className="mt-1 font-medium text-zinc-200">
                      Software Engineer
                    </p>
                  </div>

                  <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                    Active
                  </div>
                </div>

                <div className="p-6">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-sm text-zinc-500">
                          Career readiness
                        </p>

                        <p className="mt-2 text-5xl font-semibold tracking-tight">
                          72
                          <span className="text-2xl text-zinc-600">%</span>
                        </p>
                      </div>

                      <span className="mb-2 text-sm text-amber-300">
                        +14% this month
                      </span>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                      <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-violet-500 to-amber-300" />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <TwinCard title="React" value="Strong" />
                    <TwinCard title="TypeScript" value="Growing" />
                    <TwinCard title="System Design" value="Gap" />
                    <TwinCard title="AI / LLM" value="Growing" />
                  </div>

                  <div className="mt-4 rounded-2xl border border-violet-400/10 bg-violet-400/[0.04] p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                        ✦
                      </div>

                      <div>
                        <p className="text-sm font-medium">
                          Karynto recommends
                        </p>

                        <p className="mt-1 text-xs leading-5 text-zinc-500">
                          Build one production-grade AI project next.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST / STATEMENT */}
      <section className="border-y border-white/[0.07] bg-white/[0.015] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-sm text-zinc-500 md:flex-row md:items-center">
          <span>Designed for the modern job market.</span>

          <div className="flex flex-wrap gap-6">
            <span>Students</span>
            <span>Fresh Graduates</span>
            <span>Career Switchers</span>
            <span>Professionals</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 px-6 py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-300">
              One intelligence layer
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
              Your entire career,
              <span className="text-zinc-500"> in one system.</span>
            </h2>

            <p className="mt-6 text-lg leading-8 text-zinc-400">
              Karynto combines career analysis, AI guidance and actionable
              planning into one intelligent workspace.
            </p>
          </div>

          <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="group bg-[#0d0d0f] p-8 transition hover:bg-[#131316]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-600">
                    {feature.number}
                  </span>

                  <span className="text-zinc-700 transition group-hover:text-violet-400">
                    ↗
                  </span>
                </div>

                <h3 className="mt-12 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-zinc-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-y border-white/[0.07] bg-[#0c0c0e] px-6 py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-amber-300">
                The Karynto method
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
                From uncertainty
                <span className="block text-zinc-500">
                  to a clear direction.
                </span>
              </h2>
            </div>

            <div className="space-y-0">
              {journey.map((item) => (
                <div
                  key={item.step}
                  className="grid grid-cols-[70px_1fr] border-b border-white/[0.07] py-8 first:pt-0"
                >
                  <span className="text-sm text-violet-300">
                    {item.step}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold">{item.title}</h3>

                    <p className="mt-2 max-w-xl leading-7 text-zinc-500">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative px-6 py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/[0.04] to-transparent" />

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-sm uppercase tracking-[0.25em] text-violet-300">
            Your next move starts here
          </p>

          <h2 className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl">
            Don&apos;t just apply for
            <span className="block text-zinc-500">
              your next opportunity.
            </span>
            Become ready for it.
          </h2>

          {/* CREATE CAREER TWIN */}
          <Link
            href="/signup"
            className="mt-10 inline-flex rounded-xl bg-white px-8 py-4 font-semibold text-black transition hover:bg-zinc-200"
          >
            Create My Career Twin →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-zinc-600 md:flex-row">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
              K
            </div>

            <span>Karynto</span>
          </Link>

          <span>© 2026 Karynto. AI Career Intelligence Platform.</span>
        </div>
      </footer>
    </main>
  );
}

function TwinCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
      <p className="text-sm text-zinc-500">{title}</p>

      <p className="mt-2 text-sm font-medium text-zinc-300">{value}</p>
    </div>
  );
}