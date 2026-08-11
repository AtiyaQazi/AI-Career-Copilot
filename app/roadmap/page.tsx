"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildRoadmap, generateProject, skillAnalysis, type CareerProfile } from "@/lib/career-intelligence";

export default function RoadmapPage() {
  const router = useRouter();
  const [profile,setProfile] = useState<CareerProfile|null>(null);

  useEffect(()=>{
    try {
      const raw=localStorage.getItem("karynto-career-profile");
      if(!raw){router.replace("/onboarding");return;}
      const p=JSON.parse(raw);
      setProfile({goal:p.goal||"",role:p.role||"Software Engineer",skills:Array.isArray(p.skills)?p.skills:[]});
    } catch { router.replace("/onboarding"); }
  },[router]);

  const roadmap=useMemo(()=>profile?buildRoadmap(profile):[],[profile]);
  const project=useMemo(()=>profile?generateProject(profile):null,[profile]);
  const analysis=useMemo(()=>profile?skillAnalysis(profile):null,[profile]);

  if(!profile||!project||!analysis) return <main className="min-h-screen bg-[#09090b] text-zinc-400 flex items-center justify-center">Building your roadmap...</main>;

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <header className="border-b border-white/[0.07] bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <button onClick={()=>router.push("/career-twin")} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold">K</span>
            <span className="font-semibold">Karynto</span>
          </button>
          <button onClick={()=>router.push("/dashboard")} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-400 hover:text-white">Open Dashboard</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <section className="grid gap-10 lg:grid-cols-[1fr_300px] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">CAREER INTELLIGENCE / 03</p>
            <h1 className="mt-5 text-5xl font-semibold tracking-[-0.045em] md:text-7xl">Your next 90 days<span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">have a job to do.</span></h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-500">A focused plan for becoming a stronger <strong className="text-zinc-300">{profile.role}</strong>. Karynto prioritizes your current gaps, turns them into evidence, then prepares you to use that evidence.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
            <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-600">Current readiness</p>
            <p className="mt-2 text-5xl font-semibold">{analysis.readiness}%</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{width:`${analysis.readiness}%`}}/></div>
            <p className="mt-3 text-xs text-zinc-600">{analysis.missing.length} skills need focused work</p>
          </div>
        </section>

        <section className="mt-14 space-y-4">
          {roadmap.map(item=>(
            <article key={item.phase} className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 md:p-8">
              <div className="grid gap-7 md:grid-cols-[110px_1fr]">
                <div><span className="text-xs font-semibold tracking-[0.16em] text-violet-300">{item.phase}</span><p className="mt-2 text-xs leading-5 text-zinc-600">{item.days}</p></div>
                <div><h2 className="text-2xl font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-zinc-500">{item.objective}</p>
                  <div className="mt-6 grid gap-3 md:grid-cols-3">{item.actions.map((a,i)=><div key={a} className="rounded-2xl border border-white/[0.07] bg-black/20 p-4"><span className="text-xs text-zinc-600">ACTION {i+1}</span><p className="mt-2 text-sm leading-6 text-zinc-400">{a}</p></div>)}</div>
                  <div className="mt-5 rounded-2xl border border-violet-400/10 bg-violet-400/[0.04] p-4"><span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">PROOF MILESTONE</span><p className="mt-2 text-sm leading-6 text-zinc-400">{item.proof}</p></div>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/[0.08] to-fuchsia-500/[0.03] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-violet-300">RECOMMENDED PROJECT</p>
          <h2 className="mt-3 text-3xl font-semibold">{project.title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-500">{project.pitch}</p>
          <div className="mt-6 flex flex-wrap gap-2">{project.stack.map(s=><span key={s} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400">{s}</span>)}</div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">{project.features.map(f=><div key={f} className="rounded-xl border border-white/[0.07] bg-black/20 p-4 text-sm text-zinc-400">✓ {f}</div>)}</div>
          <p className="mt-6 text-sm leading-6 text-zinc-500"><strong className="text-zinc-300">Definition of done:</strong> {project.success}</p>
        </section>
      </div>
    </main>
  );
}
