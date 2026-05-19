import type { SolutionOption, SolutionRequest, SolutionResponse } from "@/types/solution";

export type IoTUseCase =
  | "energy"
  | "water"
  | "agriculture"
  | "cold_chain"
  | "security"
  | "air_quality"
  | "industrial"
  | "generic";

export type UseCaseProfile = {
  id: IoTUseCase;
  label: string;
  simulationTitle: string;
  simulationCopy: string;
  controls: Array<{
    key: "primary" | "window" | "context" | "response";
    label: string;
    unit: string;
    min: number;
    max: number;
    defaultValue: number;
  }>;
  metrics: Array<{
    label: string;
    unit: string;
    getValue: (values: SimulationValues) => number;
    description: string;
  }>;
  dashboardRows: Array<{
    label: string;
    value: string;
    level: number;
    status: string;
  }>;
};

export type SimulationValues = {
  primary: number;
  window: number;
  context: number;
  response: number;
};

export function isGeyserEnergyControlText(rawText: string) {
  const text = rawText.toLowerCase();
  const geyserOrWaterHeater =
    /\bgeyser\b|water heater|water-heater|hot water cylinder|hot-water cylinder|immersion heater/.test(
      text
    );
  const energyOrControlIntent =
    /current|amp|amps|kw|kwh|watt|electric|electricity|cost|tariff|run|runtime|switch|relay|contactor|start|stop|remote|schedule|load|deep sea|dse controller/.test(
      text
    );

  return geyserOrWaterHeater && energyOrControlIntent;
}

const useCaseKeywords: Record<IoTUseCase, string[]> = {
  energy: [
    "energy",
    "electricity",
    "power bill",
    "power usage",
    "kwh",
    "kw",
    "watt",
    "amps",
    "current",
    "current clamp",
    "current transformer",
    "circuit",
    "load",
    "load monitoring",
    "after-hours energy",
    "lighting usage",
    "geyser",
    "water heater",
    "hot water cylinder",
    "immersion heater",
    "running cost",
    "cost to run",
    "remote start",
    "remote stop",
    "start and stop",
    "stop and start",
    "deep sea",
    "dse controller"
  ],
  water: [
    "water",
    "leak",
    "tank",
    "pump",
    "flow",
    "valve",
    "pipe",
    "dam",
    "basin",
    "spillway",
    "overflow",
    "level sensor",
    "water consumption"
  ],
  agriculture: [
    "greenhouse",
    "soil",
    "crop",
    "farm",
    "soil moisture",
    "fertigation",
    "irrigation schedule",
    "growing",
    "nursery",
    "shade"
  ],
  cold_chain: [
    "cold chain",
    "cold-chain",
    "freezer",
    "fridge",
    "refrigeration",
    "temperature compliance",
    "stock loss",
    "food safety",
    "vaccine",
    "chiller"
  ],
  security: [
    "security",
    "access",
    "door",
    "entry",
    "restricted",
    "motion",
    "occupancy",
    "gate",
    "intruder",
    "unauthorized",
    "after-hours access"
  ],
  air_quality: [
    "air quality",
    "iaq",
    "co2",
    "carbon dioxide",
    "ventilation",
    "humidity",
    "humid",
    "particulate",
    "pm2.5",
    "pm10",
    "voc",
    "indoor air",
    "stale air",
    "comfort",
    "mold",
    "mould",
    "hvac"
  ],
  industrial: [
    "machine",
    "asset",
    "vibration",
    "maintenance",
    "production",
    "workshop",
    "motor",
    "compressor",
    "bearing",
    "runtime",
    "equipment"
  ],
  generic: []
};

export const useCaseProfiles: Record<IoTUseCase, UseCaseProfile> = {
  energy: {
    id: "energy",
    label: "Energy operations",
    simulationTitle: "Energy monitoring simulation",
    simulationCopy:
      "Adjust load, operating window, expected occupancy, and response readiness to estimate avoidable energy waste.",
    controls: [
      { key: "primary", label: "Load being monitored", unit: "kW", min: 1, max: 18, defaultValue: 4 },
      { key: "window", label: "Observation window", unit: "hours", min: 1, max: 14, defaultValue: 6 },
      { key: "context", label: "Expected occupancy", unit: "%", min: 0, max: 100, defaultValue: 18 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 45 }
    ],
    metrics: [
      {
        label: "Potential waste",
        unit: "kWh",
        getValue: ({ primary, window, context }) => primary * window * (1 - context / 100),
        description: "Energy usage that looks unusual for the selected operating context."
      },
      {
        label: "Influenced usage",
        unit: "kWh",
        getValue: ({ primary, window, context, response }) =>
          primary * window * (1 - context / 100) * (response / 100),
        description: "Usage that alerts, schedules, or rules could influence."
      },
      {
        label: "Likely alerts",
        unit: "",
        getValue: ({ window, context }) => Math.max(1, Math.round(window * (1 - context / 100))),
        description: "Alert count before thresholds are tuned."
      }
    ],
    dashboardRows: [
      { label: "Energy draw", value: "4.8 kW", level: 72, status: "Elevated" },
      { label: "Occupancy", value: "Low", level: 22, status: "After hours" },
      { label: "Alert threshold", value: "3.2 kW", level: 54, status: "Armed" },
      { label: "Automation readiness", value: "68%", level: 68, status: "Review" }
    ]
  },
  water: {
    id: "water",
    label: "Water operations",
    simulationTitle: "Water and leak simulation",
    simulationCopy:
      "Adjust flow, monitoring window, leak likelihood, and response readiness to estimate water at risk.",
    controls: [
      { key: "primary", label: "Flow being watched", unit: "L/min", min: 1, max: 90, defaultValue: 18 },
      { key: "window", label: "Monitoring window", unit: "hours", min: 1, max: 24, defaultValue: 8 },
      { key: "context", label: "Leak likelihood", unit: "%", min: 0, max: 100, defaultValue: 28 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 55 }
    ],
    metrics: [
      {
        label: "Water at risk",
        unit: "L",
        getValue: ({ primary, window, context }) => primary * 60 * window * (context / 100),
        description: "Estimated water exposed to abnormal flow or leak conditions."
      },
      {
        label: "Avoidable loss",
        unit: "L",
        getValue: ({ primary, window, context, response }) =>
          primary * 60 * window * (context / 100) * (response / 100),
        description: "Estimated volume influenced by earlier detection and response."
      },
      {
        label: "Events to review",
        unit: "",
        getValue: ({ window, context }) => Math.max(1, Math.round((window * context) / 45)),
        description: "Leak, pump, or abnormal-flow events likely to need review."
      }
    ],
    dashboardRows: [
      { label: "Flow rate", value: "18 L/min", level: 62, status: "Watching" },
      { label: "Tank level", value: "64%", level: 64, status: "Stable" },
      { label: "Leak confidence", value: "28%", level: 28, status: "Learning" },
      { label: "Pump runtime", value: "42 min", level: 48, status: "Normal" }
    ]
  },
  agriculture: {
    id: "agriculture",
    label: "Agriculture and climate",
    simulationTitle: "Growing-condition simulation",
    simulationCopy:
      "Adjust climate drift, observation window, moisture gap, and response readiness to estimate intervention pressure.",
    controls: [
      { key: "primary", label: "Climate drift", unit: "deg C", min: 1, max: 15, defaultValue: 5 },
      { key: "window", label: "Observation window", unit: "hours", min: 1, max: 24, defaultValue: 10 },
      { key: "context", label: "Moisture gap", unit: "%", min: 0, max: 100, defaultValue: 34 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 58 }
    ],
    metrics: [
      {
        label: "Crop stress index",
        unit: "pts",
        getValue: ({ primary, window, context }) => (primary * 4 + context / 2) * (window / 10),
        description: "Prototype risk score from climate drift and soil moisture gap."
      },
      {
        label: "Avoidable stress",
        unit: "pts",
        getValue: ({ primary, window, context, response }) =>
          (primary * 4 + context / 2) * (window / 10) * (response / 100),
        description: "Stress that alerts or recommended interventions could reduce."
      },
      {
        label: "Care actions",
        unit: "",
        getValue: ({ window, context }) => Math.max(1, Math.round((window + context / 10) / 4)),
        description: "Suggested irrigation, ventilation, or shading checks."
      }
    ],
    dashboardRows: [
      { label: "Soil moisture", value: "34% gap", level: 66, status: "Needs review" },
      { label: "Temperature drift", value: "5 deg C", level: 44, status: "Watch" },
      { label: "Humidity band", value: "71%", level: 71, status: "Good" },
      { label: "Care queue", value: "3 actions", level: 52, status: "Today" }
    ]
  },
  cold_chain: {
    id: "cold_chain",
    label: "Cold-chain monitoring",
    simulationTitle: "Cold-chain risk simulation",
    simulationCopy:
      "Adjust temperature drift, exposure time, door-open risk, and response readiness to estimate stock-risk minutes.",
    controls: [
      { key: "primary", label: "Temperature drift", unit: "deg C", min: 1, max: 12, defaultValue: 4 },
      { key: "window", label: "Exposure time", unit: "minutes", min: 5, max: 180, defaultValue: 45 },
      { key: "context", label: "Door-open risk", unit: "%", min: 0, max: 100, defaultValue: 38 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 62 }
    ],
    metrics: [
      {
        label: "Risk minutes",
        unit: "min",
        getValue: ({ primary, window, context }) => window * (primary / 4) * (1 + context / 100),
        description: "Minutes of possible temperature exposure."
      },
      {
        label: "Protected minutes",
        unit: "min",
        getValue: ({ primary, window, context, response }) =>
          window * (primary / 4) * (1 + context / 100) * (response / 100),
        description: "Exposure minutes that alerts and escalation could influence."
      },
      {
        label: "Escalations",
        unit: "",
        getValue: ({ primary, context }) => Math.max(1, Math.round((primary + context / 10) / 3)),
        description: "Likely alerts requiring action."
      }
    ],
    dashboardRows: [
      { label: "Temperature drift", value: "4 deg C", level: 58, status: "Watch" },
      { label: "Door-open risk", value: "38%", level: 38, status: "Learning" },
      { label: "Probe health", value: "Online", level: 88, status: "Healthy" },
      { label: "Escalation SLA", value: "7 min", level: 70, status: "Armed" }
    ]
  },
  security: {
    id: "security",
    label: "Access awareness",
    simulationTitle: "Access-event simulation",
    simulationCopy:
      "Adjust entry points, after-hours window, expected occupancy, and response readiness to estimate suspicious events.",
    controls: [
      { key: "primary", label: "Entry points", unit: "", min: 1, max: 16, defaultValue: 4 },
      { key: "window", label: "After-hours window", unit: "hours", min: 1, max: 14, defaultValue: 8 },
      { key: "context", label: "Expected occupancy", unit: "%", min: 0, max: 100, defaultValue: 12 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 64 }
    ],
    metrics: [
      {
        label: "Events to review",
        unit: "",
        getValue: ({ primary, window, context }) => Math.max(1, Math.round(primary * window * (1 - context / 100) / 5)),
        description: "Access or motion events that need review."
      },
      {
        label: "Escalated events",
        unit: "",
        getValue: ({ primary, window, context, response }) =>
          Math.max(1, Math.round(primary * window * (1 - context / 100) * (response / 100) / 6)),
        description: "Events likely to trigger responsible-person escalation."
      },
      {
        label: "Coverage score",
        unit: "%",
        getValue: ({ primary, response }) => Math.min(98, 40 + primary * 3 + response / 2),
        description: "Prototype coverage estimate across monitored entry points."
      }
    ],
    dashboardRows: [
      { label: "Entry coverage", value: "4 doors", level: 68, status: "Mapped" },
      { label: "Occupancy match", value: "Low", level: 22, status: "After hours" },
      { label: "Event queue", value: "5 events", level: 56, status: "Review" },
      { label: "Privacy mode", value: "No cameras", level: 82, status: "Safer" }
    ]
  },
  air_quality: {
    id: "air_quality",
    label: "Air quality",
    simulationTitle: "Air-quality comfort simulation",
    simulationCopy:
      "Adjust CO2 rise, occupied hours, ventilation gap, and response readiness to estimate comfort interventions.",
    controls: [
      { key: "primary", label: "CO2 rise", unit: "ppm", min: 100, max: 1800, defaultValue: 750 },
      { key: "window", label: "Occupied window", unit: "hours", min: 1, max: 12, defaultValue: 5 },
      { key: "context", label: "Ventilation gap", unit: "%", min: 0, max: 100, defaultValue: 44 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 52 }
    ],
    metrics: [
      {
        label: "Stale-air index",
        unit: "pts",
        getValue: ({ primary, window, context }) => (primary / 100) * window * (1 + context / 100),
        description: "Prototype index for ventilation or comfort intervention."
      },
      {
        label: "Improved comfort",
        unit: "pts",
        getValue: ({ primary, window, context, response }) =>
          (primary / 100) * window * (1 + context / 100) * (response / 100),
        description: "Comfort pressure that alerts or recommendations could influence."
      },
      {
        label: "Ventilation prompts",
        unit: "",
        getValue: ({ window, context }) => Math.max(1, Math.round((window + context / 12) / 2)),
        description: "Likely prompts to ventilate, filter, or investigate."
      }
    ],
    dashboardRows: [
      { label: "CO2 rise", value: "750 ppm", level: 58, status: "Watch" },
      { label: "Humidity", value: "48%", level: 48, status: "Comfort" },
      { label: "Ventilation gap", value: "44%", level: 44, status: "Improve" },
      { label: "Sensor health", value: "Online", level: 86, status: "Healthy" }
    ]
  },
  industrial: {
    id: "industrial",
    label: "Industrial assets",
    simulationTitle: "Asset condition simulation",
    simulationCopy:
      "Adjust asset count, observation window, anomaly likelihood, and response readiness to estimate maintenance pressure.",
    controls: [
      { key: "primary", label: "Assets monitored", unit: "", min: 1, max: 30, defaultValue: 6 },
      { key: "window", label: "Observation window", unit: "hours", min: 1, max: 24, defaultValue: 12 },
      { key: "context", label: "Anomaly likelihood", unit: "%", min: 0, max: 100, defaultValue: 24 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 58 }
    ],
    metrics: [
      {
        label: "Asset alerts",
        unit: "",
        getValue: ({ primary, window, context }) => Math.max(1, Math.round(primary * window * context / 700)),
        description: "Machine or asset events likely to need review."
      },
      {
        label: "Preventive actions",
        unit: "",
        getValue: ({ primary, window, context, response }) =>
          Math.max(1, Math.round(primary * window * context * response / 70000)),
        description: "Actions that maintenance rules could surface early."
      },
      {
        label: "Coverage score",
        unit: "%",
        getValue: ({ primary, response }) => Math.min(98, 36 + primary * 2 + response / 2),
        description: "Prototype condition-monitoring coverage."
      }
    ],
    dashboardRows: [
      { label: "Asset coverage", value: "6 machines", level: 62, status: "Mapped" },
      { label: "Anomaly score", value: "24%", level: 24, status: "Learning" },
      { label: "Device health", value: "Online", level: 86, status: "Healthy" },
      { label: "Maintenance queue", value: "2 actions", level: 42, status: "Review" }
    ]
  },
  generic: {
    id: "generic",
    label: "IoT telemetry",
    simulationTitle: "Telemetry scenario simulation",
    simulationCopy:
      "Adjust sensor count, observation window, event likelihood, and response readiness to estimate operational value.",
    controls: [
      { key: "primary", label: "Sensors monitored", unit: "", min: 1, max: 24, defaultValue: 5 },
      { key: "window", label: "Observation window", unit: "hours", min: 1, max: 24, defaultValue: 8 },
      { key: "context", label: "Event likelihood", unit: "%", min: 0, max: 100, defaultValue: 30 },
      { key: "response", label: "Response readiness", unit: "%", min: 0, max: 100, defaultValue: 50 }
    ],
    metrics: [
      {
        label: "Events detected",
        unit: "",
        getValue: ({ primary, window, context }) => Math.max(1, Math.round(primary * window * context / 600)),
        description: "Operational events likely to need review."
      },
      {
        label: "Actions influenced",
        unit: "",
        getValue: ({ primary, window, context, response }) =>
          Math.max(1, Math.round(primary * window * context * response / 60000)),
        description: "Events that alerts or workflows could influence."
      },
      {
        label: "Confidence",
        unit: "%",
        getValue: ({ primary, response }) => Math.min(96, 45 + primary * 2 + response / 2),
        description: "Prototype confidence from coverage and response readiness."
      }
    ],
    dashboardRows: [
      { label: "Telemetry volume", value: "5 streams", level: 52, status: "Online" },
      { label: "Event likelihood", value: "30%", level: 30, status: "Learning" },
      { label: "Workflow readiness", value: "50%", level: 50, status: "Draft" },
      { label: "Device health", value: "Online", level: 86, status: "Healthy" }
    ]
  }
};

function countKeywordMatches(text: string, keyword: string) {
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`(^|[^a-z0-9])${escapedKeyword}([^a-z0-9]|$)`, "g");

  return Array.from(text.matchAll(matcher)).length;
}

function scoreUseCase(text: string, useCase: IoTUseCase) {
  const keywordScore = useCaseKeywords[useCase].reduce((score, keyword) => {
    const matches = countKeywordMatches(text, keyword);
    const weight = keyword.includes(" ") ? 3 : keyword.length > 5 ? 2 : 1;

    return score + matches * weight;
  }, 0);

  if (isGeyserEnergyControlText(text)) {
    if (useCase === "energy") {
      return keywordScore + 14;
    }

    if (useCase === "water") {
      return Math.max(0, keywordScore - 10);
    }
  }

  if (useCase === "air_quality" && /\boffice|classroom|clinic|salon|meeting room\b/.test(text)) {
    return keywordScore + (/air quality|co2|ventilation|humidity|indoor air|stale air|hvac/.test(text) ? 4 : 0);
  }

  if (useCase === "agriculture" && /greenhouse|crop|soil|farm|nursery/.test(text)) {
    return keywordScore + 3;
  }

  if (useCase === "water" && /tank|leak|pump|dam|overflow|flow/.test(text)) {
    return keywordScore + 3;
  }

  return keywordScore;
}

export function getSolutionText(solution?: SolutionResponse, recommended?: SolutionOption) {
  return [
    solution?.problemSummary,
    recommended?.title,
    recommended?.summary,
    recommended?.bestFor,
    ...(recommended?.coreComponents.map((component) => component.name) || []),
    ...(recommended?.coreComponents.map((component) => component.purpose) || []),
    ...(recommended?.dataFlow || [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function identifyUseCaseFromText(rawText: string): IoTUseCase {
  const text = rawText.toLowerCase();

  if (text.trim().length < 3) {
    return "generic";
  }

  const ranked = (Object.keys(useCaseKeywords) as IoTUseCase[])
    .filter((useCase) => useCase !== "generic")
    .map((useCase) => ({ useCase, score: scoreUseCase(text, useCase) }))
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.score ? ranked[0].useCase : "generic";
}

export function identifyUseCaseFromRequest(request: SolutionRequest): IoTUseCase {
  return identifyUseCaseFromText(
    [
      request.problem,
      request.environment,
      request.constraints,
      request.region
    ]
      .filter(Boolean)
      .join(" ")
  );
}

export function identifyUseCase(
  solution?: SolutionResponse,
  recommended?: SolutionOption
): IoTUseCase {
  return identifyUseCaseFromText(getSolutionText(solution, recommended));
}

export function getUseCaseProfile(
  solution?: SolutionResponse,
  recommended?: SolutionOption
) {
  return useCaseProfiles[identifyUseCase(solution, recommended)];
}

export function solutionMismatchesRequestedUseCase(
  request: SolutionRequest,
  solution: SolutionResponse
) {
  const requestedUseCase = identifyUseCaseFromRequest(request);

  if (requestedUseCase === "generic") {
    return false;
  }

  const recommended =
    solution.options.find((option) => option.id === solution.recommendedPathId) ||
    solution.options[0];
  const solutionText = getSolutionText(solution, recommended);
  const generatedUseCase = identifyUseCase(solution, recommended);

  if (generatedUseCase === requestedUseCase) {
    return false;
  }

  const requestedScore = scoreUseCase(solutionText, requestedUseCase);
  const energyScore = scoreUseCase(solutionText, "energy");

  return requestedUseCase !== "energy" && energyScore > requestedScore + 2;
}
