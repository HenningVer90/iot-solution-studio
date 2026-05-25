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

const defaultOpenAiRequestTimeoutMs = 55000;
const defaultOpenAiMaxOutputTokens = 3500;

function getOpenAiRequestTimeoutMs() {
  const configuredTimeout = Number(process.env.OPENAI_REQUEST_TIMEOUT_MS);

  return Number.isFinite(configuredTimeout) && configuredTimeout >= 5000
    ? configuredTimeout
    : defaultOpenAiRequestTimeoutMs;
}

function getOpenAiMaxOutputTokens() {
  const configuredMaxOutputTokens = Number(process.env.OPENAI_MAX_OUTPUT_TOKENS);

  return Number.isFinite(configuredMaxOutputTokens) && configuredMaxOutputTokens >= 1000
    ? configuredMaxOutputTokens
    : defaultOpenAiMaxOutputTokens;
}

function supportsReasoningConfig(model: string) {
  const normalizedModel = model.toLowerCase();

  return normalizedModel.startsWith("gpt-5") || normalizedModel.startsWith("o");
}

function getReasoningEffort(model: string) {
  if (!supportsReasoningConfig(model)) {
    return "";
  }

  const configuredEffort = process.env.OPENAI_REASONING_EFFORT || "none";

  return configuredEffort === "minimal" ? "none" : configuredEffort;
}

function getTextVerbosity(model: string) {
  if (!model.toLowerCase().startsWith("gpt-5")) {
    return "";
  }

  return process.env.OPENAI_TEXT_VERBOSITY || "low";
}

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
  const timeout = setTimeout(() => controller.abort(), getOpenAiRequestTimeoutMs());
  const reasoningEffort = getReasoningEffort(model);
  const textVerbosity = getTextVerbosity(model);
  const textConfig: Record<string, unknown> = {
    format: {
      type: "json_schema",
      name: "iot_solution_response",
      schema: solutionResponseJsonSchema,
      strict: true
    }
  };

  if (textVerbosity) {
    textConfig.verbosity = textVerbosity;
  }

  const requestBody: Record<string, unknown> = {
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
    max_output_tokens: getOpenAiMaxOutputTokens(),
    store: false,
    text: textConfig
  };

  if (reasoningEffort) {
    requestBody.reasoning = {
      effort: reasoningEffort
    };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(
        `OpenAI request failed with status ${response.status}: ${errorText.slice(0, 700)}`
      );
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
