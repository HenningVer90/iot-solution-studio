import { buildFallbackSolution } from "@/lib/fallbackEngine";
import { solutionMismatchesRequestedUseCase } from "@/lib/iotUseCases";
import { generateAiSolution } from "@/lib/openaiClient";
import { validateSolutionRequest } from "@/lib/schemas";
import type { Budget, SkillLevel, SolutionResponse } from "@/types/solution";

export const runtime = "nodejs";
export const maxDuration = 90;

const skillRank: Record<SkillLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2
};

const budgetRank: Record<Budget, number> = {
  low: 0,
  medium: 1,
  high: 2
};

function alignRecommendedPathToContext(
  solution: SolutionResponse,
  skillLevel: SkillLevel,
  budget: Budget
): SolutionResponse {
  const recommended = solution.options.find(
    (option) => option.id === solution.recommendedPathId
  );

  if (
    !recommended ||
    (skillRank[recommended.complexity] <= skillRank[skillLevel] &&
      budgetRank[recommended.estimatedBudget] <= budgetRank[budget])
  ) {
    return solution;
  }

  const safestOption = solution.options.find(
    (option) =>
      skillRank[option.complexity] <= skillRank[skillLevel] &&
      budgetRank[option.estimatedBudget] <= budgetRank[budget]
  );
  const skillSafeOption = solution.options.find(
    (option) => skillRank[option.complexity] <= skillRank[skillLevel]
  );
  const nextRecommended = safestOption || skillSafeOption;

  return nextRecommended
    ? {
        ...solution,
        recommendedPathId: nextRecommended.id
      }
    : solution;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const validation = validateSolutionRequest(body);

  if (!validation.ok) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  try {
    const aiSolution = await generateAiSolution(validation.data);

    if (aiSolution) {
      const alignedAiSolution = alignRecommendedPathToContext(
        aiSolution,
        validation.data.skillLevel,
        validation.data.budget
      );

      if (!solutionMismatchesRequestedUseCase(validation.data, alignedAiSolution)) {
        return Response.json(alignedAiSolution);
      }

      console.warn(
        "AI solution domain did not match the requested IoT use case. Falling back to local domain engine."
      );
    }
  } catch (error) {
    console.error("AI solution generation failed. Falling back to local engine.", error);
  }

  return Response.json(
    alignRecommendedPathToContext(
      buildFallbackSolution(validation.data),
      validation.data.skillLevel,
      validation.data.budget
    )
  );
}
