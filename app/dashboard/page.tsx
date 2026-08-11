"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth/mammoth.browser";
import { interviewFeedback } from "@/lib/career-intelligence";
import { signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

/*
 * PDF.js worker
 */
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.mjs",
    import.meta.url
  ).toString();
}

/*
 * ==========================================
 * TYPES
 * ==========================================
 */

type CareerProfile = {
  goal: string;
  role: string;
  skills: string[];
};

type ToolKey =
  | "skills"
  | "resume"
  | "simulator"
  | "interview"
  | "roadmap"
  | "project"
  | "assess"
  | "build"
  | "apply"
  | null;

type InterviewResponse = {
  answer: string;
  feedback: string;
  score: number;
};

/*
 * ==========================================
 * ROLE REQUIREMENTS
 * ==========================================
 */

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

/*
 * ==========================================
 * EXPLICIT SKILL ALIASES
 * ==========================================
 */

const skillAliases: Record<string, string[]> = {
  JavaScript: [
    "javascript",
    "java script",
  ],

  React: [
    "react",
    "react.js",
    "reactjs",
  ],

  "Node.js": [
    "node.js",
    "nodejs",
  ],

  "Express.js": [
    "express.js",
    "expressjs",
    "express",
  ],

  SQL: [
    "sql",
    "mysql",
    "postgresql",
    "postgres",
    "sqlite",
  ],

  MongoDB: [
    "mongodb",
    "mongo db",
  ],

  "REST APIs": [
    "rest api",
    "rest apis",
    "restful api",
    "restful apis",
  ],

  Git: [
    "git",
    "github",
    "gitlab",
  ],

  TypeScript: [
    "typescript",
    "type script",
  ],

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

  Algorithms: [
    "algorithms",
    "algorithm",
  ],

  "System Design": [
    "system design",
  ],

  APIs: [
    "api",
    "apis",
  ],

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

  Python: [
    "python",
  ],

  "Machine Learning": [
    "machine learning",
    "machine-learning",
  ],

  "Deep Learning": [
    "deep learning",
    "deep-learning",
  ],

  PyTorch: [
    "pytorch",
  ],

  TensorFlow: [
    "tensorflow",
  ],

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

  MLOps: [
    "mlops",
    "ml ops",
  ],

  Pandas: [
    "pandas",
  ],

  NumPy: [
    "numpy",
  ],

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

/*
 * ==========================================
 * RESUME TEXT CLEANER
 * ==========================================
 */

const cleanResumeText = (input: string): string => {
  let text = input
    .replace(/\u0000/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\[([^\]]+)\]\(mailto:[^)]*\)/gi, "$1")
    .replace(/mailto:\\?([^\s]+)/gi, "$1")
    .replace(/(\p{L})-\s+(?=\p{L})/gu, "$1")
    .replace(/\r\n?/g, "\n");

  const artifactCharacters =
    /[\u0080-\u009F\u0132\u0133\u02B0-\u02FF\u0370-\u0373\u1D00-\u1D7F\u2070-\u209F\u20A0-\u20CF\u2190-\u21FF\u25A0-\u25FF\u27A0-\u27BF]/g;

  text = text.replace(
    artifactCharacters,
    " "
  );

  const lines = text.split("\n").map((line) => {
    const tokens = line
      .replace(/[|]+/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .filter((token) => {
        if (
          /^[A-Za-z0-9][A-Za-z0-9+.#_/@:-]*$/.test(
            token
          )
        ) {
          return true;
        }

        if (/^[+]?\d[\d()+./ -]*$/.test(token)) {
          return true;
        }

        if (/^[A-Za-z][A-Za-z'’&.-]*$/.test(token)) {
          return true;
        }

        return /[A-Za-z0-9]/.test(token);
      });

    return tokens.join(" ").trim();
  });

  return lines
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
};

/*
 * ==========================================
 * EXTRACT SKILLS SECTION
 * ==========================================
 */

const extractSkillsSection = (
  resumeText: string
): string => {
  const normalized = resumeText
    .replace(/\r\n?/g, "\n")
    .trim();

  const flattened = normalized
    .replace(/\s+/g, " ")
    .trim();

  const skillsHeading =
    /(?:^|\s)(skills|technical skills|technical expertise|core skills|skills & technologies)(?=\s)/i;

  const match =
    skillsHeading.exec(flattened);

  if (!match) {
    return "";
  }

  const start =
    match.index + match[0].length;

  const remaining =
    flattened.slice(start).trim();

  const nextSection =
    /\s+(profile|summary|objective|education|experience|work experience|projects|certifications|languages|interests|interest|achievements|awards|references)\s+/i;

  const nextMatch =
    nextSection.exec(remaining);

  if (nextMatch) {
    return remaining
      .slice(0, nextMatch.index)
      .trim();
  }

  return remaining.trim();
};

/*
 * ==========================================
 * NORMALIZE SKILL TEXT
 * ==========================================
 */

const normalizeSkillText = (
  value: string
): string => {
  return value
    .toLowerCase()
    .replace(/[•·]/g, ",")
    .replace(/\s+/g, " ")
    .trim();
};

/*
 * ==========================================
 * CHECK EXPLICIT SKILL
 * ==========================================
 */

const containsExplicitSkill = (
  skillsText: string,
  keyword: string
): boolean => {
  const text =
    normalizeSkillText(skillsText);

  const target =
    normalizeSkillText(keyword);

  if (!text || !target) {
    return false;
  }

  const escaped =
    target.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

  const pattern =
    new RegExp(
      `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
      "i"
    );

  return pattern.test(text);
};

/*
 * ==========================================
 * DETECT ROLE SKILLS
 * ==========================================
 */

const detectRoleSkills = (
  resumeText: string,
  role: string
): {
  detected: string[];
  missing: string[];
  score: number;
  skillsSection: string;
} => {
  const targetSkills =
    roleSkills[role] ||
    roleSkills["Software Engineer"];

  const skillsSection =
    extractSkillsSection(
      resumeText
    );

  /*
   * IMPORTANT:
   *
   * No Skills section = no detected
   * skills. We do NOT search Experience,
   * Profile, Projects, etc.
   */
  if (!skillsSection) {
    return {
      detected: [],
      missing: targetSkills,
      score: 0,
      skillsSection: "",
    };
  }

  const detected =
    targetSkills.filter((skill) => {
      const aliases =
        skillAliases[skill] ||
        [skill];

      return aliases.some(
        (alias) =>
          containsExplicitSkill(
            skillsSection,
            alias
          )
      );
    });

  const missing =
    targetSkills.filter(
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

/*
 * ==========================================
 * INTERVIEW QUESTIONS
 * ==========================================
 */

const interviewQuestions = [
  {
    question:
      "Tell me about yourself and the technical projects you have worked on.",
    category: "Behavioral",
  },
  {
    question:
      "Explain a difficult technical problem you faced and how you solved it.",
    category: "Technical",
  },
  {
    question:
      "How would you design a scalable application for thousands of users?",
    category: "System Design",
  },
  {
    question:
      "What is the difference between authentication and authorization?",
    category: "Technical",
  },
  {
    question:
      "How do you approach learning a technology you have never used before?",
    category: "Behavioral",
  },
];

const emptyInterviewResponses =
  (): InterviewResponse[] =>
    interviewQuestions.map(() => ({
      answer: "",
      feedback: "",
      score: 0,
    }));

/*
 * ==========================================
 * DASHBOARD
 * ==========================================
 */

export default function DashboardPage() {
  const router = useRouter();

  const [profile, setProfile] =
    useState<CareerProfile | null>(null);

  const [activeTool, setActiveTool] =
    useState<ToolKey>(null);

  /*
   * RESUME STATE
   */

  const [resumeName, setResumeName] =
    useState("");

  const [resumeText, setResumeText] =
    useState("");

  const [resumeAnalyzed, setResumeAnalyzed] =
    useState(false);

  const [resumeScore, setResumeScore] =
    useState(0);

  const [
    resumeDetectedSkills,
    setResumeDetectedSkills,
  ] = useState<string[]>([]);

  const [
    resumeMissingSkills,
    setResumeMissingSkills,
  ] = useState<string[]>([]);

  const [resumeError, setResumeError] =
    useState("");

  /*
   * INTERVIEW STATE
   */

  const [interviewIndex, setInterviewIndex] =
    useState(0);

  const [interviewStarted, setInterviewStarted] =
    useState(false);

  const [interviewCompleted, setInterviewCompleted] =
    useState(false);

  const [
    interviewResponses,
    setInterviewResponses,
  ] = useState<InterviewResponse[]>(
    emptyInterviewResponses()
  );

  const [simulatorRole, setSimulatorRole] =
    useState("AI Engineer");

  /*
   * ==========================================
   * LOAD PROFILE
   * ==========================================
   */

  useEffect(() => {
    const saved =
      localStorage.getItem(
        "karynto-career-profile"
      );

    if (!saved) {
      router.replace("/onboarding");
      return;
    }

    try {
      const parsed =
        JSON.parse(saved);

      setProfile({
        goal:
          parsed.goal ||
          "Find a suitable technology career",

        role:
          parsed.role ||
          "Software Engineer",

        skills:
          Array.isArray(parsed.skills)
            ? parsed.skills
            : [],
      });
    } catch {
      router.replace("/onboarding");
      return;
    }

    const savedInterview =
      localStorage.getItem(
        "karynto-interview-responses"
      );

    if (savedInterview) {
      try {
        const parsed =
          JSON.parse(savedInterview);

        if (
          Array.isArray(parsed) &&
          parsed.length ===
            interviewQuestions.length
        ) {
          setInterviewResponses(
            parsed
          );
        }
      } catch {
        // Ignore invalid saved data.
      }
    }
  }, [router]);

  useEffect(() => {
    const params =
      new URLSearchParams(
        window.location.search
      );

    const tool =
      params.get("tool") as ToolKey;

    const allowed: ToolKey[] = [
      "skills",
      "resume",
      "simulator",
      "interview",
      "roadmap",
      "project",
      "assess",
      "build",
      "apply",
    ];

    if (
      tool &&
      allowed.includes(tool)
    ) {
      setActiveTool(tool);
    }
  }, []);

  /*
   * LOADING
   */

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
        Loading your Career Twin...
      </main>
    );
  }

  /*
   * ==========================================
   * CURRENT PROFILE SKILLS
   * ==========================================
   */

  const normalizedSkills =
    profile.skills.map((skill) =>
      skill.trim().toLowerCase()
    );

  /*
   * ==========================================
   * TARGET ROLE
   * ==========================================
   */

  const targetSkills =
    roleSkills[profile.role] ||
    roleSkills["Software Engineer"];

  /*
   * ==========================================
   * PROFILE SKILL GAP
   * ==========================================
   */

  const missingSkills =
    targetSkills.filter((skill) => {
      const aliases =
        skillAliases[skill] ||
        [skill];

      return !aliases.some((alias) =>
        normalizedSkills.some(
          (userSkill) =>
            userSkill ===
              alias.toLowerCase() ||
            userSkill.includes(
              alias.toLowerCase()
            )
        )
      );
    });

  const matchedSkills =
    targetSkills.filter(
      (skill) =>
        !missingSkills.includes(skill)
    );

  const readiness =
    targetSkills.length > 0
      ? Math.round(
          (matchedSkills.length /
            targetSkills.length) *
            100
        )
      : 0;

  /*
   * ==========================================
   * CAREER SIMULATOR
   * ==========================================
   */

  const simulatorSkills =
    roleSkills[simulatorRole] ||
    roleSkills["Software Engineer"];

  const simulatorMatches =
    simulatorSkills.filter(
      (skill) => {
        const aliases =
          skillAliases[skill] ||
          [skill];

        return aliases.some((alias) =>
          normalizedSkills.some(
            (userSkill) =>
              userSkill ===
                alias.toLowerCase() ||
              userSkill.includes(
                alias.toLowerCase()
              )
          )
        );
      }
    );

  const simulatorReadiness =
    simulatorSkills.length > 0
      ? Math.round(
          (simulatorMatches.length /
            simulatorSkills.length) *
            100
        )
      : 0;

  /*
   * ==========================================
   * INTERVIEW
   * ==========================================
   */

  const currentInterviewResponse =
    interviewResponses[
      interviewIndex
    ] || {
      answer: "",
      feedback: "",
      score: 0,
    };

  const attemptedQuestions =
    interviewResponses.filter(
      (item) =>
        item.answer.trim().length > 0
    ).length;

  const completedScores =
    interviewResponses
      .filter(
        (item) =>
          item.answer.trim().length > 0
      )
      .map((item) => item.score);

  const overallInterviewScore =
    completedScores.length > 0
      ? Math.round(
          completedScores.reduce(
            (sum, score) =>
              sum + score,
            0
          ) /
            completedScores.length
        )
      : 0;

  /*
   * ==========================================
   * CLOSE MODAL
   * ==========================================
   */

  const closeTool = () => {
    setActiveTool(null);
  };

  /*
   * ==========================================
   * SIGN OUT
   * ==========================================
   */

  const handleSignOut = async () => {
    await firebaseSignOut(auth).catch(() => {});

    localStorage.removeItem(
      "karynto-career-profile"
    );

    localStorage.removeItem(
      "karynto-interview-responses"
    );

    router.push("/");
  };

  /*
   * ==========================================
   * INTERVIEW ANSWER
   * ==========================================
   */

  const updateInterviewAnswer = (
    value: string
  ) => {
    setInterviewResponses(
      (current) => {
        const updated = [...current];

        updated[interviewIndex] = {
          ...updated[
            interviewIndex
          ],
          answer: value,
        };

        localStorage.setItem(
          "karynto-interview-responses",
          JSON.stringify(updated)
        );

        return updated;
      }
    );
  };

  /*
   * ==========================================
   * INTERVIEW FEEDBACK
   * ==========================================
   */

  const analyzeInterviewAnswer = () => {
    const answer =
      currentInterviewResponse.answer.trim();

    if (!answer) return;

    const result = interviewFeedback(
      interviewQuestions[
        interviewIndex
      ].question,
      answer
    );

    setInterviewResponses(
      (current) => {
        const updated = [...current];

        updated[interviewIndex] = {
          answer,
          feedback:
            `${result.feedback} ${
              result.improvements.length
                ? `Next focus: ${result.improvements[0]}`
                : ""
            }`.trim(),
          score: result.score,
        };

        localStorage.setItem(
          "karynto-interview-responses",
          JSON.stringify(updated)
        );

        return updated;
      }
    );
  };

  /*
   * ==========================================
   * NEXT QUESTION
   * ==========================================
   */

  const nextInterviewQuestion = () => {
    if (
      interviewIndex <
      interviewQuestions.length - 1
    ) {
      setInterviewIndex(
        (current) =>
          current + 1
      );
    } else {
      setInterviewCompleted(true);
    }
  };

  /*
   * ==========================================
   * PREVIOUS QUESTION
   * ==========================================
   */

  const previousInterviewQuestion =
    () => {
      if (interviewIndex > 0) {
        setInterviewIndex(
          (current) =>
            current - 1
        );
      }
    };

  /*
   * ==========================================
   * RESTART INTERVIEW
   * ==========================================
   */

  const restartInterview = () => {
    const emptyResponses =
      emptyInterviewResponses();

    setInterviewResponses(
      emptyResponses
    );

    setInterviewIndex(0);
    setInterviewCompleted(false);
    setInterviewStarted(true);

    localStorage.removeItem(
      "karynto-interview-responses"
    );
  };

  /*
   * ==========================================
   * RESUME FILE READER
   * ==========================================
   */

  const readResumeFile = async (
    file: File
  ) => {
    setResumeName(file.name);
    setResumeText("");
    setResumeAnalyzed(false);
    setResumeScore(0);
    setResumeDetectedSkills([]);
    setResumeMissingSkills([]);
    setResumeError("");

    try {
      /*
       * TXT
       */

      if (
        file.type ===
          "text/plain" ||
        file.name
          .toLowerCase()
          .endsWith(".txt")
      ) {
        const text =
          await file.text();

        if (!text.trim()) {
          throw new Error(
            "This TXT file is empty."
          );
        }

        setResumeText(
          cleanResumeText(text)
        );

        return;
      }

      /*
       * PDF
       */

      if (
        file.type ===
          "application/pdf" ||
        file.name
          .toLowerCase()
          .endsWith(".pdf")
      ) {
        const arrayBuffer =
          await file.arrayBuffer();

        const pdf =
          await pdfjsLib.getDocument({
            data: new Uint8Array(
              arrayBuffer
            ),
          }).promise;

        let extractedText = "";

        for (
          let pageNumber = 1;
          pageNumber <=
          pdf.numPages;
          pageNumber++
        ) {
          const page =
            await pdf.getPage(
              pageNumber
            );

          const content =
            await page.getTextContent();

          const pageText =
            content.items
              .map((item) => {
                if ("str" in item) {
                  return item.str;
                }

                return "";
              })
              .join(" ");

          extractedText +=
            pageText + "\n";
        }

        if (
          !extractedText.trim()
        ) {
          throw new Error(
            "This PDF contains no selectable text. It may be a scanned/image-only PDF. Please upload a text-based PDF or paste your resume text."
          );
        }

        setResumeText(
          cleanResumeText(
            extractedText
          )
        );

        return;
      }

      /*
       * DOCX
       */

      if (
        file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        file.name
          .toLowerCase()
          .endsWith(".docx")
      ) {
        const arrayBuffer =
          await file.arrayBuffer();

        const result =
          await mammoth.extractRawText({
            arrayBuffer,
          });

        if (
          !result.value.trim()
        ) {
          throw new Error(
            "This DOCX file does not contain readable text."
          );
        }

        setResumeText(
          cleanResumeText(
            result.value
          )
        );

        return;
      }

      throw new Error(
        "Unsupported file type. Please upload PDF, DOCX, or TXT."
      );
    } catch (error) {
      console.error(
        "Resume reading error:",
        error
      );

      setResumeText("");

      setResumeError(
        error instanceof Error
          ? error.message
          : "Unable to read this resume."
      );
    }
  };

  /*
   * ==========================================
   * RESUME ANALYSIS
   *
   * IMPORTANT:
   *
   * NO API CALL.
   *
   * Resume Intelligence uses ONLY the
   * explicit Skills section.
   * ==========================================
   */

  const analyzeResume = () => {
    const rawText =
      resumeText.trim();

    if (!rawText) {
      setResumeError(
        "I could not extract readable text from this document. Please upload a readable PDF/DOCX or paste your resume text."
      );
      return;
    }

    setResumeError("");
    setResumeAnalyzed(false);

    try {
      /*
       * Local analysis is the ONLY source
       * of truth for resume matched/missing
       * skills.
       *
       * This means:
       *
       * Experience → ignored
       * Projects → ignored
       * Profile → ignored
       * Summary → ignored
       *
       * Only:
       *
       * Skills section → checked
       */
      const localAnalysis =
        detectRoleSkills(
          rawText,
          profile.role
        );

      /*
       * Detected skills
       */
      setResumeDetectedSkills(
        localAnalysis.detected
      );

      /*
       * Missing skills
       */
      setResumeMissingSkills(
        localAnalysis.missing
      );

      /*
       * Score
       *
       * detected / required × 100
       */
      setResumeScore(
        Math.max(
          0,
          Math.min(
            100,
            localAnalysis.score
          )
        )
      );

      setResumeAnalyzed(true);
    } catch (error) {
      console.error(
        "Resume analysis error:",
        error
      );

      setResumeAnalyzed(false);

      setResumeError(
        error instanceof Error
          ? error.message
          : "Unable to analyze this resume right now."
      );
    }
  };

  /*
   * ==========================================
   * UI
   * ==========================================
   */

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      {/* HEADER */}

      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-5 md:px-8">
          <button
            onClick={() =>
              setActiveTool(null)
            }
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-bold text-black">
              K
            </div>

            <span className="text-lg font-semibold">
              Karynto
            </span>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] px-3 py-2 text-xs text-emerald-300 sm:block">
              Career Twin Active
            </div>

            <button
              onClick={
                handleSignOut
              }
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-12">
        {/* HERO */}

        <section>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-300">
                Career Intelligence
              </p>

              <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
                Your career,
                <span className="block text-zinc-500">
                  mapped with intelligence.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-500">
                Karynto compares your current
                profile with your target role
                and turns the gap into your
                next actions.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111113] px-5 py-4 lg:min-w-[270px]">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">
                Target role
              </p>

              <p className="mt-2 font-medium text-zinc-200">
                {profile.role}
              </p>
            </div>
          </div>
        </section>

        {/* SUMMARY */}

        <section className="mt-10 grid gap-5 lg:grid-cols-[1.5fr_1fr_1fr]">
          <button
            onClick={() =>
              setActiveTool(
                "skills"
              )
            }
            className="rounded-3xl border border-white/10 bg-[#111113] p-7 text-left transition hover:border-violet-400/20 md:p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">
                  Career readiness
                </p>

                <p className="mt-3 text-5xl font-semibold">
                  {readiness}
                  <span className="text-2xl text-zinc-600">
                    %
                  </span>
                </p>
              </div>

              <div className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1 text-xs text-emerald-300">
                {readiness >=
                70
                  ? "On track"
                  : "Needs work"}
              </div>
            </div>

            <div className="mt-7 h-2 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-300"
                style={{
                  width: `${readiness}%`,
                }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between text-xs">
              <span className="text-zinc-600">
                Based on your target role
              </span>

              <span className="text-violet-300">
                View gaps →
              </span>
            </div>
          </button>

          <div className="rounded-3xl border border-white/10 bg-[#111113] p-7">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">
              Current goal
            </p>

            <h2 className="mt-8 text-xl font-semibold leading-7">
              {profile.goal}
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Your Career Twin is optimized
              around this goal.
            </p>
          </div>

          <button
            onClick={() =>
              setActiveTool(
                "skills"
              )
            }
            className="rounded-3xl border border-white/10 bg-[#111113] p-7 text-left transition hover:border-violet-400/20"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">
              Profile strength
            </p>

            <p className="mt-5 text-4xl font-semibold">
              {
                profile.skills
                  .length
              }
            </p>

            <p className="mt-1 text-sm text-zinc-500">
              skills identified
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {profile.skills
                .slice(0, 4)
                .map(
                  (
                    skill,
                    index
                  ) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg border border-violet-400/10 bg-violet-400/[0.05] px-2.5 py-1.5 text-xs text-violet-200"
                    >
                      {skill}
                    </span>
                  )
                )}
            </div>
          </button>
        </section>

        {/* PROFILE */}

        <section className="mt-6 rounded-3xl border border-white/10 bg-[#111113] p-7 md:p-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">
                Your profile
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                Current skills
              </h2>
            </div>

            <button
              onClick={() =>
                setActiveTool(
                  "skills"
                )
              }
              className="text-sm text-violet-300 hover:text-violet-200"
            >
              Analyze skill gap →
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {profile.skills.length >
            0 ? (
              profile.skills.map(
                (
                  skill,
                  index
                ) => (
                  <span
                    key={`${skill}-${index}`}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-sm text-zinc-300"
                  >
                    {skill}
                  </span>
                )
              )
            ) : (
              <span className="text-sm text-zinc-600">
                No skills added yet.
              </span>
            )}
          </div>
        </section>

        {/* INTELLIGENCE */}

        <section className="mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
              Intelligence layer
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              Everything you need to move
              forward.
            </h2>

            <p className="mt-4 text-sm leading-7 text-zinc-500">
              Analyze, prepare, simulate and
              plan without leaving your
              Career Twin.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ToolCard
              number="01"
              title="Skill Gap Radar"
              description="Identify the skills missing between your current profile and your target role."
              onClick={() =>
                setActiveTool(
                  "skills"
                )
              }
            />

            <ToolCard
              number="02"
              title="Resume Intelligence"
              description="Review your resume structure, signals and alignment with your target role."
              onClick={() =>
                setActiveTool(
                  "resume"
                )
              }
            />

            <ToolCard
              number="03"
              title="Career Simulator"
              description="Compare different career paths against your current profile."
              onClick={() =>
                setActiveTool(
                  "simulator"
                )
              }
            />

            <ToolCard
              number="04"
              title="AI Interview Lab"
              description="Practice technical and behavioral interview questions with saved answers and structured feedback."
              onClick={() =>
                setActiveTool(
                  "interview"
                )
              }
            />

            <ToolCard
              number="05"
              title="90-Day Roadmap"
              description="Turn your target role into a focused sequence of skills and projects."
              onClick={() =>
                setActiveTool(
                  "roadmap"
                )
              }
            />

            <button
              onClick={() =>
                setActiveTool(
                  "project"
                )
              }
              className="rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.09] to-fuchsia-500/[0.04] p-7 text-left transition hover:-translate-y-1 hover:border-violet-400/30"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-violet-300">
                Karynto recommends
              </p>

              <h3 className="mt-8 text-xl font-semibold leading-7">
                Build one project aligned
                with{" "}
                {profile.role}.
              </h3>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Build a role-specific project
                that closes your biggest skill
                gaps.
              </p>

              <div className="mt-7 text-sm font-medium text-violet-300">
                View recommendation →
              </div>
            </button>
          </div>
        </section>

        {/* 90 DAY PHASE */}

        <section className="mt-16 rounded-3xl border border-white/10 bg-[#111113] p-8 md:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-amber-300">
                Next phase
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Your 90-day career path.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-500">
                Move from assessment to
                building and finally to
                applying.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <PhaseButton
                number="01"
                title="Assess"
                text="Understand your gaps"
                onClick={() =>
                  setActiveTool(
                    "assess"
                  )
                }
              />

              <PhaseButton
                number="02"
                title="Build"
                text="Develop targeted skills"
                onClick={() =>
                  setActiveTool(
                    "build"
                  )
                }
              />

              <PhaseButton
                number="03"
                title="Apply"
                text="Become opportunity-ready"
                onClick={() =>
                  setActiveTool(
                    "apply"
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="mt-16 border-t border-white/[0.07] py-8">
          <div className="flex flex-col justify-between gap-3 text-xs text-zinc-600 sm:flex-row">
            <span>
              Karynto · AI Career Intelligence
            </span>

            <span>
              Your career. Your direction. Your
              next move.
            </span>
          </div>
        </footer>
      </div>

      {/* MODAL */}

      {activeTool && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeTool}
        >
          <div
            onClick={(event) =>
              event.stopPropagation()
            }
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#111113] shadow-2xl"
          >
            {/* SKILLS */}

            {activeTool ===
              "skills" && (
              <Panel
                eyebrow="Skill Gap Radar"
                title={`Your ${profile.role} skill gap`}
                description="Karynto compares your current skills with the skills expected for your target role."
                onClose={closeTool}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-5">
                    <p className="text-xs uppercase tracking-wider text-emerald-300">
                      Strong / matched
                    </p>

                    <p className="mt-3 text-3xl font-semibold">
                      {
                        matchedSkills.length
                      }
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {matchedSkills.length >
                      0 ? (
                        matchedSkills.map(
                          (skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-emerald-400/10 bg-emerald-400/[0.05] px-3 py-1.5 text-xs text-emerald-200"
                            >
                              {skill}
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-sm text-zinc-600">
                          No target skills
                          matched yet.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.04] p-5">
                    <p className="text-xs uppercase tracking-wider text-amber-300">
                      Priority gaps
                    </p>

                    <p className="mt-3 text-3xl font-semibold">
                      {
                        missingSkills.length
                      }
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {missingSkills.length >
                      0 ? (
                        missingSkills.map(
                          (skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-amber-400/10 bg-amber-400/[0.05] px-3 py-1.5 text-xs text-amber-200"
                            >
                              {skill}
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-sm text-zinc-600">
                          No major gaps
                          detected.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <p className="text-sm font-medium">
                    Recommended focus
                  </p>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    Start with{" "}
                    <span className="text-violet-300">
                      {missingSkills
                        .slice(0, 3)
                        .join(
                          ", "
                        ) ||
                        "advanced role-specific skills"}
                    </span>
                    . Build one practical
                    project using these skills
                    together.
                  </p>
                </div>
              </Panel>
            )}

            {/* RESUME */}

            {activeTool ===
              "resume" && (
              <Panel
                eyebrow="Resume Intelligence"
                title="Analyze your resume"
                description={`Review your resume against ${profile.role}.`}
                onClose={closeTool}
              >
                <label className="block cursor-pointer rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center transition hover:border-violet-400/30">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    className="hidden"
                    onChange={(event) => {
                      const file =
                        event.target
                          .files?.[0];

                      if (file) {
                        void readResumeFile(
                          file
                        );
                      }

                      event.target.value =
                        "";
                    }}
                  />

                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-xl text-violet-300">
                    ↑
                  </div>

                  <p className="mt-4 font-medium">
                    {resumeName ||
                      "Upload your resume"}
                  </p>

                  <p className="mt-2 text-xs text-zinc-600">
                    PDF, DOCX or TXT
                  </p>

                  <p className="mt-3 text-xs text-zinc-700">
                    Your document is read
                    locally in the browser.
                  </p>
                </label>

                {resumeError && (
                  <div className="mt-4 rounded-2xl border border-red-400/15 bg-red-400/[0.04] p-4">
                    <p className="text-sm leading-6 text-red-300">
                      {resumeError}
                    </p>
                  </div>
                )}

                {resumeText &&
                  !resumeError && (
                    <div className="mt-4 rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-4">
                      <p className="text-xs uppercase tracking-wider text-emerald-300">
                        Document read
                        successfully
                      </p>

                      <p className="mt-2 text-sm text-zinc-400">
                        {
                          resumeText.length.toLocaleString()
                        }{" "}
                        characters extracted
                        from{" "}
                        {resumeName}.
                      </p>
                    </div>
                  )}

                <div className="mt-5">
                  <label className="text-sm text-zinc-400">
                    Or paste your resume
                    text
                  </label>

                  <textarea
                    value={resumeText}
                    onChange={(event) => {
                      setResumeText(
                        event.target.value
                      );

                      setResumeAnalyzed(
                        false
                      );

                      setResumeScore(0);

                      setResumeDetectedSkills(
                        []
                      );

                      setResumeMissingSkills(
                        []
                      );

                      setResumeError("");
                    }}
                    placeholder="Paste your resume content here..."
                    className="mt-3 min-h-[200px] w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-zinc-300 outline-none placeholder:text-zinc-700 focus:border-violet-400/30"
                  />
                </div>

                <button
                  onClick={
                    analyzeResume
                  }
                  disabled={
                    !resumeText.trim()
                  }
                  className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Analyze resume →
                </button>

                {resumeAnalyzed && (
                  <div className="mt-6">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <ResumeCheck
                        title="Resume score"
                        value={`${resumeScore}%`}
                      />

                      <ResumeCheck
                        title="Skills detected"
                        value={`${resumeDetectedSkills.length} found`}
                      />

                      <ResumeCheck
                        title="Priority gaps"
                        value={`${resumeMissingSkills.length} missing`}
                      />
                    </div>

                    <div className="mt-5 rounded-2xl border border-violet-400/10 bg-violet-400/[0.04] p-5">
                      <p className="text-xs uppercase tracking-wider text-violet-300">
                        Role alignment
                      </p>

                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                          style={{
                            width: `${resumeScore}%`,
                          }}
                        />
                      </div>

                      <p className="mt-3 text-sm text-zinc-400">
                        Your resume currently
                        shows a{" "}
                        <span className="text-white">
                          {
                            resumeScore
                          }
                          %
                          explicit
                          skill
                          alignment
                        </span>{" "}
                        with the{" "}
                        {profile.role} role
                        based only on
                        explicitly declared
                        skills in your resume
                        Skills section.
                      </p>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {/* DETECTED */}

                      <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-5">
                        <p className="text-xs uppercase tracking-wider text-emerald-300">
                          Detected skills
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {resumeDetectedSkills.length >
                          0 ? (
                            resumeDetectedSkills.map(
                              (skill) => (
                                <span
                                  key={
                                    skill
                                  }
                                  className="rounded-lg border border-emerald-400/10 px-3 py-1.5 text-xs text-emerald-200"
                                >
                                  {
                                    skill
                                  }
                                </span>
                              )
                            )
                          ) : (
                            <span className="text-sm text-zinc-600">
                              No required
                              target-role
                              skills found
                              in the Skills
                              section.
                            </span>
                          )}
                        </div>
                      </div>

                      {/* MISSING */}

                      <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.04] p-5">
                        <p className="text-xs uppercase tracking-wider text-amber-300">
                          Missing required
                          skills
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {resumeMissingSkills.length >
                          0 ? (
                            resumeMissingSkills.map(
                              (skill) => (
                                <span
                                  key={
                                    skill
                                  }
                                  className="rounded-lg border border-amber-400/10 px-3 py-1.5 text-xs text-amber-200"
                                >
                                  Add:{" "}
                                  {
                                    skill
                                  }
                                </span>
                              )
                            )
                          ) : (
                            <span className="text-sm text-zinc-600">
                              All required
                              target-role
                              skills are
                              present.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                      <p className="text-sm font-medium">
                        Karynto
                        recommendations
                      </p>

                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-500">
                        <li>
                          • Add measurable
                          results to your
                          strongest project
                          descriptions.
                        </li>

                        <li>
                          • Mention technologies
                          you actually used
                          instead of listing
                          unrelated tools.
                        </li>

                        <li>
                          • Highlight projects
                          that demonstrate
                          your target role.
                        </li>

                        {resumeMissingSkills.length >
                          0 && (
                          <li>
                            • Consider adding
                            relevant experience
                            or projects
                            demonstrating{" "}
                            {resumeMissingSkills
                              .slice(
                                0,
                                3
                              )
                              .join(
                                ", "
                              )}
                            .
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}

                <p className="mt-5 text-xs leading-5 text-zinc-600">
                  Resume scoring checks only
                  the required skills for the
                  selected role against skills
                  explicitly declared in the
                  resume's Skills section.
                </p>
              </Panel>
            )}

            {/* SIMULATOR */}

            {activeTool ===
              "simulator" && (
              <Panel
                eyebrow="Career Simulator"
                title="Compare your next direction"
                description="See how your current profile maps against different career paths."
                onClose={closeTool}
              >
                <div className="flex flex-wrap gap-2">
                  {Object.keys(
                    roleSkills
                  ).map((role) => (
                    <button
                      key={role}
                      onClick={() =>
                        setSimulatorRole(
                          role
                        )
                      }
                      className={
                        simulatorRole ===
                        role
                          ? "rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-2.5 text-sm text-violet-200"
                          : "rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-500 hover:text-white"
                      }
                    >
                      {role}
                    </button>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6">
                  <p className="text-xs uppercase tracking-wider text-zinc-600">
                    Simulated target
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold">
                    {simulatorRole}
                  </h3>

                  <div className="mt-6 h-2 rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                      style={{
                        width: `${simulatorReadiness}%`,
                      }}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-zinc-600">
                      Transition readiness
                    </span>

                    <span className="text-violet-300">
                      {
                        simulatorReadiness
                      }
                      %
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {simulatorSkills.map(
                      (skill) => {
                        const matched =
                          simulatorMatches.includes(
                            skill
                          );

                        return (
                          <span
                            key={skill}
                            className={
                              matched
                                ? "rounded-lg border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-1.5 text-xs text-emerald-200"
                                : "rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-600"
                            }
                          >
                            {matched
                              ? "✓ "
                              : ""}
                            {skill}
                          </span>
                        );
                      }
                    )}
                  </div>
                </div>
              </Panel>
            )}

            {/* INTERVIEW */}

            {activeTool ===
              "interview" && (
              <Panel
                eyebrow="AI Interview Lab"
                title="Practice your interview"
                description="Answer realistic questions, move backward or forward, and keep your responses saved."
                onClose={closeTool}
              >
                {!interviewStarted ? (
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-7">
                    <p className="text-sm text-zinc-500">
                      Target role
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {profile.role}
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <ResumeCheck
                        title="Questions"
                        value={interviewQuestions.length.toString()}
                      />

                      <ResumeCheck
                        title="Saved attempts"
                        value={attemptedQuestions.toString()}
                      />

                      <ResumeCheck
                        title="Current score"
                        value={
                          attemptedQuestions >
                          0
                            ? `${overallInterviewScore}%`
                            : "Not started"
                        }
                      />
                    </div>

                    <button
                      onClick={() => {
                        setInterviewStarted(
                          true
                        );
                        setInterviewCompleted(
                          false
                        );
                      }}
                      className="mt-7 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                    >
                      {attemptedQuestions >
                      0
                        ? "Continue interview →"
                        : "Start interview →"}
                    </button>

                    {attemptedQuestions >
                      0 && (
                      <button
                        onClick={
                          restartInterview
                        }
                        className="ml-3 rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-400 hover:text-white"
                      >
                        Start fresh
                      </button>
                    )}
                  </div>
                ) : interviewCompleted ? (
                  <div>
                    <div className="rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.08] to-fuchsia-500/[0.04] p-7 text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-violet-300">
                        Interview complete
                      </p>

                      <p className="mt-5 text-6xl font-semibold">
                        {
                          overallInterviewScore
                        }
                        <span className="text-2xl text-zinc-600">
                          %
                        </span>
                      </p>

                      <p className="mt-3 text-sm text-zinc-500">
                        Overall interview
                        score
                      </p>
                    </div>

                    <div className="mt-5 space-y-3">
                      {interviewQuestions.map(
                        (
                          item,
                          index
                        ) => {
                          const response =
                            interviewResponses[
                              index
                            ];

                          return (
                            <button
                              key={
                                item.question
                              }
                              onClick={() => {
                                setInterviewIndex(
                                  index
                                );
                                setInterviewCompleted(
                                  false
                                );
                              }}
                              className="w-full rounded-2xl border border-white/[0.07] p-4 text-left hover:border-violet-400/20"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-violet-300">
                                  Question{" "}
                                  {index +
                                    1}
                                </span>

                                <span className="text-xs text-zinc-600">
                                  {response.score >
                                  0
                                    ? `${response.score}%`
                                    : "Not attempted"}
                                </span>
                              </div>

                              <p className="mt-2 text-sm text-zinc-400">
                                {
                                  item.question
                                }
                              </p>
                            </button>
                          );
                        }
                      )}
                    </div>

                    <button
                      onClick={
                        restartInterview
                      }
                      className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200"
                    >
                      Practice again
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-violet-400/15 bg-violet-400/[0.05] px-3 py-1 text-xs text-violet-300">
                        {
                          interviewQuestions[
                            interviewIndex
                          ].category
                        }
                      </span>

                      <span className="text-xs text-zinc-600">
                        Question{" "}
                        {interviewIndex +
                          1}{" "}
                        /{" "}
                        {
                          interviewQuestions.length
                        }
                      </span>
                    </div>

                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{
                          width: `${
                            ((interviewIndex +
                              1) /
                              interviewQuestions.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>

                    <h3 className="mt-6 text-xl font-medium leading-8">
                      {
                        interviewQuestions[
                          interviewIndex
                        ].question
                      }
                    </h3>

                    <textarea
                      value={
                        currentInterviewResponse.answer
                      }
                      onChange={(event) =>
                        updateInterviewAnswer(
                          event.target
                            .value
                        )
                      }
                      placeholder="Write your answer here..."
                      className="mt-6 min-h-[180px] w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-5 text-sm leading-6 text-zinc-300 outline-none placeholder:text-zinc-700 focus:border-violet-400/30"
                    />

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={
                          previousInterviewQuestion
                        }
                        disabled={
                          interviewIndex ===
                          0
                        }
                        className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ← Previous
                      </button>

                      <button
                        onClick={
                          analyzeInterviewAnswer
                        }
                        disabled={
                          !currentInterviewResponse.answer.trim()
                        }
                        className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Get feedback
                      </button>

                      <button
                        onClick={
                          nextInterviewQuestion
                        }
                        className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-400 hover:text-white"
                      >
                        {interviewIndex ===
                        interviewQuestions.length -
                          1
                          ? "Finish interview"
                          : "Next question →"}
                      </button>
                    </div>

                    {currentInterviewResponse.feedback && (
                      <div className="mt-5 rounded-2xl border border-violet-400/10 bg-violet-400/[0.04] p-5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs uppercase tracking-wider text-violet-300">
                            Structured feedback
                          </p>

                          <span className="text-sm font-semibold text-violet-200">
                            {
                              currentInterviewResponse.score
                            }
                            %
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-zinc-400">
                          {
                            currentInterviewResponse.feedback
                          }
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between text-xs text-zinc-600">
                      <span>
                        {
                          attemptedQuestions
                        }{" "}
                        of{" "}
                        {
                          interviewQuestions.length
                        }{" "}
                        answered
                      </span>

                      <span>
                        Answers are saved
                        automatically
                      </span>
                    </div>
                  </>
                )}
              </Panel>
            )}

            {/* ROADMAP */}

            {activeTool ===
              "roadmap" && (
              <Panel
                eyebrow="90-Day Roadmap"
                title={`Your path to ${profile.role}`}
                description="A practical sequence for moving from your current profile toward your target role."
                onClose={closeTool}
              >
                <RoadmapItem
                  day="Days 1–30"
                  title="Assess & strengthen"
                  text={`Focus on your highest-priority gaps: ${
                    missingSkills
                      .slice(0, 3)
                      .join(
                        ", "
                      ) ||
                    "role-specific fundamentals"
                  }.`}
                />

                <RoadmapItem
                  day="Days 31–60"
                  title="Build proof"
                  text={`Create a production-quality project that demonstrates your ability to work as a ${profile.role}.`}
                />

                <RoadmapItem
                  day="Days 61–90"
                  title="Prepare & apply"
                  text="Polish your resume, practice interviews, improve your portfolio and start applying to targeted opportunities."
                />
              </Panel>
            )}

            {/* PROJECT */}

            {activeTool ===
              "project" && (
              <Panel
                eyebrow="Karynto Recommendation"
                title={`Build a ${profile.role} project`}
                description="Your next project should demonstrate your target-role skills instead of simply adding another tutorial project."
                onClose={closeTool}
              >
                <div className="rounded-2xl border border-violet-400/15 bg-violet-400/[0.04] p-6">
                  <p className="text-xs uppercase tracking-wider text-violet-300">
                    Recommended project
                  </p>

                  <h3 className="mt-3 text-2xl font-semibold">
                    AI Career Intelligence
                    Platform
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-zinc-500">
                    Build a full-stack
                    application that manages
                    user profiles, analyzes
                    career skills, generates
                    recommendations and
                    presents personalized
                    dashboards.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {profile.skills
                      .slice(0, 5)
                      .map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400"
                          >
                            {skill}
                          </span>
                        )
                      )}

                    {missingSkills
                      .slice(0, 3)
                      .map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-amber-400/10 bg-amber-400/[0.04] px-3 py-1.5 text-xs text-amber-300"
                          >
                            Learn:{" "}
                            {skill}
                          </span>
                        )
                      )}
                  </div>
                </div>
              </Panel>
            )}

            {/* ASSESS */}

            {activeTool ===
              "assess" && (
              <Panel
                eyebrow="Phase 01"
                title="Assess your position"
                description="Understand where you currently stand before deciding what to build next."
                onClose={closeTool}
              >
                <ActionList
                  items={[
                    `Review your ${profile.skills.length} existing skills.`,
                    `Identify the ${missingSkills.length} highest-priority gaps.`,
                    `Compare your profile with ${profile.role} requirements.`,
                    "Choose one focused project to demonstrate your ability.",
                  ]}
                />
              </Panel>
            )}

            {/* BUILD */}

            {activeTool ===
              "build" && (
              <Panel
                eyebrow="Phase 02"
                title="Build targeted capability"
                description="Turn your skill gaps into practical evidence through projects and focused learning."
                onClose={closeTool}
              >
                <ActionList
                  items={[
                    "Choose one production-quality project.",
                    "Prioritize the highest-value missing skills.",
                    "Document your technical decisions.",
                    "Publish the finished work in your portfolio.",
                  ]}
                />
              </Panel>
            )}

            {/* APPLY */}

            {activeTool ===
              "apply" && (
              <Panel
                eyebrow="Phase 03"
                title="Become opportunity-ready"
                description="Use your improved profile to approach relevant internships and entry-level opportunities."
                onClose={closeTool}
              >
                <ActionList
                  items={[
                    "Tailor your resume to each target role.",
                    "Run your resume through Resume Intelligence.",
                    "Practice technical and behavioral interviews.",
                    "Apply to roles that match your strongest skills.",
                  ]}
                />
              </Panel>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

/*
 * ==========================================
 * TOOL CARD
 * ==========================================
 */

function ToolCard({
  number,
  title,
  description,
  onClick,
}: {
  number: string;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-3xl border border-white/10 bg-[#111113] p-7 text-left transition hover:-translate-y-1 hover:border-violet-400/20"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-600">
          {number}
        </span>

        <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.05] px-2.5 py-1 text-[10px] uppercase tracking-wider text-emerald-300">
          Active
        </span>
      </div>

      <h3 className="mt-10 text-xl font-semibold">
        {title}
      </h3>

      <p className="mt-3 min-h-[72px] text-sm leading-6 text-zinc-500">
        {description}
      </p>

      <div className="mt-7 text-sm font-medium text-violet-300 transition group-hover:text-violet-200">
        Open →
      </div>
    </button>
  );
}

/*
 * ==========================================
 * PHASE BUTTON
 * ==========================================
 */

function PhaseButton({
  number,
  title,
  text,
  onClick,
}: {
  number: string;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 text-left transition hover:border-violet-400/20 hover:bg-violet-400/[0.03]"
    >
      <span className="text-xs text-violet-300">
        {number}
      </span>

      <h3 className="mt-5 font-medium">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-zinc-600">
        {text}
      </p>
    </button>
  );
}

/*
 * ==========================================
 * PANEL
 * ==========================================
 */

function Panel({
  eyebrow,
  title,
  description,
  onClose,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex items-start justify-between border-b border-white/[0.07] p-6 md:p-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
            {eyebrow}
          </p>

          <h2 className="mt-3 text-2xl font-semibold md:text-3xl">
            {title}
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
            {description}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close panel"
          className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-500 transition hover:bg-white/[0.05] hover:text-white"
        >
          ×
        </button>
      </div>

      <div className="p-6 md:p-8">
        {children}
      </div>
    </>
  );
}

/*
 * ==========================================
 * RESUME CHECK
 * ==========================================
 */

function ResumeCheck({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
      <p className="text-xs uppercase tracking-wider text-zinc-600">
        {title}
      </p>

      <p className="mt-2 truncate text-sm font-medium text-zinc-300">
        {value}
      </p>
    </div>
  );
}

/*
 * ==========================================
 * ROADMAP ITEM
 * ==========================================
 */

function RoadmapItem({
  day,
  title,
  text,
}: {
  day: string;
  title: string;
  text: string;
}) {
  return (
    <div className="border-b border-white/[0.07] py-5 first:pt-0 last:border-b-0 last:pb-0">
      <p className="text-xs uppercase tracking-wider text-violet-300">
        {day}
      </p>

      <h3 className="mt-2 text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-zinc-500">
        {text}
      </p>
    </div>
  );
}

/*
 * ==========================================
 * ACTION LIST
 * ==========================================
 */

function ActionList({
  items,
}: {
  items: string[];
}) {
  return (
    <div className="space-y-3">
      {items.map(
        (item, index) => (
          <div
            key={`${item}-${index}`}
            className="flex gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs font-medium text-violet-300">
              {index + 1}
            </div>

            <p className="text-sm leading-6 text-zinc-400">
              {item}
            </p>
          </div>
        )
      )}
    </div>
  );
}