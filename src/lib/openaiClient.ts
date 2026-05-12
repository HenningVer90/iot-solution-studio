import { buildSolutionPrompt, systemPrompt } from "@/lib/prompts";
import { solutionResponseJsonSchema } from "@/lib/schemas";
import type { SolutionRequest, SolutionResponse } from "@/types/solution";

type AiSolutionPayload = Omit<SolutionResponse, "source" | "generatedAt">;

type OpenAiResponse = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

const openAiRequestTimeoutMs = 12000;

function extractOutputText(payload: OpenAiResponse) {
  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  return payload.output
    ?.flatMap((item) => item.content || [])
    .map((content) => content.text)
    .filter((text): text is string => typeof text === "string")
    .join("\n");
}

export async function generateAiSolution(
  request: SolutionRequest
): Promise<SolutionResponse | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;

  if (!apiKey || !model) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), openAiRequestTimeoutMs);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        input: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: buildSolutionPrompt(request)
          }
        ],
        text: {
          format: {
            type: "json_schema",
            name: "iot_solution_response",
            schema: solutionResponseJsonSchema,
            strict: true
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as OpenAiResponse;
    const outputText = extractOutputText(payload);

    if (!outputText) {
      throw new Error("OpenAI response did not contain output text.");
    }

    const parsed = JSON.parse(outputText) as AiSolutionPayload;

    return {
      ...parsed,
      source: "ai",
      generatedAt: new Date().toISOString()
    };
  } finally {
    clearTimeout(timeout);
  }
}
