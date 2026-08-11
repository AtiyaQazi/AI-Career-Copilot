import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

/* =========================================================
   ROLE SKILLS
========================================================= */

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

/* =========================================================
   SKILL ALIASES
========================================================= */

const skillAliases: Record<string, string[]> = {
  javascript: ["javascript", "js"],

  react: ["react", "react.js", "reactjs"],

  "node.js": ["node.js", "nodejs", "node js", "node"],

  "express.js": ["express.js", "expressjs", "express"],

  sql: [
    "sql",
    "mysql",
    "postgresql",
    "postgres",
    "sqlite",
  ],

  mongodb: [
    "mongodb",
    "mongo db",
    "mongo",
  ],

  "rest apis": [
    "rest api",
    "rest apis",
    "restful api",
    "restful apis",
  ],

  git: [
    "git",
    "github",
    "gitlab",
  ],

  typescript: [
    "typescript",
    "type script",
    "ts",
  ],

  testing: [
    "testing",
    "unit testing",
    "integration testing",
    "software testing",
    "test automation",
    "jest",
    "cypress",
    "playwright",
  ],

  "data structures": [
    "data structures",
    "data structure",
  ],

  algorithms: [
    "algorithms",
    "algorithm",
  ],

  "system design": [
    "system design",
  ],

  apis: [
    "api",
    "apis",
    "rest api",
    "rest apis",
  ],

  "object-oriented programming": [
    "object oriented programming",
    "object-oriented programming",
    "object oriented",
    "object-oriented",
    "oop",
  ],

  "problem solving": [
    "problem solving",
    "problem-solving",
  ],

  "cloud basics": [
    "cloud",
    "aws",
    "azure",
    "google cloud",
    "gcp",
  ],

  python: [
    "python",
  ],

  "machine learning": [
    "machine learning",
    "machine-learning",
    "ml",
  ],

  "deep learning": [
    "deep learning",
    "deep-learning",
    "dl",
  ],

  pytorch: [
    "pytorch",
  ],

  tensorflow: [
    "tensorflow",
  ],

  llms: [
    "llm",
    "llms",
    "large language model",
    "large language models",
  ],

  "data processing": [
    "data processing",
    "data preprocessing",
    "data pre-processing",
  ],

  statistics: [
    "statistics",
    "statistical analysis",
    "statistical",
  ],

  "model deployment": [
    "model deployment",
    "model serving",
    "model inference",
    "deployment",
  ],

  mlops: [
    "mlops",
    "ml ops",
  ],

  pandas: [
    "pandas",
  ],

  numpy: [
    "numpy",
  ],

  "data visualization": [
    "data visualization",
    "data visualisation",
    "tableau",
    "power bi",
  ],

  "data cleaning": [
    "data cleaning",
    "data cleansing",
  ],

  jupyter: [
    "jupyter",
    "jupyter notebook",
  ],
};

/* =========================================================
   NORMALIZE TEXT
========================================================= */

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s+#.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* =========================================================
   CHECK SKILL
========================================================= */

function containsSkill(
  text: string,
  skill: string
): boolean {
  const normalizedText = normalize(text);

  const normalizedSkill = normalize(skill);

  const aliases =
    skillAliases[normalizedSkill] || [
      normalizedSkill,
    ];

  return aliases.some((alias) => {
    const normalizedAlias = normalize(alias);

    return (
      normalizedText.includes(normalizedAlias) ||
      normalizedText.includes(
        normalizedAlias.replace(/[.\s-]/g, "")
      )
    );
  });
}

/* =========================================================
   SECTION SCORE
========================================================= */

function calculateSectionScore(
  text: string,
  keywords: string[],
  maxScore: number
): number {
  if (keywords.length === 0) {
    return 0;
  }

  const found = keywords.filter((keyword) =>
    containsSkill(text, keyword)
  ).length;

  return Math.min(
    maxScore,
    Math.round(
      (found / keywords.length) * maxScore
    )
  );
}

/* =========================================================
   RESUME ANALYSIS
========================================================= */

function analyzeResume(
  text: string,
  role: string
) {
  const cleanText = normalize(text);

  const targetSkills =
    roleSkills[role] ||
    roleSkills["Software Engineer"];

  /* -------------------------------------------------------
     MATCHED SKILLS
  ------------------------------------------------------- */

  const matchedSkills = targetSkills.filter(
    (skill) =>
      containsSkill(cleanText, skill)
  );

  const missingSkills = targetSkills.filter(
    (skill) =>
      !matchedSkills.includes(skill)
  );

  const skillCoverage =
    targetSkills.length === 0
      ? 0
      : Math.round(
          (matchedSkills.length /
            targetSkills.length) *
            100
        );

  /* -------------------------------------------------------
     SECTION DETECTION
  ------------------------------------------------------- */

  const sectionChecks = {
    contact:
      /email|e-mail|phone|mobile|linkedin|github|contact/.test(
        cleanText
      ),

    summary:
      /summary|profile|objective|about me|professional summary/.test(
        cleanText
      ),

    education:
      /education|university|college|degree|bachelor|master|bs computer science/.test(
        cleanText
      ),

    skills:
      /skills|technical skills|technologies|technical expertise|core skills/.test(
        cleanText
      ),

    projects:
      /projects|project experience|personal project|final year project|fyp/.test(
        cleanText
      ),

    experience:
      /experience|employment|work history|internship|research experience|professional experience/.test(
        cleanText
      ),
  };

  const sectionCount =
    Object.values(sectionChecks).filter(
      Boolean
    ).length;

  const completenessScore = Math.round(
    (sectionCount /
      Object.keys(sectionChecks).length) *
      15
  );

  /* -------------------------------------------------------
     PROJECT SCORE
  ------------------------------------------------------- */

  const projectScore =
    calculateSectionScore(
      cleanText,
      [
        "projects",
        "github",
        "developed",
        "built",
        "implemented",
        "application",
        "system",
        "model",
        "project",
      ],
      20
    );

  /* -------------------------------------------------------
     KEYWORD SCORE
  ------------------------------------------------------- */

  const keywordScore =
    calculateSectionScore(
      cleanText,
      targetSkills,
      15
    );

  /* -------------------------------------------------------
     WORD COUNT / QUALITY
  ------------------------------------------------------- */

  const wordCount = cleanText
    .split(/\s+/)
    .filter(Boolean).length;

  const qualityScore = Math.min(
    10,
    Math.round(
      Math.min(wordCount, 800) / 80
    )
  );

  /* -------------------------------------------------------
     EXPERIENCE SCORE
  ------------------------------------------------------- */

  const experienceScore =
    sectionChecks.experience ? 10 : 0;

  /* -------------------------------------------------------
     SKILL SCORE
  ------------------------------------------------------- */

  const skillScore = Math.round(
    skillCoverage * 0.3
  );

  /* -------------------------------------------------------
     INITIAL SCORE
  ------------------------------------------------------- */

  let score =
    skillScore +
    completenessScore +
    projectScore +
    keywordScore +
    qualityScore +
    experienceScore;

  /* -------------------------------------------------------
     RESUME VALIDATION
  ------------------------------------------------------- */

  const resumeSignals = [
    sectionChecks.contact,
    sectionChecks.education,
    sectionChecks.skills,
    sectionChecks.projects,
    sectionChecks.experience,
    sectionChecks.summary,
  ].filter(Boolean).length;

  const looksLikeResume =
    wordCount >= 80 &&
    resumeSignals >= 2;

  if (!looksLikeResume) {
    return {
      isResume: false,

      score: 0,

      message:
        "This document does not appear to be a complete resume. Please upload a valid resume.",

      matchedSkills: [],

      missingSkills: targetSkills,

      strengths: [],

      weakSections: [
        "Resume structure",
        "Relevant content",
      ],

      suggestions: [
        "Upload a proper resume document.",
        "Include your education, skills, projects or experience.",
        "Make sure the document contains your career information.",
      ],

      sections: sectionChecks,

      skillCoverage: 0,

      wordCount,
    };
  }

  /* -------------------------------------------------------
     FINAL SCORE
  ------------------------------------------------------- */

  score = Math.max(
    0,
    Math.min(100, score)
  );

  const strengths: string[] = [];

  const weakSections: string[] = [];

  const suggestions: string[] = [];

  /* -------------------------------------------------------
     SKILL ALIGNMENT
  ------------------------------------------------------- */

  if (
    matchedSkills.length >=
    targetSkills.length * 0.7
  ) {
    strengths.push(
      "Strong alignment with the target role."
    );
  } else if (
    matchedSkills.length >=
    targetSkills.length * 0.4
  ) {
    strengths.push(
      "Moderate alignment with the target role."
    );
  }

  /* -------------------------------------------------------
     PROJECTS
  ------------------------------------------------------- */

  if (sectionChecks.projects) {
    strengths.push(
      "Projects are included."
    );
  } else {
    weakSections.push("Projects");

    suggestions.push(
      "Add 1–3 relevant projects with technologies and measurable results."
    );
  }

  /* -------------------------------------------------------
     EXPERIENCE
  ------------------------------------------------------- */

  if (sectionChecks.experience) {
    strengths.push(
      "Professional, research, or internship experience is included."
    );
  } else {
    weakSections.push("Experience");

    suggestions.push(
      "If you have internships, freelance work, research, or practical experience, add them."
    );
  }

  /* -------------------------------------------------------
     EDUCATION
  ------------------------------------------------------- */

  if (sectionChecks.education) {
    strengths.push(
      "Education information is present."
    );
  } else {
    weakSections.push("Education");

    suggestions.push(
      "Add your degree and institution."
    );
  }

  /* -------------------------------------------------------
     CONTACT
  ------------------------------------------------------- */

  if (sectionChecks.contact) {
    strengths.push(
      "Contact information is present."
    );
  } else {
    weakSections.push(
      "Contact information"
    );

    suggestions.push(
      "Add professional contact information, LinkedIn and GitHub."
    );
  }

  /* -------------------------------------------------------
     SUMMARY
  ------------------------------------------------------- */

  if (!sectionChecks.summary) {
    weakSections.push(
      "Professional summary"
    );

    suggestions.push(
      "Add a short professional summary tailored to your target role."
    );
  }

  /* -------------------------------------------------------
     MISSING SKILLS
  ------------------------------------------------------- */

  if (missingSkills.length > 0) {
    suggestions.push(
      `Consider strengthening: ${missingSkills
        .slice(0, 5)
        .join(", ")}.`
    );
  }

  if (skillCoverage < 50) {
    weakSections.push(
      "Target-role skill alignment"
    );
  }

  /* -------------------------------------------------------
     SCORE FEEDBACK
  ------------------------------------------------------- */

  if (score >= 85) {
    strengths.push(
      "Overall resume alignment is strong."
    );
  } else if (score >= 70) {
    strengths.push(
      "Resume has a good foundation but can be improved for the target role."
    );
  }

  /* -------------------------------------------------------
     REMOVE DUPLICATES
  ------------------------------------------------------- */

  const uniqueStrengths = [
    ...new Set(strengths),
  ];

  const uniqueWeakSections = [
    ...new Set(weakSections),
  ];

  const uniqueSuggestions = [
    ...new Set(suggestions),
  ];

  /* -------------------------------------------------------
     RETURN ANALYSIS
  ------------------------------------------------------- */

  return {
    isResume: true,

    score,

    message:
      "Resume successfully analyzed.",

    matchedSkills,

    missingSkills,

    strengths: uniqueStrengths,

    weakSections: uniqueWeakSections,

    suggestions: uniqueSuggestions,

    sections: sectionChecks,

    skillCoverage,

    wordCount,
  };
}

/* =========================================================
   POST API
========================================================= */

export async function POST(
  request: Request
) {
  try {
    const formData =
      await request.formData();

    const file =
      formData.get("file") as
        | File
        | null;

    const resumeText =
      formData
        .get("resumeText")
        ?.toString() || "";

    const role =
      formData
        .get("role")
        ?.toString() ||
      "Software Engineer";

    /* -------------------------------------------------------
       VALIDATE INPUT
    ------------------------------------------------------- */

    if (
      !file &&
      !resumeText.trim()
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            "Please upload a resume or paste resume text.",
        },
        {
          status: 400,
        }
      );
    }

    let extractedText =
      resumeText;

    /* -------------------------------------------------------
       FILE EXTRACTION
    ------------------------------------------------------- */

    if (file) {
      const buffer = Buffer.from(
        await file.arrayBuffer()
      );

      const fileName =
        file.name.toLowerCase();

      /* -----------------------------------------------------
         PDF
      ----------------------------------------------------- */

      if (
        fileName.endsWith(".pdf")
      ) {
        const parser = new PDFParse({
          data: buffer,
        });

        try {
          const result =
            await parser.getText();

          extractedText =
            result.text;
        } finally {
          await parser.destroy();
        }
      }

      /* -----------------------------------------------------
         DOCX / DOC
      ----------------------------------------------------- */

      else if (
        fileName.endsWith(".docx") ||
        fileName.endsWith(".doc")
      ) {
        const result =
          await mammoth.extractRawText(
            {
              buffer,
            }
          );

        extractedText =
          result.value;
      }

      /* -----------------------------------------------------
         TXT
      ----------------------------------------------------- */

      else if (
        fileName.endsWith(".txt")
      ) {
        extractedText =
          buffer.toString("utf-8");
      }

      /* -----------------------------------------------------
         UNSUPPORTED FILE
      ----------------------------------------------------- */

      else {
        return NextResponse.json(
          {
            success: false,

            message:
              "Unsupported file type. Please upload PDF, DOCX or TXT.",
          },
          {
            status: 400,
          }
        );
      }
    }

    /* -------------------------------------------------------
       CHECK EXTRACTED TEXT
    ------------------------------------------------------- */

    if (
      !extractedText.trim()
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            "We could not extract readable text from this document.",
        },
        {
          status: 400,
        }
      );
    }

    /* -------------------------------------------------------
       ANALYZE RESUME
    ------------------------------------------------------- */

    const analysis =
      analyzeResume(
        extractedText,
        role
      );

    /* -------------------------------------------------------
       RETURN RESULT
    ------------------------------------------------------- */

    return NextResponse.json({
      success: true,

      role,

      fileName:
        file?.name ||
        "Pasted Resume",

      analysis,
    });
  } catch (error) {
    console.error(
      "Resume analysis error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Something went wrong while analyzing the resume.",
      },
      {
        status: 500,
      }
    );
  }
}