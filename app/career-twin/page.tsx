"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { skillAnalysis, type CareerProfile } from "@/lib/career-intelligence";

export default function CareerTwinPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<CareerProfile | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("karynto-career-profile");
      if (!saved) { router.replace("/onboarding"); return; }
      const parsed = JSON.parse(saved);
      const normalized: CareerProfile = {
        goal: parsed.goal || "Build my career",
        role: parsed.role || "Software Engineer",
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      };
      setProfile(normalized);
    } catch { router.replace("/onboarding"); }
  }, [router]);

  const analysis = useMemo(() => profile ? skillAnalysis(profile) : null, [profile]);

  if (!profile || !analysis) {
    return <main className="career-dashboard-loading"><div className="loading-spinner" /><p>Building your Career Twin...</p></main>;
  }

  return (
    <main className="career-dashboard">
      <nav className="career-nav">
        <button className="career-brand" onClick={() => router.push("/")}>
          <span className="career-brand-icon">K</span><span>Karynto</span>
        </button>
        <div className="career-nav-right">
          <span className="career-status"><span />Career Twin Active</span>
          <button className="edit-profile-button" onClick={() => router.push("/onboarding")}>Edit profile</button>
        </div>
      </nav>

      <div className="career-dashboard-container">
        <section className="career-dashboard-header">
          <div>
            <div className="dashboard-eyebrow">YOUR CAREER TWIN</div>
            <h1>Your path to becoming<span>{profile.role}.</span></h1>
            <p>Based on your goal, target role and current skills, Karynto continuously maps your strengths, gaps and next best actions.</p>
          </div>
          <div className="readiness-card">
            <span>CAREER READINESS</span>
            <strong>{analysis.readiness}%</strong>
            <div className="readiness-bar"><div style={{width:`${analysis.readiness}%`}} /></div>
            <small>{analysis.matched.length} of {analysis.required.length} target skills matched</small>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="dashboard-card goal-card">
            <div className="card-top"><span className="dashboard-number">01</span><span className="dashboard-icon">↗</span></div>
            <p className="dashboard-label">CURRENT GOAL</p>
            <h2>{profile.goal}</h2>
            <p className="dashboard-description">Your career strategy is optimized around this outcome.</p>
          </div>
          <div className="dashboard-card">
            <div className="card-top"><span className="dashboard-number">02</span><span className="dashboard-icon">↗</span></div>
            <p className="dashboard-label">TARGET ROLE</p>
            <h2>{profile.role}</h2>
            <p className="dashboard-description">Recommendations are weighted toward the capabilities expected for this role.</p>
          </div>
        </section>

        <section className="skills-dashboard-card">
          <div className="skills-header">
            <div><span className="dashboard-number">03</span><h2>Your current skill set</h2><p>Skills you have declared in your Career Twin.</p></div>
            <div className="skill-count">{profile.skills.length}<span>skills</span></div>
          </div>
          <div className="skill-list">{profile.skills.map((skill,index)=><div key={`${skill}-${index}`} className="skill-pill"><span className="skill-dot" />{skill}</div>)}</div>
        </section>

        <section className="ai-insight">
          <div className="ai-insight-icon">✦</div>
          <div className="ai-insight-content">
            <span>KARYNTO AI INSIGHT</span>
            <h2>{analysis.missing.length ? `Prioritize ${analysis.missing.slice(0,2).join(" and ")} next.` : "Your foundation is strong — now prove it."}</h2>
            <p>{analysis.missing.length ? `Your biggest opportunity is closing the highest-impact gaps, then demonstrating them through a real project. Karynto found ${analysis.missing.length} target-role gaps.` : "You have covered the current target-role skill map. Focus on depth, measurable project outcomes and interview readiness."}</p>
          </div>
        </section>

        <section className="next-section">
          <div className="next-section-header">
            <div><span>YOUR CAREER INTELLIGENCE</span><h2>What should you work on next?</h2></div>
            <p>Every module uses the same Career Twin profile, so your progress stays connected.</p>
          </div>
          <div className="intelligence-grid">
            <div className="intelligence-card"><span>01</span><h3>Resume Intelligence</h3><p>Analyze PDF, DOCX or TXT resumes against your target role.</p><button onClick={()=>router.push("/dashboard?tool=resume")}>Analyze resume →</button></div>
            <div className="intelligence-card"><span>02</span><h3>Skill Gap Radar</h3><p>See your matched skills, gaps and readiness with clear priorities.</p><button onClick={()=>router.push("/skill-gap")}>Find my gaps →</button></div>
            <div className="intelligence-card"><span>03</span><h3>90-Day Roadmap</h3><p>Turn the current gaps into a phased plan with proof milestones.</p><button onClick={()=>router.push("/roadmap")}>Build my roadmap →</button></div>
          </div>
        </section>
      </div>
      <footer className="career-dashboard-footer"><span>© 2026 Karynto</span><span>AI Career Intelligence</span></footer>
    </main>
  );
}
