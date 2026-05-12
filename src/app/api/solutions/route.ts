import { buildFallbackSolution } from "@/lib/fallbackEngine";
import { generateAiSolution } from "@/lib/openaiClient";
import { validateSolutionRequest } from "@/lib/schemas";
import type { SkillLevel, SolutionResponse } from "@/types/solution";

export const runtime = "nodejs";

const skillRank: Record<SkillLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2
};

function alignRecommendedPathToSkill(
  solution: SolutionResponse,
  skillLevel: SkillLevel
): SolutionResponse {
  const recommended = solution.options.find(
    (option) => option.id === solution.recommendedPathId
  );

  if (!recommended || skillRank[recommended.complexity] <= skillRank[skillLevel]) {
    return solution;
  }

  const saferOption = solution.options.find(
    (option) => skillRank[option.complexity] <= skillRank[skillLevel]
  );

  return saferOption
    ? {
        ...solution,
        recommendedPathId: saferOption.id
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
      return Response.json(
        alignRecommendedPathToSkill(aiSolution, validation.data.skillLevel)
      );
    }
  } catch (error) {
    console.error("AI solution generation failed. Falling back to local engine.", error);
  }

  return Response.json(
    alignRecommendedPathToSkill(
      buildFallbackSolution(validation.data),
      validation.data.skillLevel
    )
  );
}
