export type CareerProfile = {
  goal: string;
  role: string;
  skills: string[];
};

export const ROLE_SKILLS: Record<string, string[]> = {
  "Full Stack Developer": ["JavaScript","React","Node.js","Express.js","SQL","MongoDB","REST APIs","Git","TypeScript","Testing"],
  "Software Engineer": ["Data Structures","Algorithms","Git","SQL","System Design","Testing","APIs","Object-Oriented Programming","Problem Solving","Cloud Basics"],
  "AI Engineer": ["Python","Machine Learning","Deep Learning","SQL","APIs","PyTorch","TensorFlow","LLMs","Data Processing","Git"],
  "ML Engineer": ["Python","Machine Learning","Statistics","SQL","Data Processing","Model Deployment","MLOps","Git","Deep Learning","APIs"],
  "Data Scientist": ["Python","Statistics","SQL","Pandas","NumPy","Machine Learning","Data Visualization","Data Cleaning","Jupyter","Git"],
};

export const SKILL_ALIASES: Record<string, string[]> = {
  javascript:["javascript","java script","js"], react:["react","react.js","reactjs"],
  "node.js":["node.js","nodejs","node js","node"], "express.js":["express.js","expressjs","express"],
  sql:["sql","mysql","postgresql","postgres","sqlite"], mongodb:["mongodb","mongo db","mongo"],
  "rest apis":["rest api","rest apis","restful api","restful apis"], git:["git","github","gitlab"],
  typescript:["typescript","type script","ts"], testing:["testing","unit testing","integration testing","software testing","test automation","jest","cypress","playwright"],
  "data structures":["data structures","data structure"], algorithms:["algorithms","algorithm"],
  "system design":["system design"], apis:["api","apis","rest api","rest apis"],
  "object-oriented programming":["object oriented programming","object-oriented programming","object oriented","object-oriented","oop"],
  "problem solving":["problem solving","problem-solving"], "cloud basics":["cloud","aws","azure","google cloud","gcp"],
  python:["python"], "machine learning":["machine learning","machine-learning","ml"],
  "deep learning":["deep learning","deep-learning","dl"], pytorch:["pytorch"], tensorflow:["tensorflow"],
  llms:["llm","llms","large language model","large language models"],
  "data processing":["data processing","data preprocessing","data pre-processing"],
  statistics:["statistics","statistical analysis","statistical"], "model deployment":["model deployment","model serving","model inference","deployment"],
  mlops:["mlops","ml ops"], pandas:["pandas"], numpy:["numpy"],
  "data visualization":["data visualization","data visualisation","tableau","power bi"],
  "data cleaning":["data cleaning","data cleansing"], jupyter:["jupyter","jupyter notebook"],
};

export function normalize(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}+#.]+/gu, " ").replace(/\s+/g, " ").trim();
}

export function skillAliases(skill: string) {
  return SKILL_ALIASES[skill.toLowerCase()] ?? [skill.toLowerCase()];
}

export function hasSkill(skills: string[], required: string) {
  const current = skills.map(normalize);
  return skillAliases(required).some(alias => {
    const a = normalize(alias);
    return current.some(s => s === a || s.includes(a) || a.includes(s));
  });
}

export function skillAnalysis(profile: CareerProfile) {
  const required = ROLE_SKILLS[profile.role] ?? ROLE_SKILLS["Software Engineer"];
  const matched = required.filter(skill => hasSkill(profile.skills, skill));
  const missing = required.filter(skill => !matched.includes(skill));
  const readiness = required.length ? Math.round(matched.length / required.length * 100) : 0;
  return { required, matched, missing, readiness };
}

const ROLE_CONTEXT: Record<string, { focus: string; project: string; outcome: string }> = {
  "Full Stack Developer": { focus:"TypeScript, APIs, testing and production backend work", project:"a production-ready full-stack application", outcome:"ship a deployed product with authentication, APIs, database and tests" },
  "Software Engineer": { focus:"data structures, algorithms, system design and testing", project:"a scalable software project", outcome:"demonstrate clean architecture, testing and engineering trade-offs" },
  "AI Engineer": { focus:"Python, ML fundamentals, LLMs and model-serving APIs", project:"an AI-powered application with an evaluation layer", outcome:"show a working model/product with measurable evaluation and deployment" },
  "ML Engineer": { focus:"ML pipelines, statistics, deployment and MLOps", project:"an end-to-end ML service", outcome:"show training, evaluation, deployment and monitoring" },
  "Data Scientist": { focus:"Python, statistics, SQL and clear data storytelling", project:"an end-to-end analytics/ML case study", outcome:"show data cleaning, analysis, modeling and business conclusions" },
};

export function careerContext(role: string) {
  return ROLE_CONTEXT[role] ?? ROLE_CONTEXT["Software Engineer"];
}

export function buildRoadmap(profile: CareerProfile) {
  const { missing } = skillAnalysis(profile);
  const ctx = careerContext(profile.role);
  const priority = missing.slice(0, 5);
  return [
    { phase:"01", days:"Days 1–30", title:"Close the highest-impact gaps", objective:`Build a strong foundation in ${ctx.focus}.`, actions:priority.length ? priority.map(s => `Learn and practice ${s} through a small hands-on task.`) : ["Validate your fundamentals with a timed assessment.","Choose one technical area to deepen."], proof:"Publish notes, exercises, or a small working demo for each priority skill." },
    { phase:"02", days:"Days 31–60", title:"Build proof, not tutorials", objective:`Build ${ctx.project}.`, actions:[`Use ${priority.slice(0,3).join(", ") || "your strongest skills"} in one coherent project.`,"Add tests, documentation and a clear README.","Deploy or demo the project and record measurable results."], proof:`Your portfolio should clearly ${ctx.outcome}.` },
    { phase:"03", days:"Days 61–90", title:"Become opportunity-ready", objective:"Turn your new capability into evidence employers can evaluate.", actions:["Rewrite resume bullets around impact, not responsibilities.","Practice role-specific interview questions and improve weak answers.","Polish GitHub/portfolio and start targeted applications."], proof:"One role-targeted resume, one polished project, and a repeatable application routine." },
  ];
}

export function generateProject(profile: CareerProfile) {
  const { missing } = skillAnalysis(profile);
  const ctx = careerContext(profile.role);
  return {
    title: `${profile.role} Career Proof Project`,
    pitch:`Build ${ctx.project} that proves your ability to work as a ${profile.role}.`,
    stack:[...profile.skills.slice(0,4), ...missing.slice(0,3)],
    features:["Clear problem statement and user flow","Production-quality architecture","Tests and error handling","Deployed demo + README","Short demo video or screenshots"],
    success:`Success means you can explain every technical decision and ${ctx.outcome}.`,
  };
}

export function interviewFeedback(question: string, answer: string) {
  const text = answer.trim();
  if (!text) return { score:0, feedback:"Write an answer before requesting feedback.", strengths:[], improvements:["Answer the question directly."], structure:"Missing" };
  const words = text.split(/\s+/).length;
  const lower = text.toLowerCase();
  const signals = {
    example:/\b(for example|e\.g\.|project|internship|when i|i built|i worked)\b/.test(lower),
    action:/\b(i |my |implemented|designed|built|debugged|optimized|led|created|solved)\b/.test(lower),
    result:/\b(result|impact|improved|increased|reduced|saved|achieved|users|%|ms|seconds)\b/.test(lower),
    technical:/\b(api|database|algorithm|react|python|sql|system|testing|model|architecture|deployment|cloud)\b/.test(lower),
  };
  let score = 35;
  score += Math.min(20, Math.floor(words / 10));
  score += signals.example ? 10 : 0;
  score += signals.action ? 10 : 0;
  score += signals.result ? 10 : 0;
  score += signals.technical ? 5 : 0;
  score = Math.min(95, score);
  const improvements:string[] = [];
  if (!signals.example) improvements.push("Add one concrete situation or project.");
  if (!signals.action) improvements.push("Make your personal contribution explicit: what you did.");
  if (!signals.result) improvements.push("End with a measurable result, lesson, or outcome.");
  if (words > 140) improvements.push("Tighten the answer; keep only details that support the point.");
  if (words < 35) improvements.push("Add enough context to show your reasoning.");
  const structure = signals.example && signals.action && signals.result ? "Strong STAR-style evidence" : signals.action && signals.result ? "Good evidence, add context" : "Needs a clearer example and outcome";
  return { score, feedback: improvements.length ? improvements.join(" ") : "Strong answer. Keep the structure, make the result concrete, and be ready to explain your technical decisions.", strengths:Object.entries(signals).filter(([,v])=>v).map(([k])=>k), improvements, structure };
}
