"use client";

import { useState } from "react";

type Props = {
  targetRole: string;
};

type Analysis = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weakSections: string[];
  suggestions: string[];
  skillCoverage: number;
  wordCount: number;
};

const roleSkills: Record<string, string[]> = {
  "Full Stack Developer": [
    "JavaScript",
    "React",
    "Node.js",
    "Express.js",
    "SQL",
    "MongoDB",
    "REST APIs",
    "Git",
    "TypeScript",
    "Testing",
  ],

  "Software Engineer": [
    "Data Structures",
    "Algorithms",
    "Git",
    "SQL",
    "System Design",
    "Testing",
    "APIs",
    "Object-Oriented Programming",
    "Problem Solving",
    "Cloud Basics",
  ],

  "AI Engineer": [
    "Python",
    "Machine Learning",
    "Deep Learning",
    "SQL",
    "APIs",
    "PyTorch",
    "TensorFlow",
    "LLMs",
    "Data Processing",
    "Git",
  ],

  "ML Engineer": [
    "Python",
    "Machine Learning",
    "Statistics",
    "SQL",
    "Data Processing",
    "Model Deployment",
    "MLOps",
    "Git",
    "Deep Learning",
    "APIs",
  ],

  "Data Scientist": [
    "Python",
    "Statistics",
    "SQL",
    "Pandas",
    "NumPy",
    "Machine Learning",
    "Data Visualization",
    "Data Cleaning",
    "Jupyter",
    "Git",
  ],
};

const skillAliases: Record<string, string[]> = {
  JavaScript: ["javascript", "java script"],

  React: ["react", "react.js", "reactjs"],

  "Node.js": ["node.js", "nodejs"],

  "Express.js": ["express.js", "expressjs", "express"],

  SQL: [
    "sql",
    "mysql",
    "postgresql",
    "postgres",
    "sqlite",
  ],

  MongoDB: ["mongodb", "mongo db"],

  "REST APIs": [
    "rest api",
    "rest apis",
    "restful api",
    "restful apis",
  ],

  Git: ["git", "github", "gitlab"],

  TypeScript: ["typescript", "type script"],

  Testing: [
    "testing",
    "unit testing",
    "integration testing",
    "software testing",
  ],

  "Data Structures": [
    "data structures",
    "data structure",
  ],

  Algorithms: ["algorithms", "algorithm"],

  "System Design": ["system design"],

  APIs: ["api", "apis"],

  "Object-Oriented Programming": [
    "object oriented programming",
    "object-oriented programming",
    "object oriented",
    "object-oriented",
    "oop",
  ],

  "Problem Solving": [
    "problem solving",
    "problem-solving",
  ],

  "Cloud Basics": [
    "cloud deployment",
    "cloud computing",
    "amazon web services",
    "aws",
    "microsoft azure",
    "azure",
    "google cloud",
    "gcp",
  ],

  Python: ["python"],

  "Machine Learning": [
    "machine learning",
    "machine-learning",
  ],

  "Deep Learning": [
    "deep learning",
    "deep-learning",
  ],

  PyTorch: ["pytorch"],

  TensorFlow: ["tensorflow"],

  LLMs: [
    "llm",
    "llms",
    "large language model",
    "large language models",
  ],

  "Data Processing": [
    "data processing",
    "data preprocessing",
    "data pre-processing",
  ],

  Statistics: [
    "statistics",
    "statistical analysis",
    "statistical",
  ],

  "Model Deployment": [
    "model deployment",
    "model serving",
    "model deploy",
  ],

  MLOps: ["mlops", "ml ops"],

  Pandas: ["pandas"],

  NumPy: ["numpy"],

  "Data Visualization": [
    "data visualization",
    "data visualisation",
    "tableau",
    "power bi",
  ],

  "Data Cleaning": [
    "data cleaning",
    "data cleansing",
  ],

  Jupyter: [
    "jupyter",
    "jupyter notebook",
  ],
};

const normalizeSkillText = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/[•·]/g, ",")
    .replace(/\s+/g, " ")
    .trim();
};

const extractSkillsSection = (resumeText: string): string => {
  const normalized = resumeText
    .replace(/\r\n?/g, "\n")
    .trim();

  const flattened = normalized
    .replace(/\s+/g, " ")
    .trim();

  const skillsHeading =
    /(?:^|\s)(skills|technical skills|technical expertise|core skills|skills & technologies)(?=\s)/i;

  const match = skillsHeading.exec(flattened);

  if (!match) {
    return "";
  }

  const start = match.index + match[0].length;

  const remaining = flattened
    .slice(start)
    .trim();

  const nextSection =
    /\s+(profile|summary|objective|education|experience|work experience|projects|certifications|languages|interests|interest|achievements|awards|references)\s+/i;

  const nextMatch = nextSection.exec(remaining);

  if (nextMatch) {
    return remaining
      .slice(0, nextMatch.index)
      .trim();
  }

  return remaining.trim();
};

const containsExplicitSkill = (
  skillsText: string,
  keyword: string
): boolean => {
  const text = normalizeSkillText(skillsText);
  const target = normalizeSkillText(keyword);

  if (!text || !target) {
    return false;
  }

  const escaped = target.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const pattern = new RegExp(
    `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
    "i"
  );

  return pattern.test(text);
};

const detectRoleSkills = (
  resumeText: string,
  role: string
) => {
  const targetSkills =
    roleSkills[role] ||
    roleSkills["Software Engineer"];

  const skillsSection =
    extractSkillsSection(resumeText);

  if (!skillsSection) {
    return {
      detected: [],
      missing: targetSkills,
      score: 0,
      skillsSection: "",
    };
  }

  const detected = targetSkills.filter(
    (skill) => {
      const aliases =
        skillAliases[skill] || [skill];

      return aliases.some((alias) =>
        containsExplicitSkill(
          skillsSection,
          alias
        )
      );
    }
  );

  const missing = targetSkills.filter(
    (skill) =>
      !detected.includes(skill)
  );

  const score =
    targetSkills.length > 0
      ? Math.round(
          (detected.length /
            targetSkills.length) *
            100
        )
      : 0;

  return {
    detected,
    missing,
    score,
    skillsSection,
  };
};

export default function ResumeIntelligence({
  targetRole,
}: Props) {
  const [file, setFile] =
    useState<File | null>(null);

  const [text, setText] =
    useState("");

  const [analysis, setAnalysis] =
    useState<Analysis | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  async function analyze() {
    setError("");
    setAnalysis(null);

    if (!file && !text.trim()) {
      setError(
        "Upload a resume or paste resume text first."
      );
      return;
    }

    try {
      setLoading(true);

      const form = new FormData();

      form.append("role", targetRole);

      if (file) {
        form.append("file", file);
      } else {
        form.append(
          "resumeText",
          text
        );
      }

      const res = await fetch(
        "/api/resume/analyze",
        {
          method: "POST",
          body: form,
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to analyze resume."
        );
      }

      /*
       * The API may return additional resume
       * intelligence, but detected/missing role
       * skills are calculated locally.
       */
      const resumeText =
        data.resumeText ||
        data.text ||
        text;

      const localAnalysis =
        detectRoleSkills(
          resumeText,
          targetRole
        );

      const apiAnalysis =
        data.analysis || {};

      const wordCount =
        resumeText
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .length;

      setAnalysis({
        score: localAnalysis.score,

        matchedSkills:
          localAnalysis.detected,

        missingSkills:
          localAnalysis.missing,

        strengths:
          Array.isArray(
            apiAnalysis.strengths
          )
            ? apiAnalysis.strengths
            : [],

        weakSections:
          Array.isArray(
            apiAnalysis.weakSections
          )
            ? apiAnalysis.weakSections
            : [],

        suggestions:
          Array.isArray(
            apiAnalysis.suggestions
          )
            ? apiAnalysis.suggestions
            : [],

        skillCoverage:
          localAnalysis.score,

        wordCount,
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to analyze resume."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <label className="block cursor-pointer rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:border-white/20">
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          className="hidden"
          onChange={(e) => {
            const selected =
              e.target.files?.[0] ?? null;

            setFile(selected);
            setText("");
            setAnalysis(null);
            setError("");
          }}
        />

        <p className="font-medium">
          {file?.name ||
            "Upload resume"}
        </p>

        <p className="mt-2 text-xs text-zinc-500">
          PDF, DOCX, DOC or TXT
        </p>
      </label>

      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setFile(null);
          setAnalysis(null);
          setError("");
        }}
        placeholder="Or paste your resume text here..."
        className="min-h-[220px] w-full rounded-2xl border border-white/10 bg-black/20 p-4 text-sm outline-none focus:border-white/20"
      />

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={analyze}
        className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
      >
        {loading
          ? "Analyzing..."
          : "Analyze resume"}
      </button>

      {analysis && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
            <p className="text-xs text-zinc-500">
              Resume intelligence score
            </p>

            <p className="mt-2 text-4xl font-semibold">
              {analysis.score}%
            </p>

            <p className="mt-2 text-xs text-zinc-600">
              {analysis.wordCount} words ·{" "}
              {analysis.skillCoverage}%
              target-skill coverage
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5">
              <p className="text-sm font-medium text-emerald-300">
                Detected skills
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.matchedSkills.length >
                0 ? (
                  analysis.matchedSkills.map(
                    (skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-emerald-400/20 px-3 py-1 text-xs"
                      >
                        {skill}
                      </span>
                    )
                  )
                ) : (
                  <span className="text-sm text-zinc-600">
                    No required skills found.
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
              <p className="text-sm font-medium text-amber-300">
                Missing skills
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.missingSkills.length >
                0 ? (
                  analysis.missingSkills.map(
                    (skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-amber-400/20 px-3 py-1 text-xs"
                      >
                        {skill}
                      </span>
                    )
                  )
                ) : (
                  <span className="text-sm text-zinc-600">
                    All required skills are present.
                  </span>
                )}
              </div>
            </div>
          </div>

          {analysis.suggestions.length >
            0 && (
            <div className="rounded-2xl border border-violet-400/10 bg-violet-400/[0.04] p-5">
              <p className="text-sm font-medium text-violet-200">
                Next improvements
              </p>

              <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-500">
                {analysis.suggestions
                  .slice(0, 6)
                  .map((suggestion) => (
                    <li key={suggestion}>
                      • {suggestion}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}