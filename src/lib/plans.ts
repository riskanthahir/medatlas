export type Plan = {
  key: string;
  name: string;
  price: number;
  original: number;
  annual: number;
  tag?: string;
  color: string;
  gradient: string;
  features: string[];
  limits: { short: string; detailed: string; mcq: string; cases: string };
};

export const PLANS: Plan[] = [
  {
    key: "free", name: "Free", price: 0, original: 0, annual: 0, tag: "CURRENT PLAN",
    color: "#64748b", gradient: "from-slate-100 to-slate-50",
    features: ["Preview the entire library", "5 short notes / month", "5 detailed notes / month", "5 MCQs / month", "Basic progress tracking"],
    limits: { short: "5 / month", detailed: "5 / month", mcq: "5 / month", cases: "Preview only" },
  },
  {
    key: "basic", name: "Basic", price: 15, original: 30, annual: 144, tag: "STARTER",
    color: "#0fb9a6", gradient: "from-[#0fb9a6] to-[#0ca58f]",
    features: ["Unlimited short notes", "5 detailed notes / month", "5 MCQs / month", "Bookmarks & highlights", "All subjects included"],
    limits: { short: "Unlimited", detailed: "5 / month", mcq: "5 / month", cases: "Preview only" },
  },
  {
    key: "standard", name: "Standard", price: 29, original: 58, annual: 278, tag: "MOST POPULAR",
    color: "#2563eb", gradient: "from-[#3b82f6] to-[#2563eb]",
    features: ["Unlimited short notes", "Unlimited detailed notes", "5 MCQs / month", "Tables, charts & diagrams", "Exam-track filters", "Spaced-repetition review"],
    limits: { short: "Unlimited", detailed: "Unlimited", mcq: "5 / month", cases: "10 / month" },
  },
  {
    key: "pro", name: "Pro", price: 49, original: 78, annual: 470, tag: "BEST VALUE",
    color: "#8b5cf6", gradient: "from-[#a78bfa] to-[#7c3aed]",
    features: ["Everything in Standard", "Unlimited MCQs + explanations", "Unlimited clinical cases", "AI study planner & tutor", "Offline notes & PDF export", "Analytics and weak-area insights"],
    limits: { short: "Unlimited", detailed: "Unlimited", mcq: "Unlimited", cases: "Unlimited" },
  },
];

export const PER_SUBJECT_PRICE = 10;

export const EXAM_BADGES = [
  { label: "USMLE", color: "#2563eb" },
  { label: "PLAB", color: "#8b5cf6" },
  { label: "AMC", color: "#06b6d4" },
  { label: "NEET PG", color: "#f43f5e" },
  { label: "MRCP", color: "#f59e0b" },
];
