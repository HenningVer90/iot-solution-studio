import {
  budgets,
  environments,
  skillLevels,
  type Budget,
  type Environment,
  type SkillLevel,
  type SolutionRequest
} from "@/types/solution";

type ValidationResult =
  | { ok: true; data: SolutionRequest }
  | { ok: false; error: string };

const isInList = <T extends readonly string[]>(
  value: unknown,
  list: T
): value is T[number] => typeof value === "string" && list.includes(value);

const cleanOptionalString = (value: unknown) =>
  typeof value === "string" ? value.trim().slice(0, 500) : undefined;

export function validateSolutionRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be an object." };
  }

  const record = body as Record<string, unknown>;
  const problem =
    typeof record.problem === "string" ? record.problem.trim().slice(0, 2000) : "";

  if (problem.length < 10) {
    return {
      ok: false,
      error: "Please describe the IoT problem in at least 10 characters."
    };
  }

  if (!isInList(record.environment, environments)) {
    return { ok: false, error: "Environment is invalid." };
  }

  if (!isInList(record.budget, budgets)) {
    return { ok: false, error: "Budget is invalid." };
  }

  if (!isInList(record.skillLevel, skillLevels)) {
    return { ok: false, error: "Skill level is invalid." };
  }

  return {
    ok: true,
    data: {
      problem,
      environment: record.environment as Environment,
      budget: record.budget as Budget,
      skillLevel: record.skillLevel as SkillLevel,
      region: cleanOptionalString(record.region),
      constraints: cleanOptionalString(record.constraints)
    }
  };
}

export const solutionResponseJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "problemSummary",
    "assumptions",
    "recommendedPathId",
    "options",
    "visualization",
    "course",
    "risks",
    "nextQuestions"
  ],
  properties: {
    problemSummary: { type: "string" },
    assumptions: { type: "array", minItems: 2, maxItems: 3, items: { type: "string" } },
    recommendedPathId: { type: "string" },
    options: {
      type: "array",
      minItems: 2,
      maxItems: 2,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "title",
          "summary",
          "complexity",
          "estimatedBudget",
          "bestFor",
          "coreComponents",
          "dataFlow",
          "buildSteps",
          "pros",
          "cons",
          "learningOutcomes"
        ],
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          summary: { type: "string" },
          complexity: { type: "string", enum: skillLevels },
          estimatedBudget: { type: "string", enum: budgets },
          bestFor: { type: "string" },
          coreComponents: {
            type: "array",
            minItems: 3,
            maxItems: 5,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["name", "purpose", "buyingGuidance", "safetyNote"],
              properties: {
                name: { type: "string" },
                purpose: { type: "string" },
                buyingGuidance: { type: "string" },
                safetyNote: { type: "string" }
              }
            }
          },
          dataFlow: { type: "array", minItems: 3, maxItems: 5, items: { type: "string" } },
          buildSteps: { type: "array", minItems: 3, maxItems: 5, items: { type: "string" } },
          pros: { type: "array", minItems: 2, maxItems: 3, items: { type: "string" } },
          cons: { type: "array", minItems: 2, maxItems: 3, items: { type: "string" } },
          learningOutcomes: { type: "array", minItems: 2, maxItems: 3, items: { type: "string" } }
        }
      }
    },
    visualization: {
      type: "object",
      additionalProperties: false,
      required: ["title", "caption", "nodes", "links"],
      properties: {
        title: { type: "string" },
        caption: { type: "string" },
        nodes: {
          type: "array",
          minItems: 5,
          maxItems: 7,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["id", "label", "type", "x", "y"],
            properties: {
              id: { type: "string" },
              label: { type: "string" },
              type: {
                type: "string",
                enum: [
                  "environment",
                  "sensor",
                  "controller",
                  "network",
                  "cloud",
                  "user",
                  "actuator"
                ]
              },
              x: { type: "number" },
              y: { type: "number" }
            }
          }
        },
        links: {
          type: "array",
          minItems: 4,
          maxItems: 7,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["from", "to", "label"],
            properties: {
              from: { type: "string" },
              to: { type: "string" },
              label: { type: "string" }
            }
          }
        }
      }
    },
    course: {
      type: "object",
      additionalProperties: false,
      required: ["title", "promise", "modules"],
      properties: {
        title: { type: "string" },
        promise: { type: "string" },
        modules: {
          type: "array",
          minItems: 3,
          maxItems: 3,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "outcome", "lessons"],
            properties: {
              title: { type: "string" },
              outcome: { type: "string" },
              lessons: { type: "array", minItems: 3, maxItems: 3, items: { type: "string" } }
            }
          }
        }
      }
    },
    risks: { type: "array", minItems: 3, maxItems: 4, items: { type: "string" } },
    nextQuestions: { type: "array", minItems: 3, maxItems: 4, items: { type: "string" } }
  }
} as const;
