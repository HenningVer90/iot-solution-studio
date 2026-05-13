import type { SolutionRequest, SolutionResponse } from "@/types/solution";

export type ContextInputs = {
  siteSize: string;
  connectivity: string;
  automationGoal: string;
  criticalLoads: string;
  dataDestination: string;
  installationLimit: string;
};

export type SavedProject = {
  id: string;
  ownerId?: string;
  title: string;
  savedAt: string;
  form: SolutionRequest;
  contextInputs: ContextInputs;
  solution: SolutionResponse;
};

export const emptyContextInputs: ContextInputs = {
  siteSize: "",
  connectivity: "",
  automationGoal: "",
  criticalLoads: "",
  dataDestination: "",
  installationLimit: ""
};
