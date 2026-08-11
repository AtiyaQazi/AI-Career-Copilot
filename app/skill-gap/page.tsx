"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { skillAnalysis, type CareerProfile } from "@/lib/career-intelligence";

export default function SkillGapPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<CareerProfile | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("karynto-career-profile");
      if (!saved) { router.replace("/onboarding"); return; }
      const p = JSON.parse(saved);
      setProfile({ goal:p.goal || "", role:p.role || "Software Engineer", skills:Array.isArray(p.skills)?p.skills:[] });
    } catch { router.replace("/onboarding"); }
  }, [router]);

  const analysis = useMemo(()=>profile ? skillAnalysis(profile) : null,[profile]);

  if (!profile || !analysis) return <main className="skill-loading"><div className="loading-spinner" /><p>Analyzing your skill profile...</p></main>;

  return (
    <main className="skill-gap-page">
      <nav className="skill-gap-nav">
        <button className="skill-gap-brand" onClick={()=>router.push("/career-twin")}><span>K</span>Karynto</button>
        <div className="skill-gap-nav-right"><span className="skill-gap-badge">SKILL GAP RADAR</span><button className="skill-back-button" onClick={()=>router.push("/career-twin")}>← Career Twin</button></div>
      </nav>
      <div className="skill-gap-container">
        <section className="skill-gap-header">
          <div><p className="skill-eyebrow">CAREER INTELLIGENCE / 02</p><h1>See what's between you<span>and your target role.</span></h1><p className="skill-header-description">Karynto compares your current skills with the capabilities commonly expected for a <strong>{profile.role}</strong>.</p></div>
          <div className="gap-score"><span>SKILL MATCH</span><strong>{analysis.readiness}%</strong><div className="gap-score-bar"><div style={{width:`${analysis.readiness}%`}} /></div><small>{analysis.matched.length} of {analysis.required.length} skills matched</small></div>
        </section>

        <section className="gap-summary">
          <div className="gap-summary-card"><span className="summary-icon success">✓</span><div><small>STRONG FOUNDATION</small><strong>{analysis.matched.length} skills</strong></div></div>
          <div className="gap-summary-card"><span className="summary-icon warning">!</span><div><small>SKILLS TO DEVELOP</small><strong>{analysis.missing.length} skills</strong></div></div>
          <div className="gap-summary-card"><span className="summary-icon neutral">→</span><div><small>TARGET ROLE</small><strong>{profile.role}</strong></div></div>
        </section>

        <section className="skill-analysis">
          <div className="analysis-heading"><div><p>YOUR SKILL MAP</p><h2>Current strengths & gaps</h2></div><span>Based on your current Career Twin</span></div>
          <div className="skill-analysis-grid">
            <div className="analysis-card"><div className="analysis-card-header"><div><span className="analysis-number">01</span><h3>You already have</h3></div><span className="analysis-status strong">STRONG</span></div><div className="analysis-skills">{analysis.matched.length ? analysis.matched.map(s=><div className="analysis-skill matched" key={s}><span>✓</span>{s}</div>) : <p className="empty-skill">No matching target skills yet.</p>}</div></div>
            <div className="analysis-card gap-analysis-card"><div className="analysis-card-header"><div><span className="analysis-number">02</span><h3>Your current gaps</h3></div><span className="analysis-status gap">BUILD NEXT</span></div><div className="analysis-skills">{analysis.missing.map(s=><div className="analysis-skill missing" key={s}><span>+</span>{s}</div>)}</div></div>
          </div>
        </section>

        <section className="gap-recommendation"><div className="recommendation-symbol">✦</div><div><span>KARYNTO RECOMMENDS</span><h2>{analysis.missing.length ? `Start with ${analysis.missing.slice(0,3).join(", ")}.` : "Shift from coverage to depth."}</h2><p>{analysis.missing.length ? "Do not split your attention across every gap. Close the first few high-impact skills through hands-on work, then prove them in a project." : "Your coverage is strong. Focus on production depth, measurable outcomes and interview performance."}</p></div></section>

        <section className="gap-action"><div><span>NEXT STEP</span><h2>Turn these gaps into a plan.</h2><p>Build a focused 90-day roadmap with learning, project proof and opportunity-readiness milestones.</p></div><button onClick={()=>router.push("/roadmap")}>Build My 90-Day Roadmap →</button></section>
      </div>
      <footer className="skill-gap-footer"><span>Karynto</span><span>AI Career Intelligence</span></footer>
    </main>
  );
}
