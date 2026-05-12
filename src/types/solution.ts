export const environments = [
  "home",
  "small_business",
  "farm",
  "workshop",
  "office",
  "other"
] as const;

export const budgets = ["low", "medium", "high"] as const;

export const skillLevels = ["beginner", "intermediate", "advanced"] as const;

export type Environment = (typeof environments)[number];
export type Budget = (typeof budgets)[number];
export type SkillLevel = (typeof skillLevels)[number];

export type SolutionRequest = {
  problem: string;
  environment: Environment;
  budget: Budget;
  skillLevel: SkillLevel;
  region?: string;
  constraints?: string;
};

export type ComponentItem = {
  name: string;
  purpose: string;
  buyingGuidance: string;
  safetyNote: string;
};

export type SolutionOption = {
  id: string;
  title: string;
  summary: string;
  complexity: SkillLevel;
  estimatedBudget: Budget;
  bestFor: string;
  coreComponents: ComponentItem[];
  dataFlow: string[];
  buildSteps: string[];
  pros: string[];
  cons: string[];
  learningOutcomes: string[];
};

export type VisualizationNodeType =
  | "environment"
  | "sensor"
  | "controller"
  | "network"
  | "cloud"
  | "user"
  | "actuator";

export type VisualizationNode = {
  id: string;
  label: string;
  type: VisualizationNodeType;
  x: number;
  y: number;
};

export type VisualizationLink = {
  from: string;
  to: string;
  label: string;
};

export type VisualizationSpec = {
  title: string;
  caption: string;
  nodes: VisualizationNode[];
  links: VisualizationLink[];
};

export type CourseModule = {
  title: string;
  outcome: string;
  lessons: string[];
};

export type MiniCourse = {
  title: string;
  promise: string;
  modules: CourseModule[];
};

export type SolutionResponse = {
  source: "ai" | "fallback";
  generatedAt: string;
  problemSummary: string;
  assumptions: string[];
  recommendedPathId: string;
  options: SolutionOption[];
  visualization: VisualizationSpec;
  course: MiniCourse;
  risks: string[];
  nextQuestions: string[];
};
