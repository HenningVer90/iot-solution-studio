import type { SavedProject } from "@/types/project";

export const savedProjectsStorageKey = "iot-solution-studio.saved-projects.v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function hasStringFields(value: Record<string, unknown>, fields: string[]) {
  return fields.every((field) => typeof value[field] === "string");
}

export function isValidSavedProject(value: unknown): value is SavedProject {
  if (!isRecord(value)) {
    return false;
  }

  if (!isRecord(value.form) || !isRecord(value.contextInputs) || !isRecord(value.solution)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.savedAt === "string" &&
    hasStringFields(value.form, ["problem", "environment", "budget", "skillLevel"]) &&
    hasStringFields(value.contextInputs, [
      "siteSize",
      "connectivity",
      "automationGoal",
      "criticalLoads",
      "dataDestination",
      "installationLimit"
    ]) &&
    typeof value.solution.problemSummary === "string" &&
    Array.isArray(value.solution.options)
  );
}

export function parseSavedProjects(rawValue: string | null) {
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidSavedProject).slice(0, 20);
  } catch {
    return [];
  }
}

export function normalizeSavedProject(value: unknown): SavedProject | null {
  if (!isValidSavedProject(value)) {
    return null;
  }

  return {
    ...value,
    id: value.id.trim().slice(0, 120),
    ownerId:
      typeof value.ownerId === "string"
        ? value.ownerId.trim().slice(0, 120)
        : undefined,
    title: value.title.trim().slice(0, 90) || "Untitled IoT project",
    savedAt: value.savedAt,
    form: {
      ...value.form,
      problem: value.form.problem.trim().slice(0, 2000),
      region: value.form.region?.trim().slice(0, 500),
      constraints: value.form.constraints?.trim().slice(0, 500)
    },
    contextInputs: {
      siteSize: value.contextInputs.siteSize.trim().slice(0, 500),
      connectivity: value.contextInputs.connectivity.trim().slice(0, 500),
      automationGoal: value.contextInputs.automationGoal.trim().slice(0, 500),
      criticalLoads: value.contextInputs.criticalLoads.trim().slice(0, 500),
      dataDestination: value.contextInputs.dataDestination.trim().slice(0, 500),
      installationLimit: value.contextInputs.installationLimit.trim().slice(0, 500)
    }
  };
}
