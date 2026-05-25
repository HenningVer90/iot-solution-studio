"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BuilderToolsPanel } from "@/components/BuilderToolsPanel";
import { ConsultantToolsPanel } from "@/components/ConsultantToolsPanel";
import { CostSavingsDashboard } from "@/components/CostSavingsDashboard";
import { DeviceConfigurator } from "@/components/DeviceConfigurator";
import { LearningPathPanel } from "@/components/LearningPathPanel";
import { ProposalExportPanel } from "@/components/ProposalExportPanel";
import { SimulationPanel } from "@/components/SimulationPanel";
import { SolutionCard } from "@/components/SolutionCard";
import { TelemetryDashboard } from "@/components/TelemetryDashboard";
import { ThreeDScenePanel } from "@/components/ThreeDScenePanel";
import { VisualizationPanel } from "@/components/VisualizationPanel";
import {
  isValidSavedProject,
  parseSavedProjects,
  savedProjectsStorageKey
} from "@/lib/projectSchema";
import {
  emptyContextInputs,
  type ContextInputs,
  type SavedProject
} from "@/types/project";
import { founderEmail, hasUnlimitedUsage, isFounderUser } from "@/lib/accountAccess";
import {
  budgets,
  environments,
  skillLevels,
  type SolutionRequest,
  type SolutionResponse
} from "@/types/solution";
import type { AuthFormMode, AuthUser } from "@/types/auth";

const defaultRequest: SolutionRequest = {
  problem:
    "I want to monitor air quality in an office and get suggestions when ventilation or humidity needs attention.",
  environment: "office",
  budget: "low",
  skillLevel: "beginner",
  region: "",
  constraints: "Use visible dashboard recommendations before automating HVAC."
};

const labels: Record<string, string> = {
  home: "Home",
  small_business: "Small business",
  farm: "Farm",
  workshop: "Workshop",
  office: "Office",
  other: "Other",
  low: "Low",
  medium: "Medium",
  high: "High",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced"
};

const proofPoints = [
  { value: "3", label: "Solution paths to compare" },
  { value: "1", label: "Recommended first build" },
  { value: "0", label: "Hardware needed to start planning" }
];

const audienceCards = [
  {
    title: "Small business operators",
    copy:
      "Turn comfort, water, access, asset, energy, or office monitoring needs into a practical first plan."
  },
  {
    title: "Makers and students",
    copy:
      "Move from a vague project idea to components, build steps, and learning outcomes you can explain."
  },
  {
    title: "Consultants",
    copy:
      "Create a structured first draft for client discovery, option comparison, and proposal conversations."
  }
];

const humanOutcomeCards = [
  {
    label: "Safer choices",
    title: "Protect people before automating things.",
    copy:
      "Every blueprint should name the human risk, manual override, and safe first step before it recommends control logic."
  },
  {
    label: "Everyday confidence",
    title: "Make invisible problems understandable.",
    copy:
      "A dashboard is only useful if a shop owner, parent, farmer, technician, or facilities team can see what needs attention."
  },
  {
    label: "Local reality",
    title: "Design for the place the user is actually in.",
    copy:
      "Budgets, supplier access, connectivity, skill level, safety rules, and regional language should shape the plan."
  },
  {
    label: "Human handoff",
    title: "Turn technical output into a conversation.",
    copy:
      "The paid value is a clear handoff that helps users explain the project to a client, installer, manager, or teammate."
  }
];

const featureCards = [
  {
    title: "Structured options",
    copy:
      "Compare beginner-friendly, balanced, and more advanced IoT approaches instead of one vague answer.",
    action: "Open guide library"
  },
  {
    title: "Component guidance",
    copy:
      "See the sensors, controllers, connectivity, dashboards, and safety notes your plan may need.",
    action: "Add buying context"
  },
  {
    title: "Visual system map",
    copy:
      "Review how devices, data flow, alerts, and dashboards connect before money is spent on parts.",
    action: "Preview 3D map"
  },
  {
    title: "Learning path",
    copy:
      "Each plan includes a mini-course angle so users understand what to learn before building.",
    action: "Ask for lessons"
  }
];

type PricingMarket = "south_africa" | "international";
type PricingPlanId = "free" | "builder" | "consultant";

type PricingPlan = {
  id: PricingPlanId;
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  action: string;
};

const pricingPlans: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "R0",
    cadence: "first value",
    description: "For users testing whether the IoT studio can solve their problem.",
    features: [
      "3 blueprint generations",
      "4 learning path previews",
      "Basic 3D map and simulation",
      "Cost-savings playground"
    ],
    action: "Start free"
  },
  {
    id: "builder",
    name: "Builder",
    price: "R99",
    cadence: "per month",
    description: "For makers, students, and operators who want to keep building.",
    features: [
      "More blueprint generations",
      "Full guided learning paths",
      "Saved project history",
      "PDF proposal exports"
    ],
    action: "Upgrade builder"
  },
  {
    id: "consultant",
    name: "Consultant",
    price: "R149",
    cadence: "per month",
    description: "For consultants and installers turning plans into client work.",
    features: [
      "Client-ready branded exports",
      "Supplier and buying-list handoff",
      "Multiple client projects",
      "Advanced dashboard and ROI views"
    ],
    action: "Upgrade consultant"
  }
];

const defaultBuilderPaymentUrl = "https://paystack.shop/pay/mjlgivb7ym";
const defaultConsultantPaymentUrl = "https://paystack.shop/pay/15itc9a4eg";

function getFounderPlanAction(planId: PricingPlanId) {
  if (planId === "free") {
    return "Founder access active";
  }

  if (planId === "builder") {
    return "Use builder tools";
  }

  return "Use consultant tools";
}

const pricingByMarket: Record<
  PricingMarket,
  {
    label: string;
    helper: string;
    free: string;
    builder: Record<SolutionRequest["skillLevel"], string>;
    consultant: string;
  }
> = {
  south_africa: {
    label: "South Africa",
    helper: "Rand pricing keeps the beginner tier approachable for local users.",
    free: "R0",
    builder: {
      beginner: "R99",
      intermediate: "R299",
      advanced: "R449"
    },
    consultant: "R149"
  },
  international: {
    label: "International",
    helper: "USD pricing is better for global launch pages and overseas buyers.",
    free: "US$0",
    builder: {
      beginner: "US$9",
      intermediate: "US$19",
      advanced: "US$29"
    },
    consultant: "US$59"
  }
};

function getBuilderPlanName(skillLevel: SolutionRequest["skillLevel"]) {
  if (skillLevel === "beginner") {
    return "Beginner Builder";
  }

  if (skillLevel === "advanced") {
    return "Pro Builder";
  }

  return "Builder";
}

function getPricingMarketFromRegion(region: string): PricingMarket {
  const normalizedRegion = region.trim().toLowerCase();

  if (!normalizedRegion) {
    return "south_africa";
  }

  const southAfricaTerms = [
    "south africa",
    "rsa",
    "za",
    "johannesburg",
    "cape town",
    "durban",
    "pretoria",
    "gauteng",
    "western cape",
    "kwazulu"
  ];

  return southAfricaTerms.some((term) => normalizedRegion.includes(term))
    ? "south_africa"
    : "international";
}

function getPlanPrice(
  planId: PricingPlanId,
  skillLevel: SolutionRequest["skillLevel"],
  market: PricingMarket
) {
  const marketPricing = pricingByMarket[market];

  if (planId === "builder") {
    return marketPricing.builder[skillLevel];
  }

  return marketPricing[planId];
}

function getBuilderPlanDescription(skillLevel: SolutionRequest["skillLevel"]) {
  if (skillLevel === "beginner") {
    return "For users who want step-by-step guidance before buying parts or touching hardware.";
  }

  if (skillLevel === "advanced") {
    return "For builders who want deeper simulations, exports, and project history.";
  }

  return "For makers, students, and operators who want to keep building.";
}

function getBuilderPlanFeatures(skillLevel: SolutionRequest["skillLevel"]) {
  if (skillLevel === "beginner") {
    return [
      "Beginner-safe guided builds",
      "Clear completion checkpoints",
      "Saved project history",
      "PDF proposal exports"
    ];
  }

  if (skillLevel === "advanced") {
    return [
      "More blueprint generations",
      "Advanced guided build paths",
      "Saved project history",
      "PDF proposal exports"
    ];
  }

  return [
    "More blueprint generations",
    "Full guided learning paths",
    "Saved project history",
    "PDF proposal exports"
  ];
}

function getBuilderUpgradeHint(
  skillLevel: SolutionRequest["skillLevel"],
  benefit: string
) {
  const planName = getBuilderPlanName(skillLevel);
  const skillPrefix =
    skillLevel === "beginner" ? "step-by-step beginner guidance, " : "";

  return `${planName} unlocks ${skillPrefix}${benefit}.`;
}

const freeBlueprintLimit = 3;
const freeLearningPreviewLimit = 4;
const freeSavedProjectLimit = 1;
const freeUsageStorageKey = "iot-solution-studio.free-usage.v1";

const processSteps = [
  "Describe the real-world IoT problem",
  "Add budget, skill, location, and constraints",
  "Compare practical IoT solution paths",
  "Review components, risks, and the system diagram"
];

const examplePrompts = [
  "I want to monitor air quality in an office and get suggestions when ventilation or humidity needs attention.",
  "I want an IoT system that detects water leaks and monitors tank levels before damage or shortages happen.",
  "I want to monitor a greenhouse and get suggestions when temperature, humidity, or soil moisture moves outside the ideal range.",
  "I want to monitor fridge and freezer temperatures and receive alerts before stock is damaged.",
  "My shop lights are often left on overnight, and I want alerts when usage stays high after closing."
];

type IoTGuide = {
  id: string;
  domain: string;
  title: string;
  copy: string;
  problem: string;
  environment: SolutionRequest["environment"];
  budget: SolutionRequest["budget"];
  skillLevel: SolutionRequest["skillLevel"];
  constraints: string;
  context: Partial<ContextInputs>;
};

type ContextInputKey = keyof ContextInputs;

type ContextFieldDefinition = {
  key: ContextInputKey;
  label: string;
  placeholder: string;
};

type KeywordSignal = {
  id: string;
  badge: string;
  title: string;
  terms: string[];
  recognition: string;
  suggestion: string;
  fields: ContextFieldDefinition[];
  context: ContextInputs;
};

type DetectedSignal = KeywordSignal & {
  matchedTerms: string[];
  score: number;
};

type FreeUsage = {
  blueprintsUsed: number;
  learningPreviewsUsed: number;
};

type UpgradePrompt = {
  title: string;
  copy: string;
  planHint: string;
  actionLabel?: string;
  actionUrl?: string;
  actionPlanId?: "builder" | "consultant";
};

type AuthFormState = {
  name: string;
  email: string;
  password: string;
};

type AdminManagedUser = AuthUser & {
  isFounder?: boolean;
};

type AdminInviteForm = {
  email: string;
  name: string;
  plan: PricingPlanId;
};

function parseFreeUsage(rawValue: string | null): FreeUsage {
  if (!rawValue) {
    return { blueprintsUsed: 0, learningPreviewsUsed: 0 };
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<FreeUsage>;

    return {
      blueprintsUsed:
        typeof parsed.blueprintsUsed === "number" ? parsed.blueprintsUsed : 0,
      learningPreviewsUsed:
        typeof parsed.learningPreviewsUsed === "number"
          ? parsed.learningPreviewsUsed
          : 0
    };
  } catch {
    return { blueprintsUsed: 0, learningPreviewsUsed: 0 };
  }
}

function getEmptyFreeUsage(): FreeUsage {
  return {
    blueprintsUsed: 0,
    learningPreviewsUsed: 0
  };
}

const iotGuides: IoTGuide[] = [
  {
    id: "energy-after-hours",
    domain: "Energy",
    title: "After-hours energy guardian",
    copy:
      "Monitor lights, fridges, aircon, or workshop circuits and alert when usage does not match occupancy.",
    problem:
      "I want to reduce wasted electricity after hours and get alerts when usage stays high while nobody should be present.",
    environment: "small_business",
    budget: "medium",
    skillLevel: "beginner",
    constraints: "Start with monitoring and alerts before automatic shutoff.",
    context: {
      siteSize: "Small shop or office with 2-5 important zones.",
      connectivity: "Wi-Fi is available near the monitored area.",
      automationGoal: "Detect waste, notify the owner, then add safe automation later.",
      criticalLoads: "Fridges, security systems, and essential devices must never be switched off automatically.",
      dataDestination: "Phone alerts plus a web dashboard.",
      installationLimit: "Avoid rewiring in the first version."
    }
  },
  {
    id: "water-leak",
    domain: "Water",
    title: "Leak and tank-level monitor",
    copy:
      "Track leaks, tanks, pumps, and abnormal water movement before damage or downtime gets expensive.",
    problem:
      "I want an IoT system that detects water leaks and monitors tank levels so I can act before damage or shortages happen.",
    environment: "home",
    budget: "medium",
    skillLevel: "beginner",
    constraints: "Use battery-friendly sensors and avoid plumbing changes where possible.",
    context: {
      siteSize: "Home, small farm, or building with tanks and high-risk leak points.",
      connectivity: "Wi-Fi near the building, with optional LoRa for outdoor tanks.",
      automationGoal: "Detect leaks, watch tank level trends, and send urgent alerts.",
      criticalLoads: "Do not shut off water automatically until valves are professionally selected.",
      dataDestination: "Dashboard, phone alerts, and weekly water trend summary.",
      installationLimit: "Prefer non-invasive sensors first."
    }
  },
  {
    id: "greenhouse",
    domain: "Agriculture",
    title: "Greenhouse climate coach",
    copy:
      "Balance temperature, humidity, soil moisture, and ventilation for better growing conditions.",
    problem:
      "I want to monitor a greenhouse and get suggestions when temperature, humidity, or soil moisture moves outside the ideal range.",
    environment: "farm",
    budget: "medium",
    skillLevel: "intermediate",
    constraints: "The first version should monitor and recommend actions before controlling pumps or fans.",
    context: {
      siteSize: "Small greenhouse with several growing beds.",
      connectivity: "Wi-Fi or LoRa depending on distance from the router.",
      automationGoal: "Recommend irrigation, ventilation, and shading actions.",
      criticalLoads: "Pumps and fans should have manual override.",
      dataDestination: "Mobile alerts and daily climate dashboard.",
      installationLimit: "Sensors must tolerate moisture and heat."
    }
  },
  {
    id: "cold-chain",
    domain: "Food and retail",
    title: "Cold-chain safety monitor",
    copy:
      "Watch fridges, freezers, and storage rooms so temperature problems are caught before stock is lost.",
    problem:
      "I want to monitor fridge and freezer temperatures and receive alerts before stock is damaged.",
    environment: "small_business",
    budget: "medium",
    skillLevel: "beginner",
    constraints: "Avoid interrupting power to refrigeration equipment.",
    context: {
      siteSize: "Small store, cafe, clinic, or storage room with 1-8 cold units.",
      connectivity: "Wi-Fi is available, but sensors may need strong range through fridge walls.",
      automationGoal: "Alert quickly and create a compliance-style temperature history.",
      criticalLoads: "Fridges and freezers must never be switched off automatically.",
      dataDestination: "Dashboard, SMS or push alerts, and exportable logs.",
      installationLimit: "Use certified probes or external sensors where food safety matters."
    }
  },
  {
    id: "security-access",
    domain: "Security",
    title: "Access and occupancy awareness",
    copy:
      "Combine door, motion, presence, and alerting data into a practical site-awareness plan.",
    problem:
      "I want to know when people enter restricted areas and receive alerts if movement happens at unusual times.",
    environment: "office",
    budget: "medium",
    skillLevel: "intermediate",
    constraints: "Respect privacy and avoid recording people unnecessarily.",
    context: {
      siteSize: "Office, storeroom, workshop, or restricted zone.",
      connectivity: "Wi-Fi with local backup where possible.",
      automationGoal: "Detect unusual access and notify responsible people.",
      criticalLoads: "Locks and alarms need manual override and safety review.",
      dataDestination: "Event timeline, alerts, and weekly access summary.",
      installationLimit: "Avoid cameras unless the user explicitly needs them."
    }
  },
  {
    id: "air-quality",
    domain: "Health and comfort",
    title: "Air quality and ventilation guide",
    copy:
      "Monitor CO2, particulates, humidity, and ventilation signals for healthier indoor spaces.",
    problem:
      "I want to monitor air quality in an office and get suggestions when ventilation or humidity needs attention.",
    environment: "office",
    budget: "low",
    skillLevel: "beginner",
    constraints: "Use visible dashboard recommendations before automating HVAC.",
    context: {
      siteSize: "Small office, classroom, salon, or waiting room.",
      connectivity: "Wi-Fi and mains power near sensor locations.",
      automationGoal: "Show air quality, recommend ventilation, and alert on uncomfortable conditions.",
      criticalLoads: "HVAC automation should remain advisory at first.",
      dataDestination: "Wall display, dashboard, and phone alerts.",
      installationLimit: "Keep installation renter-friendly and portable."
    }
  }
];

const defaultContextFields: ContextFieldDefinition[] = [
  {
    key: "siteSize",
    label: "Site size or zones",
    placeholder: "Example: 3 rooms, 2 circuits, 1 outdoor tank"
  },
  {
    key: "connectivity",
    label: "Connectivity",
    placeholder: "Example: Wi-Fi inside, weak signal outside"
  },
  {
    key: "automationGoal",
    label: "Automation goal",
    placeholder: "Example: alerts first, automation later"
  },
  {
    key: "criticalLoads",
    label: "Critical loads",
    placeholder: "Example: fridge must never turn off"
  },
  {
    key: "dataDestination",
    label: "Dashboard goal",
    placeholder: "Example: phone alerts and weekly report"
  },
  {
    key: "installationLimit",
    label: "Installation limit",
    placeholder: "Example: non-invasive, renter friendly"
  }
];

const keywordSignals: KeywordSignal[] = [
  {
    id: "energy",
    badge: "Energy operations",
    title: "After-hours energy or load monitoring recognized",
    terms: [
      "energy",
      "electricity",
      "electric",
      "power usage",
      "power bill",
      "lights",
      "lighting",
      "aircon",
      "geyser",
      "water heater",
      "hot water cylinder",
      "deep sea",
      "dse controller",
      "current",
      "amps",
      "running cost",
      "cost to run",
      "remote start",
      "remote stop",
      "stop and start",
      "start and stop",
      "contactor",
      "relay",
      "kwh",
      "kw",
      "load",
      "current clamp",
      "circuit",
      "after hours",
      "overnight"
    ],
    recognition:
      "This sounds like usage, load, schedule, appliance runtime, or safe remote-control planning. The extra fields should capture monitored circuits, operating hours, critical loads, and the safest alert-first workflow.",
    suggestion:
      "Add circuit, schedule, load, tariff, and safe-control details so the plan can estimate monitoring value.",
    fields: [
      {
        key: "siteSize",
        label: "Circuits or loads to watch",
        placeholder: "Example: geyser circuit, DB board, aircon, workshop plugs"
      },
      {
        key: "connectivity",
        label: "Gateway and meter access",
        placeholder: "Example: Wi-Fi near DB board, no meter cabinet access"
      },
      {
        key: "automationGoal",
        label: "Energy rule to prove",
        placeholder: "Example: calculate geyser running cost and allow remote off/on after review"
      },
      {
        key: "criticalLoads",
        label: "Loads that must stay on",
        placeholder: "Example: geyser must keep manual override; fridges and alarms stay on"
      },
      {
        key: "dataDestination",
        label: "Alert and savings view",
        placeholder: "Example: phone alerts, daily usage chart, monthly savings view"
      },
      {
        key: "installationLimit",
        label: "Electrical install limit",
        placeholder: "Example: non-invasive clamps first; electrician for contactor or DB work"
      }
    ],
    context: {
      siteSize: "List the circuits, zones, or appliances to monitor, such as a geyser/water-heater circuit.",
      connectivity: "Confirm whether Wi-Fi reaches the meter board or gateway location.",
      automationGoal:
        "Measure current and kWh, estimate Rand cost, then consider safe remote start/stop after a qualified electrical review.",
      criticalLoads:
        "Name any load that needs manual override or must never be switched automatically, including geyser safety limits.",
      dataDestination: "Energy dashboard, phone alerts, and a simple cost-savings view.",
      installationLimit:
        "Start with non-invasive current clamps or a certified meter; use a qualified electrician for contactors, isolators, or distribution-board work."
    }
  },
  {
    id: "water",
    badge: "Water operations",
    title: "Leak, flow, tank, pump, or overflow monitoring recognized",
    terms: [
      "water",
      "leak",
      "tank",
      "pump",
      "flow",
      "valve",
      "irrigation",
      "pipe",
      "dam",
      "basin",
      "spillway",
      "overflow",
      "level",
      "consumption"
    ],
    recognition:
      "This sounds like a water-risk problem. The intake should capture tanks, pumps, leak points, outdoor range, response rules, and whether automation is safe yet.",
    suggestion: "Add tank, pump, leak-point, level, and outdoor connectivity details.",
    fields: [
      {
        key: "siteSize",
        label: "Water assets and zones",
        placeholder: "Example: 2 tanks, pump shed, dam basin, 4 leak points"
      },
      {
        key: "connectivity",
        label: "Outdoor connectivity",
        placeholder: "Example: Wi-Fi at house, LoRa needed at tank or dam"
      },
      {
        key: "automationGoal",
        label: "Water event to detect",
        placeholder: "Example: abnormal pump runtime, leak, low tank, overflow"
      },
      {
        key: "criticalLoads",
        label: "Water controls to protect",
        placeholder: "Example: do not close main valve without manual override"
      },
      {
        key: "dataDestination",
        label: "Alert and water dashboard",
        placeholder: "Example: urgent phone alert, level trend, flow history"
      },
      {
        key: "installationLimit",
        label: "Plumbing or enclosure limit",
        placeholder: "Example: non-invasive sensors, weatherproof outdoor box"
      }
    ],
    context: {
      siteSize: "Map tanks, pumps, basins, pipes, valves, and high-risk leak or overflow points.",
      connectivity: "Check Wi-Fi range first; use LoRa or cellular for distant outdoor assets.",
      automationGoal: "Detect leaks, abnormal pump runtime, low tank level, or overflow conditions.",
      criticalLoads:
        "Keep pumps and valves manual-first until safe shutoff hardware and override rules are confirmed.",
      dataDestination: "Urgent phone alerts, level trends, flow history, and a response checklist.",
      installationLimit:
        "Prefer non-invasive sensors and weatherproof enclosures unless plumbing work is planned."
    }
  },
  {
    id: "agriculture",
    badge: "Agriculture and climate",
    title: "Greenhouse, soil, crop, or irrigation monitoring recognized",
    terms: [
      "greenhouse",
      "soil",
      "crop",
      "farm",
      "humidity",
      "moisture",
      "fertigation",
      "irrigation schedule",
      "ventilation",
      "shade",
      "growing",
      "nursery"
    ],
    recognition:
      "This sounds like growing-condition monitoring. The intake should capture beds or zones, sensor placement, target ranges, manual override, and whether the first pilot recommends actions or controls equipment.",
    suggestion: "Add crop zones, climate targets, sensor placement, and control limits.",
    fields: [
      {
        key: "siteSize",
        label: "Growing zones or beds",
        placeholder: "Example: 4 beds, 1 greenhouse, seedling area, outdoor tunnel"
      },
      {
        key: "connectivity",
        label: "Field or greenhouse connectivity",
        placeholder: "Example: Wi-Fi at shed, LoRa to greenhouse"
      },
      {
        key: "automationGoal",
        label: "Growing condition to improve",
        placeholder: "Example: soil moisture, humidity, ventilation, irrigation timing"
      },
      {
        key: "criticalLoads",
        label: "Farm controls needing override",
        placeholder: "Example: pumps, fans, vents, shade cloth, dosing equipment"
      },
      {
        key: "dataDestination",
        label: "Grower dashboard",
        placeholder: "Example: daily climate dashboard and care recommendations"
      },
      {
        key: "installationLimit",
        label: "Weather and sensor limit",
        placeholder: "Example: wet area, battery sensors, removable mounting"
      }
    ],
    context: {
      siteSize: "List growing beds, zones, tunnels, or greenhouse areas that need separate readings.",
      connectivity: "Check whether Wi-Fi reaches the growing area; use LoRa for longer farm distances.",
      automationGoal:
        "Recommend irrigation, ventilation, shading, or care actions before controlling equipment.",
      criticalLoads: "Pumps, fans, vents, and dosing equipment need manual override.",
      dataDestination: "Daily climate dashboard, mobile alerts, and care-action queue.",
      installationLimit:
        "Use moisture-resistant sensors, outdoor enclosures, and mounting that can be moved as the crop changes."
    }
  },
  {
    id: "cold-chain",
    badge: "Cold-chain monitoring",
    title: "Fridge, freezer, stock, or temperature compliance recognized",
    terms: [
      "cold chain",
      "cold-chain",
      "freezer",
      "fridge",
      "refrigeration",
      "temperature",
      "stock loss",
      "food safety",
      "vaccine",
      "clinic fridge",
      "chiller"
    ],
    recognition:
      "This sounds like temperature-sensitive stock monitoring. The intake should capture units, probes, thresholds, door behavior, escalation times, and evidence logs.",
    suggestion: "Add cold units, probe placement, alert thresholds, and escalation details.",
    fields: [
      {
        key: "siteSize",
        label: "Cold units or stock zones",
        placeholder: "Example: 3 fridges, 1 freezer, receiving room"
      },
      {
        key: "connectivity",
        label: "Sensor range through cold units",
        placeholder: "Example: Wi-Fi nearby, probe cable into fridge"
      },
      {
        key: "automationGoal",
        label: "Temperature rule to prove",
        placeholder: "Example: alert above 5 C for 10 minutes"
      },
      {
        key: "criticalLoads",
        label: "Stock or compliance risk",
        placeholder: "Example: vaccines, dairy, meat, frozen stock"
      },
      {
        key: "dataDestination",
        label: "Compliance and alert log",
        placeholder: "Example: SMS alert, temperature history, exportable log"
      },
      {
        key: "installationLimit",
        label: "Food-safe install limit",
        placeholder: "Example: certified probes, no power interruption"
      }
    ],
    context: {
      siteSize: "List fridges, freezers, chillers, or storage zones that need monitoring.",
      connectivity: "Confirm gateway range through fridge walls or use wired probes.",
      automationGoal: "Alert on temperature drift, door-open patterns, and escalation delays.",
      criticalLoads: "Protect stock and compliance; never interrupt refrigeration power automatically.",
      dataDestination: "Temperature dashboard, urgent alerts, and exportable compliance-style logs.",
      installationLimit: "Use food-safe probes and avoid any installation that interrupts cooling."
    }
  },
  {
    id: "security",
    badge: "Access awareness",
    title: "Access, door, motion, or restricted-area monitoring recognized",
    terms: [
      "security",
      "door",
      "access",
      "movement",
      "restricted",
      "entry",
      "intruder",
      "gate",
      "motion",
      "occupancy",
      "after-hours access",
      "unauthorized"
    ],
    recognition:
      "This sounds like site-awareness or access monitoring. The intake should capture zones, privacy boundaries, escalation, and what should happen before cameras or lock automation are considered.",
    suggestion: "Add privacy, access-zone, escalation, and manual override rules.",
    fields: [
      {
        key: "siteSize",
        label: "Access zones or entry points",
        placeholder: "Example: back door, storeroom, gate, restricted cabinet"
      },
      {
        key: "connectivity",
        label: "Gateway and backup coverage",
        placeholder: "Example: Wi-Fi inside, battery sensor on gate"
      },
      {
        key: "automationGoal",
        label: "Access event to detect",
        placeholder: "Example: movement after hours or restricted-zone entry"
      },
      {
        key: "criticalLoads",
        label: "Safety and privacy limits",
        placeholder: "Example: no cameras, manual override for locks"
      },
      {
        key: "dataDestination",
        label: "Event timeline and escalation",
        placeholder: "Example: notify manager, keep 30-day event history"
      },
      {
        key: "installationLimit",
        label: "Mounting and privacy limit",
        placeholder: "Example: renter-friendly sensors, avoid filming staff"
      }
    ],
    context: {
      siteSize: "List doors, gates, rooms, cabinets, or restricted zones that need awareness.",
      connectivity: "Check Wi-Fi coverage and battery requirements for each entry point.",
      automationGoal: "Detect unusual access and escalate to responsible people.",
      criticalLoads: "Avoid cameras unless necessary; locks and alarms need manual override.",
      dataDestination: "Event timeline, phone alerts, and weekly access summary.",
      installationLimit: "Use privacy-aware, renter-friendly sensors before invasive monitoring."
    }
  },
  {
    id: "air-quality",
    badge: "Air quality",
    title: "CO2, ventilation, humidity, or indoor comfort monitoring recognized",
    terms: [
      "air quality",
      "co2",
      "carbon dioxide",
      "ventilation",
      "particulate",
      "pm2.5",
      "humidity",
      "indoor air",
      "comfort",
      "mold",
      "mould",
      "stale air"
    ],
    recognition:
      "This sounds like an indoor-environment problem. The intake should capture rooms, sensor placement, comfort thresholds, HVAC limits, and whether recommendations come before automation.",
    suggestion: "Add rooms, comfort thresholds, sensor placement, and HVAC limits.",
    fields: [
      {
        key: "siteSize",
        label: "Rooms or comfort zones",
        placeholder: "Example: classroom, salon, waiting room, meeting room"
      },
      {
        key: "connectivity",
        label: "Sensor power and placement",
        placeholder: "Example: mains power near wall, avoid direct airflow"
      },
      {
        key: "automationGoal",
        label: "Indoor condition to improve",
        placeholder: "Example: high CO2, humidity, particulates, stale air"
      },
      {
        key: "criticalLoads",
        label: "HVAC or health limits",
        placeholder: "Example: advisory only, do not control HVAC yet"
      },
      {
        key: "dataDestination",
        label: "Comfort dashboard",
        placeholder: "Example: wall display, phone prompts, weekly trend"
      },
      {
        key: "installationLimit",
        label: "Placement and calibration limit",
        placeholder: "Example: portable sensors, calibration reminders"
      }
    ],
    context: {
      siteSize: "List rooms, occupied zones, or comfort areas that need separate readings.",
      connectivity: "Use mains power where possible and place sensors away from direct vents or windows.",
      automationGoal: "Recommend ventilation, filtration, or humidity actions before HVAC automation.",
      criticalLoads: "Keep HVAC automation advisory until thresholds and safety limits are proven.",
      dataDestination: "Wall display, dashboard, phone prompts, and weekly indoor-air trends.",
      installationLimit: "Use portable sensors first and plan calibration or maintenance checks."
    }
  },
  {
    id: "industrial",
    badge: "Industrial assets",
    title: "Machine, asset, vibration, or maintenance monitoring recognized",
    terms: [
      "machine",
      "asset",
      "vibration",
      "maintenance",
      "downtime",
      "production",
      "workshop",
      "motor",
      "compressor",
      "bearing",
      "runtime",
      "equipment"
    ],
    recognition:
      "This sounds like condition monitoring. The intake should capture assets, runtime, vibration or temperature signals, downtime impact, and how maintenance should be alerted.",
    suggestion: "Add asset list, sensor signals, downtime impact, and maintenance workflow.",
    fields: [
      {
        key: "siteSize",
        label: "Assets or machines",
        placeholder: "Example: compressor, motor, CNC, pump, conveyor"
      },
      {
        key: "connectivity",
        label: "Factory connectivity",
        placeholder: "Example: Wi-Fi weak near machines, wired gateway preferred"
      },
      {
        key: "automationGoal",
        label: "Anomaly to detect",
        placeholder: "Example: vibration, heat, runtime, current, stoppage"
      },
      {
        key: "criticalLoads",
        label: "Downtime or safety risk",
        placeholder: "Example: do not stop production equipment automatically"
      },
      {
        key: "dataDestination",
        label: "Maintenance dashboard",
        placeholder: "Example: alert technician, maintenance queue, trend history"
      },
      {
        key: "installationLimit",
        label: "Industrial install limit",
        placeholder: "Example: magnetic sensors, safe cable routing, IP-rated enclosure"
      }
    ],
    context: {
      siteSize: "List machines, motors, pumps, compressors, or production assets to monitor.",
      connectivity: "Check signal strength around equipment; use wired or industrial gateways where needed.",
      automationGoal: "Detect vibration, heat, runtime, current, or stoppage anomalies early.",
      criticalLoads: "Do not stop production equipment automatically without safety review.",
      dataDestination: "Maintenance dashboard, technician alerts, and trend history.",
      installationLimit: "Use safe mounting, protected cable routing, and suitable enclosures."
    }
  },
  {
    id: "generic",
    badge: "General IoT telemetry",
    title: "General monitoring problem recognized",
    terms: ["monitor", "sensor", "iot", "dashboard", "alert", "telemetry", "automate"],
    recognition:
      "This sounds like a general IoT monitoring request. The intake should still capture zones, connectivity, the event to detect, dashboard needs, and safe install limits.",
    suggestion: "Add the monitored zones, signal, alert path, and installation constraints.",
    fields: defaultContextFields,
    context: {
      siteSize: "List the zones, devices, assets, or spaces the first pilot should monitor.",
      connectivity: "Describe available Wi-Fi, cellular, LoRa, Ethernet, or offline constraints.",
      automationGoal: "Start with monitoring and alerts, then add automation only after rules are proven.",
      criticalLoads: "List anything that must stay manual or must never be switched off automatically.",
      dataDestination: "Dashboard, alerts, and a short report that explains what changed.",
      installationLimit: "Begin with safe, reversible installation where possible."
    }
  }
];

function detectProblemSignals(problem: string): DetectedSignal[] {
  const lowerProblem = problem.toLowerCase();

  if (lowerProblem.trim().length < 3) {
    return [];
  }

  return keywordSignals
    .map((signal) => {
      const matchedTerms = signal.terms.filter((term) =>
        lowerProblem.includes(term.toLowerCase())
      );
      const score = matchedTerms.reduce(
        (total, term) =>
          total + 1 + (term.length > 8 ? 1 : 0) + (term.includes(" ") ? 1 : 0),
        0
      );

      return { ...signal, matchedTerms, score };
    })
    .filter((signal) => signal.score > 0)
    .sort((a, b) => b.score - a.score);
}

const blueprintIncludes = [
  "Option comparison",
  "Component shortlist",
  "System diagram",
  "Mini-course outline",
  "Risk checklist"
];

function getSourceLabel(source: SolutionResponse["source"]) {
  return source === "ai" ? "AI-generated draft" : "Demo engine draft";
}

function createSavedProjectId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}`;
}

function extractProjectsFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("projects" in payload)) {
    return [];
  }

  const projects = (payload as { projects: unknown }).projects;

  if (!Array.isArray(projects)) {
    return [];
  }

  return projects.filter(isValidSavedProject).slice(0, 20);
}

function extractProjectFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("project" in payload)) {
    return null;
  }

  const project = (payload as { project: unknown }).project;

  return isValidSavedProject(project) ? project : null;
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Partial<AuthUser>;

  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    typeof user.name === "string" &&
    typeof user.createdAt === "string" &&
    (user.plan === "free" || user.plan === "builder" || user.plan === "consultant")
  );
}

function isAdminManagedUser(value: unknown): value is AdminManagedUser {
  return isAuthUser(value);
}

function extractUserFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("user" in payload)) {
    return null;
  }

  const user = (payload as { user: unknown }).user;

  return isAuthUser(user) ? user : null;
}

function extractAdminUsersFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("users" in payload)) {
    return [];
  }

  const users = (payload as { users: unknown }).users;

  if (!Array.isArray(users)) {
    return [];
  }

  return users.filter(isAdminManagedUser);
}

function extractAdminUserFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("user" in payload)) {
    return null;
  }

  const user = (payload as { user: unknown }).user;

  return isAdminManagedUser(user) ? user : null;
}

function extractTemporaryPasswordFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("temporaryPassword" in payload)) {
    return "";
  }

  const temporaryPassword = (payload as { temporaryPassword: unknown })
    .temporaryPassword;

  return typeof temporaryPassword === "string" ? temporaryPassword : "";
}

function extractInviteTextFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("inviteText" in payload)) {
    return "";
  }

  const inviteText = (payload as { inviteText: unknown }).inviteText;

  return typeof inviteText === "string" ? inviteText : "";
}

async function readJsonPayload(response: Response) {
  const rawPayload = await response.text();

  if (!rawPayload) {
    return null;
  }

  try {
    return JSON.parse(rawPayload) as unknown;
  } catch {
    throw new Error(
      response.ok
        ? "The server returned an invalid response."
        : `The server returned a ${response.status} response instead of JSON.`
    );
  }
}

function getPayloadError(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "error" in payload) {
    const error = (payload as { error: unknown }).error;

    if (typeof error === "string" && error.trim()) {
      return error;
    }
  }

  return fallback;
}

function getCheckoutUrlFromPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("authorizationUrl" in payload)) {
    return "";
  }

  const authorizationUrl = (payload as { authorizationUrl: unknown }).authorizationUrl;

  return typeof authorizationUrl === "string" ? authorizationUrl : "";
}

function getSavedProjectsStorageKey(user: AuthUser | null) {
  return user
    ? `${savedProjectsStorageKey}.${user.id}`
    : savedProjectsStorageKey;
}

function getFreeUsageStorageKey(user: AuthUser | null) {
  return user ? `${freeUsageStorageKey}.${user.id}` : `${freeUsageStorageKey}.guest`;
}

function getFreeUsageInitializedKey(user: AuthUser | null) {
  return user ? `${freeUsageStorageKey}.initialized.${user.id}` : null;
}

export function SolutionWorkspace() {
  const problemRef = useRef<HTMLTextAreaElement>(null);
  const [form, setForm] = useState<SolutionRequest>(defaultRequest);
  const [contextInputs, setContextInputs] =
    useState<ContextInputs>(emptyContextInputs);
  const [solution, setSolution] = useState<SolutionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [activeGuide, setActiveGuide] = useState<IoTGuide | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [hasLoadedSavedProjects, setHasLoadedSavedProjects] = useState(false);
  const [freeUsage, setFreeUsage] = useState<FreeUsage>(getEmptyFreeUsage);
  const [hasLoadedFreeUsage, setHasLoadedFreeUsage] = useState(false);
  const [loadedFreeUsageKey, setLoadedFreeUsageKey] = useState<string | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState<UpgradePrompt | null>(null);
  const [manualPricingMarket, setManualPricingMarket] =
    useState<PricingMarket | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [hasLoadedAuth, setHasLoadedAuth] = useState(false);
  const [showAuthPanel, setShowAuthPanel] = useState(false);
  const [authMode, setAuthMode] = useState<AuthFormMode>("signup");
  const [authForm, setAuthForm] = useState<AuthFormState>({
    name: "",
    email: "",
    password: ""
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [adminUsers, setAdminUsers] = useState<AdminManagedUser[]>([]);
  const [adminStatus, setAdminStatus] = useState<string | null>(null);
  const [adminInviteForm, setAdminInviteForm] = useState<AdminInviteForm>({
    email: "",
    name: "",
    plan: "builder"
  });
  const [isAdminLoading, setIsAdminLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const payload = await readJsonPayload(response);
        const user = extractUserFromPayload(payload);

        if (!cancelled) {
          setAuthUser(user);
        }
      } catch {
        if (!cancelled) {
          setAuthUser(null);
        }
      } finally {
        if (!cancelled) {
          setHasLoadedAuth(true);
        }
      }
    }

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedAuth) {
      return;
    }

    let cancelled = false;

    async function loadSavedProjects() {
      setHasLoadedSavedProjects(false);
      const browserProjects = parseSavedProjects(
        localStorage.getItem(getSavedProjectsStorageKey(authUser))
      );

      if (!authUser) {
        setSavedProjects(browserProjects);
        setHasLoadedSavedProjects(true);

        if (browserProjects.length > 0) {
          setSaveStatus(
            "Loaded browser-saved projects. Create an account to sync future projects."
          );
        }

        return;
      }

      try {
        const response = await fetch("/api/projects", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Project API unavailable.");
        }

        const payload = await readJsonPayload(response);
        const backendProjects = extractProjectsFromPayload(payload);

        if (cancelled) {
          return;
        }

        setSavedProjects(
          backendProjects.length > 0 ? backendProjects : browserProjects
        );

        if (backendProjects.length === 0 && browserProjects.length > 0) {
          setSaveStatus(
            "Loaded browser-saved projects. Save a project while signed in to sync it to your account."
          );
        }
      } catch {
        if (cancelled) {
          return;
        }

        setSavedProjects(browserProjects);

        if (browserProjects.length > 0) {
          setSaveStatus(
            "Using browser-saved projects because your account project store is unavailable."
          );
        } else {
          setSaveStatus("Saved projects could not be loaded from your account.");
        }
      } finally {
        if (!cancelled) {
          setHasLoadedSavedProjects(true);
        }
      }
    }

    void loadSavedProjects();

    return () => {
      cancelled = true;
    };
  }, [authUser, hasLoadedAuth]);

  useEffect(() => {
    if (!hasLoadedSavedProjects) {
      return;
    }

    try {
      localStorage.setItem(
        getSavedProjectsStorageKey(authUser),
        JSON.stringify(savedProjects)
      );
    } catch {
      window.setTimeout(() => {
        setSaveStatus("This browser is blocking project storage.");
      }, 0);
    }
  }, [authUser, hasLoadedSavedProjects, savedProjects]);

  useEffect(() => {
    if (!hasLoadedAuth) {
      return;
    }

    const storageKey = getFreeUsageStorageKey(authUser);

    const timer = window.setTimeout(() => {
      const initializedKey = getFreeUsageInitializedKey(authUser);
      let nextFreeUsage = parseFreeUsage(localStorage.getItem(storageKey));

      if (initializedKey && localStorage.getItem(initializedKey) !== "true") {
        nextFreeUsage = getEmptyFreeUsage();
        localStorage.setItem(storageKey, JSON.stringify(nextFreeUsage));
        localStorage.setItem(initializedKey, "true");
      }

      setFreeUsage(nextFreeUsage);
      setLoadedFreeUsageKey(storageKey);
      setHasLoadedFreeUsage(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [authUser, hasLoadedAuth]);

  useEffect(() => {
    const storageKey = getFreeUsageStorageKey(authUser);

    if (!hasLoadedFreeUsage || loadedFreeUsageKey !== storageKey) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(freeUsage));
  }, [authUser, freeUsage, hasLoadedFreeUsage, loadedFreeUsageKey]);

  const detectedSignals = detectProblemSignals(form.problem);
  const primaryDetectedSignal = detectedSignals[0] || null;
  const activeContextFields =
    primaryDetectedSignal?.fields || defaultContextFields;
  const currentFreeUsageKey = getFreeUsageStorageKey(authUser);
  const isFreeUsageReady =
    hasLoadedFreeUsage && loadedFreeUsageKey === currentFreeUsageKey;
  const activeFreeUsage = isFreeUsageReady
    ? freeUsage
    : {
        blueprintsUsed: 0,
        learningPreviewsUsed: 0
      };
  const isFounderAccount = isFounderUser(authUser);
  const hasUnlimitedFreeUsage = hasUnlimitedUsage(authUser);
  const hasBuilderAccess =
    hasUnlimitedFreeUsage ||
    authUser?.plan === "builder" ||
    authUser?.plan === "consultant";
  const hasConsultantAccess =
    hasUnlimitedFreeUsage || authUser?.plan === "consultant";
  const freeBlueprintsRemaining = Math.max(
    0,
    hasBuilderAccess
      ? freeBlueprintLimit
      : freeBlueprintLimit - activeFreeUsage.blueprintsUsed
  );
  const freeLearningPreviewsRemaining = Math.max(
    0,
    hasBuilderAccess
      ? freeLearningPreviewLimit
      : freeLearningPreviewLimit - activeFreeUsage.learningPreviewsUsed
  );
  const freeSavedProjectsRemaining = Math.max(
    0,
    hasBuilderAccess
      ? 20 - savedProjects.length
      : freeSavedProjectLimit - (authUser ? savedProjects.length : 0)
  );
  const freeBlueprintCounterLabel = hasBuilderAccess
    ? hasUnlimitedFreeUsage
      ? "Unlimited"
      : "Builder"
    : `${freeBlueprintsRemaining} left`;
  const freeLearningCounterLabel = hasBuilderAccess
    ? hasUnlimitedFreeUsage
      ? "Unlimited"
      : "Builder"
    : `${freeLearningPreviewsRemaining} left`;
  const inferredPricingMarket = getPricingMarketFromRegion(form.region || "");
  const pricingMarket = manualPricingMarket || inferredPricingMarket;
  const pricingMarketDetails = pricingByMarket[pricingMarket];
  const builderPlanName = getBuilderPlanName(form.skillLevel);
  const builderPrice = getPlanPrice("builder", form.skillLevel, pricingMarket);
  const builderPaymentUrl =
    process.env.NEXT_PUBLIC_PAYSTACK_BUILDER_URL?.trim() ||
    defaultBuilderPaymentUrl;
  const consultantPaymentUrl =
    process.env.NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL?.trim() ||
    defaultConsultantPaymentUrl;
  const visibleUpgradePrompt =
    hasUnlimitedFreeUsage ||
    (upgradePrompt?.title === "You have used your 3 free blueprints." &&
      freeBlueprintsRemaining > 0)
      ? null
      : upgradePrompt;

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      if (!isFounderAccount) {
        setAdminUsers([]);

        return;
      }

      setIsAdminLoading(true);

      try {
        const response = await fetch("/api/admin/users", { cache: "no-store" });
        const payload = await readJsonPayload(response);

        if (!response.ok) {
          throw new Error(
            getPayloadError(payload, "Admin users could not be loaded.")
          );
        }

        setAdminUsers(extractAdminUsersFromPayload(payload));
      } catch (adminError) {
        setAdminStatus(
          adminError instanceof Error
            ? adminError.message
            : "Admin users could not be loaded."
        );
      } finally {
        setIsAdminLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isFounderAccount]);

  function buildEnrichedConstraints() {
    const extraContext = [
      contextInputs.siteSize ? `Site size or zones: ${contextInputs.siteSize}` : "",
      contextInputs.connectivity ? `Connectivity: ${contextInputs.connectivity}` : "",
      contextInputs.automationGoal
        ? `Automation goal: ${contextInputs.automationGoal}`
        : "",
      contextInputs.criticalLoads ? `Critical loads: ${contextInputs.criticalLoads}` : "",
      contextInputs.dataDestination
        ? `Dashboard and data destination: ${contextInputs.dataDestination}`
        : "",
      contextInputs.installationLimit
        ? `Installation limits: ${contextInputs.installationLimit}`
        : ""
    ].filter(Boolean);

    return [form.constraints || "", ...extraContext].filter(Boolean).join("\n");
  }

  function showUpgradePrompt(prompt: UpgradePrompt) {
    if (hasUnlimitedFreeUsage) {
      setUpgradePrompt(null);
      setSaveStatus(`Founder access active. ${prompt.title} ${prompt.copy}`);

      return;
    }

    setUpgradePrompt(prompt);
    document
      .getElementById("pricing")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSaveStatus(prompt.copy);
  }

  function openCheckoutUrl(url: string, status: string) {
    setSaveStatus(status);
    const checkoutWindow = window.open(url, "_blank", "noopener,noreferrer");

    if (!checkoutWindow) {
      window.location.assign(url);
    }
  }

  function sendWindowToCheckout(
    checkoutWindow: Window | null,
    url: string,
    status: string
  ) {
    setSaveStatus(status);

    if (checkoutWindow && !checkoutWindow.closed) {
      checkoutWindow.location.href = url;

      return;
    }

    openCheckoutUrl(url, status);
  }

  async function openPlanCheckout(
    planId: "builder" | "consultant",
    fallbackUrl: string,
    source: string
  ) {
    const checkoutWindow = window.open("", "_blank");

    if (checkoutWindow) {
      checkoutWindow.opener = null;
      checkoutWindow.document.title = "Opening Paystack";
      checkoutWindow.document.body.innerHTML =
        "<main style=\"font-family: system-ui, sans-serif; padding: 32px;\"><h1>Opening Paystack...</h1><p>Please keep this tab open while checkout is prepared.</p></main>";
    }

    setSaveStatus(`${source} is being prepared in Paystack.`);

    try {
      const response = await fetch("/api/paystack/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          planId,
          skillLevel: form.skillLevel,
          pricingMarket
        })
      });
      const payload = await readJsonPayload(response);
      const checkoutUrl = getCheckoutUrlFromPayload(payload);

      if (response.ok && checkoutUrl) {
        sendWindowToCheckout(
          checkoutWindow,
          checkoutUrl,
          `${source} opened in Paystack. Once payment is confirmed, access can be activated for your account.`
        );

        return;
      }

      if (fallbackUrl) {
        sendWindowToCheckout(
          checkoutWindow,
          fallbackUrl,
          `${source} opened using the hosted Paystack payment page.`
        );

        return;
      }

      checkoutWindow?.close();

      if (response.status === 401) {
        setShowAuthPanel(true);
      }

      showUpgradePrompt({
        title:
          planId === "consultant"
            ? "Consultant Paystack checkout needs one final setup step."
            : `${builderPlanName} Paystack checkout needs one final setup step.`,
        copy: getPayloadError(payload, "Paystack checkout is not enabled yet."),
        planHint:
          planId === "consultant"
            ? "Add PAYSTACK_SECRET_KEY or NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL in Vercel so users can pay for Consultant."
            : "Add PAYSTACK_SECRET_KEY or keep the hosted Builder payment URL configured so users can pay."
      });
    } catch (checkoutError) {
      if (fallbackUrl) {
        sendWindowToCheckout(
          checkoutWindow,
          fallbackUrl,
          `${source} opened using the hosted Paystack payment page.`
        );

        return;
      }

      checkoutWindow?.close();
      showUpgradePrompt({
        title:
          planId === "consultant"
            ? "Consultant checkout could not open."
            : `${builderPlanName} checkout could not open.`,
        copy:
          checkoutError instanceof Error
            ? checkoutError.message
            : "Paystack checkout is temporarily unavailable.",
        planHint: "Try again after the payment environment variables are configured."
      });
    }
  }

  function openBuilderCheckout(source = "Builder checkout") {
    if (hasBuilderAccess) {
      openBuilderTools(
        `${builderPlanName} access is active. Use the paid workspace tools here.`
      );

      return;
    }

    void openPlanCheckout("builder", builderPaymentUrl, source);
  }

  function openConsultantTools(message?: string) {
    if (!solution) {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus(
        message ||
          "Generate a blueprint first, then Consultant can package it for client handoff."
      );

      return;
    }

    document
      .getElementById("consultant-tools")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSaveStatus(message || "Consultant workspace opened for this blueprint.");
  }

  function requestConsultantAccess(
    title = "Consultant unlocks professional client handoff."
  ) {
    showUpgradePrompt({
      title,
      copy:
        `Create branded proposals, supplier handoff packs, multi-client project files, and advanced ROI views for ${getPlanPrice("consultant", form.skillLevel, pricingMarket)}/month.`,
      planHint:
        "Consultant unlocks branded reports, supplier packaging, client workspaces, and ROI/dashboard views.",
      actionLabel: "Pay with Paystack",
      actionUrl: consultantPaymentUrl || undefined,
      actionPlanId: "consultant"
    });
  }

  function openConsultantCheckout(source = "Consultant checkout") {
    if (hasConsultantAccess) {
      openConsultantTools(
        "Consultant access is active. Use the branded handoff workspace here."
      );

      return;
    }

    void openPlanCheckout("consultant", consultantPaymentUrl, source);
  }

  function showBuilderUpgradePrompt(title: string, copy: string, benefit: string) {
    showUpgradePrompt({
      title,
      copy: `${copy} When you are ready, ${builderPlanName} is ${builderPrice}/month.`,
      planHint: getBuilderUpgradeHint(form.skillLevel, benefit),
      actionLabel: "Pay with Paystack",
      actionUrl: builderPaymentUrl,
      actionPlanId: "builder"
    });
  }

  function requestBuilderAccess(title = `${builderPlanName} unlocks this workspace.`) {
    showBuilderUpgradePrompt(
      title,
      "The paid workspace includes guided build checkpoints, saved project history, dashboard setup, and PDF proposal exports.",
      "beginner-safe guided builds, checkpoints, saved history, and PDF exports"
    );
  }

  function openBuilderTools(message?: string) {
    if (!solution) {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus(
        message || "Generate a blueprint first, then Builder tools can turn it into a guided workspace."
      );

      return;
    }

    document
      .getElementById("builder-tools")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSaveStatus(message || `${builderPlanName} tools opened for this blueprint.`);
  }

  function openLearningPath(usePreviewCredit: boolean) {
    if (!solution) {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus("Generate a blueprint first, then users can open the guided learning path.");
      return;
    }

    if (
      usePreviewCredit &&
      !hasBuilderAccess &&
      activeFreeUsage.learningPreviewsUsed >= freeLearningPreviewLimit
    ) {
      showBuilderUpgradePrompt(
        "You have used your 4 learning previews.",
        "Continue with full guided modules, notes, and progress tracking when you are ready to build.",
        "full modules, notes, progress sync, and saved learning history"
      );
      return;
    }

    if (usePreviewCredit && !hasBuilderAccess) {
      const nextCount = activeFreeUsage.learningPreviewsUsed + 1;
      const remaining = Math.max(0, freeLearningPreviewLimit - nextCount);

      setFreeUsage((current) => ({
        ...current,
        learningPreviewsUsed: current.learningPreviewsUsed + 1
      }));
      setSaveStatus(
        remaining > 0
          ? `${remaining} free learning preview${remaining === 1 ? "" : "s"} left.`
          : "You have used your learning previews. Upgrade when you want the full guided build mode."
      );
    } else {
      setSaveStatus(
        hasBuilderAccess
          ? `${builderPlanName} guided build opened. Progress and notes are available.`
          : "Learning path opened."
      );
    }

    document
      .getElementById("learning-path")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function exportProposalAsPdf() {
    if (!solution) {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus("Generate a blueprint before exporting a proposal.");
      return;
    }

    if (!hasBuilderAccess) {
      requestBuilderAccess("Proposal exports are available in Builder.");
      return;
    }

    setSaveStatus(
      "Opening the browser print dialog. Choose Save as PDF to export the full client report."
    );

    document.body.classList.add("isPrintingProposal");

    const cleanupPrintMode = () => {
      document.body.classList.remove("isPrintingProposal");
      window.removeEventListener("afterprint", cleanupPrintMode);
    };

    window.addEventListener("afterprint", cleanupPrintMode);
    window.setTimeout(() => window.print(), 120);
    window.setTimeout(cleanupPrintMode, 3000);
  }

  function openAuthPanel(mode: AuthFormMode, message?: string) {
    setAuthMode(mode);
    setShowAuthPanel(true);
    setAuthError(null);

    if (message) {
      setSaveStatus(message);
    }

    window.setTimeout(() => {
      document
        .getElementById("account")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function updateAuthForm(field: keyof AuthFormState, value: string) {
    setAuthForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAuthSubmitting(true);
    setAuthError(null);

    try {
      const endpoint =
        authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(authForm)
      });
      const payload = await readJsonPayload(response);

      if (!response.ok) {
        throw new Error(getPayloadError(payload, "Authentication failed."));
      }

      const user = extractUserFromPayload(payload);

      if (!user) {
        throw new Error("Authentication response did not include a user.");
      }

      if (authMode === "signup") {
        const userFreeUsageKey = getFreeUsageStorageKey(user);
        const initializedKey = getFreeUsageInitializedKey(user);
        const emptyFreeUsage = getEmptyFreeUsage();

        localStorage.setItem(userFreeUsageKey, JSON.stringify(emptyFreeUsage));

        if (initializedKey) {
          localStorage.setItem(initializedKey, "true");
        }

        setFreeUsage(emptyFreeUsage);
      }

      setHasLoadedFreeUsage(false);
      setLoadedFreeUsageKey(null);
      setAuthUser(user);
      setUpgradePrompt(null);
      setShowAuthPanel(false);
      setAuthForm({
        name: "",
        email: "",
        password: ""
      });
      setSaveStatus(
        authMode === "signup"
          ? `Welcome, ${user.name}. Your account starts with 3 free blueprints and 4 learning previews.`
          : `Welcome back, ${user.name}. Your saved IoT workspace is ready.`
      );
    } catch (authSubmitError) {
      setAuthError(
        authSubmitError instanceof Error
          ? authSubmitError.message
          : "Authentication failed."
      );
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    setIsAuthSubmitting(true);
    setAuthError(null);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setHasLoadedFreeUsage(false);
      setLoadedFreeUsageKey(null);
      setAuthUser(null);
      setUpgradePrompt(null);
      setShowAuthPanel(false);
      setIsAuthSubmitting(false);
      setSaveStatus("Signed out. Local browser drafts are still available here.");
    }
  }

  function handlePricingAction(planId: string) {
    if (planId === "free") {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus(
        hasUnlimitedFreeUsage
          ? "Founder workspace is unlimited on the free tier while you build and test."
          : `${freeBlueprintsRemaining} free blueprint${freeBlueprintsRemaining === 1 ? "" : "s"} and ${freeLearningPreviewsRemaining} free learning preview${freeLearningPreviewsRemaining === 1 ? "" : "s"} remaining.`
      );
      return;
    }

    if (planId === "builder" && hasBuilderAccess) {
      openBuilderTools(
        `${builderPlanName} access is active. Use the guided checkpoints, saved history, dashboard setup, and PDF export tools.`
      );
      return;
    }

    if (planId === "builder") {
      openBuilderCheckout(`${builderPlanName} payment`);
      return;
    }

    if (planId === "consultant" && hasConsultantAccess) {
      openConsultantTools("Consultant access is active for branded handoff work.");
      return;
    }

    if (planId === "consultant") {
      openConsultantCheckout("Consultant payment");
      return;
    }

    showUpgradePrompt({
      title:
        planId === "builder"
          ? `Unlock ${builderPlanName}.`
          : "Unlock the Consultant workspace.",
      copy:
        planId === "builder"
          ? `Keep building with saved projects, full learning paths, dashboard setup, and exports for ${builderPrice}/month.`
          : `Create polished client handoffs, branded proposals, and supplier-ready notes for ${getPlanPrice("consultant", form.skillLevel, pricingMarket)}/month.`,
      planHint:
        planId === "builder"
          ? getBuilderUpgradeHint(
              form.skillLevel,
              "guided learning, saved history, and exports"
            )
          : "Consultant unlocks branded proposals, supplier handoff, and client workspaces."
    });
  }

  async function copyAdminInviteText(inviteText: string) {
    if (!inviteText) {
      return false;
    }

    try {
      await navigator.clipboard.writeText(inviteText);

      return true;
    } catch {
      return false;
    }
  }

  async function loadAdminUsers(showMessage = false) {
    if (!isFounderAccount) {
      return;
    }

    setIsAdminLoading(true);

    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const payload = await readJsonPayload(response);

      if (!response.ok) {
        throw new Error(getPayloadError(payload, "Admin users could not be loaded."));
      }

      setAdminUsers(extractAdminUsersFromPayload(payload));

      if (showMessage) {
        setAdminStatus("User list refreshed.");
      }
    } catch (adminError) {
      setAdminStatus(
        adminError instanceof Error
          ? adminError.message
          : "Admin users could not be loaded."
      );
    } finally {
      setIsAdminLoading(false);
    }
  }

  async function runAdminUserAction(body: Record<string, string>) {
    setIsAdminLoading(true);
    setAdminStatus(null);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      const payload = await readJsonPayload(response);

      if (!response.ok) {
        throw new Error(getPayloadError(payload, "Admin action failed."));
      }

      const updatedUser = extractAdminUserFromPayload(payload);
      const temporaryPassword = extractTemporaryPasswordFromPayload(payload);
      const inviteText = extractInviteTextFromPayload(payload);
      const copiedInvite = await copyAdminInviteText(inviteText);

      if (updatedUser) {
        setAdminUsers((current) => {
          const withoutUpdated = current.filter((user) => user.id !== updatedUser.id);

          return [updatedUser, ...withoutUpdated].sort((first, second) =>
            second.createdAt.localeCompare(first.createdAt)
          );
        });
      }

      setAdminStatus(
        temporaryPassword
          ? `${updatedUser?.email || "User"} temporary password: ${temporaryPassword}${
              copiedInvite ? " (invite copied to clipboard)" : ""
            }`
          : payload && typeof payload === "object" && "message" in payload
            ? String((payload as { message: unknown }).message)
            : "Admin action completed."
      );
    } catch (adminError) {
      setAdminStatus(
        adminError instanceof Error ? adminError.message : "Admin action failed."
      );
    } finally {
      setIsAdminLoading(false);
    }
  }

  async function inviteAdminUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runAdminUserAction({
      action: "invite",
      email: adminInviteForm.email,
      name: adminInviteForm.name,
      plan: adminInviteForm.plan
    });
    setAdminInviteForm({
      email: "",
      name: "",
      plan: "builder"
    });
  }

  async function assignAdminPlan(userId: string, plan: PricingPlanId) {
    await runAdminUserAction({
      action: "assign-plan",
      plan,
      userId
    });
  }

  async function resetAdminPassword(userId: string) {
    await runAdminUserAction({
      action: "reset-password",
      userId
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = form.problem.trim();

    if (problem.length < 10) {
      setError("Please describe the IoT problem in at least 10 characters.");
      problemRef.current?.focus();
      return;
    }

    if (!hasBuilderAccess && activeFreeUsage.blueprintsUsed >= freeBlueprintLimit) {
      showBuilderUpgradePrompt(
        "You have used your 3 free blueprints.",
        "Your next blueprint can continue from here with saved history, proposal exports, and dashboard setup.",
        "more blueprints, saved history, and exports"
      );
      return;
    }

    setIsLoading(true);
    setError(null);
    setSaveStatus(null);
    setUpgradePrompt(null);

    try {
      const response = await fetch("/api/solutions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          constraints: buildEnrichedConstraints()
        })
      });

      const payload = await readJsonPayload(response);

      if (!response.ok) {
        throw new Error(getPayloadError(payload, "Something went wrong."));
      }

      setSolution(payload as SolutionResponse);
      setActiveGuide(null);
      const nextBlueprintCount = activeFreeUsage.blueprintsUsed + 1;
      const remaining = Math.max(0, freeBlueprintLimit - nextBlueprintCount);
      if (!hasBuilderAccess) {
        setFreeUsage((current) => ({
          ...current,
          blueprintsUsed: current.blueprintsUsed + 1
        }));
      }
      setSaveStatus(
        hasUnlimitedFreeUsage
          ? "Blueprint generated. Founder unlimited usage is active for this account."
          : hasBuilderAccess
          ? `Blueprint generated. ${builderPlanName} access is active for this account.`
          : remaining > 0
          ? `${remaining} free blueprint generation${remaining === 1 ? "" : "s"} left.`
          : "You have used your free blueprint previews. Upgrade when you want more plans, saved history, and exports."
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not generate a solution."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const recommended = solution?.options.find(
    (option) => option.id === solution.recommendedPathId
  );

  const generatedTime = solution
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(new Date(solution.generatedAt))
    : null;

  function applyExampleProblem(problem: string) {
    setForm((current) => ({
      ...current,
      problem,
      constraints: problem.includes("rewiring")
        ? "Beginner-friendly and avoid rewiring."
        : current.constraints
    }));
    setSolution(null);
    setActiveGuide(null);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  }

  function updateContextInput(key: keyof ContextInputs, value: string) {
    setContextInputs((current) => ({
      ...current,
      [key]: value
    }));
  }

  function applyGuide(guide: IoTGuide) {
    setForm({
      problem: guide.problem,
      environment: guide.environment,
      budget: guide.budget,
      skillLevel: guide.skillLevel,
      region: form.region,
      constraints: guide.constraints
    });
    setContextInputs((current) => ({
      ...current,
      ...guide.context
    }));
    setSolution(null);
    setActiveGuide(guide);
    setSaveStatus(`${guide.title} guide applied. Review the inputs, then generate.`);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  }

  function applySignal(signal: KeywordSignal) {
    setContextInputs((current) => ({
      ...current,
      ...signal.context
    }));
    setSaveStatus(
      `${signal.badge} fields applied. Review the suggested details, then generate the blueprint.`
    );
  }

  function handleFeatureAction(action: string) {
    if (action === "Open guide library") {
      document
        .getElementById("solution-guides")
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (action === "Add buying context") {
      setContextInputs((current) => ({
        ...current,
        dataDestination:
          current.dataDestination || "Dashboard, alerts, and searchable buying list.",
        installationLimit:
          current.installationLimit || "Begin with non-invasive hardware where possible."
      }));
      setSaveStatus("Buying and dashboard context added to the studio inputs.");
    }

    if (action === "Ask for lessons") {
      setForm((current) => ({
        ...current,
        constraints:
          `${current.constraints || ""}\nInclude a beginner-friendly learning path and mini-course outline.`.trim()
      }));
      setSaveStatus("Learning-path instruction added to the constraints.");
    }

    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleValueLadderAction(action: string) {
    if (action === "free-blueprint") {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus(
        hasUnlimitedFreeUsage
          ? "Founder unlimited usage is active. Generate as many blueprint drafts as you need while building the product."
          : hasBuilderAccess
          ? `${builderPlanName} access is active. Blueprint generation is no longer limited by the free preview counter.`
          : freeBlueprintsRemaining > 0
          ? `${freeBlueprintsRemaining} free blueprint generation${freeBlueprintsRemaining === 1 ? "" : "s"} available. Start with a practical plan, then save or export when it feels useful.`
          : "Your free blueprints are used. Upgrade when you are ready to keep building with saved plans and exports."
      );
      return;
    }

    if (action === "learning-preview") {
      openLearningPath(true);
      return;
    }

    if (action === "paid-exports") {
      if (!solution) {
        document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
        setSaveStatus(
          hasBuilderAccess
            ? "Generate a blueprint first, then Builder can export the proposal PDF."
            : `Generate a blueprint first, then ${builderPlanName} can unlock PDF export.`
        );
        return;
      }

      if (hasBuilderAccess) {
        exportProposalAsPdf();
      } else {
        document
          .getElementById("proposal-export")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        setSaveStatus(
          `Proposal preview opened. The preview is free; PDF export is the ${builderPlanName} upgrade.`
        );
      }
      return;
    }

    if (action === "dashboard-workspace") {
      if (!solution) {
        document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
        setSaveStatus(
          "Generate a blueprint first, then the dashboard preview can become a paid workspace."
        );
        return;
      }

      if (hasBuilderAccess) {
        openBuilderTools(
          `${builderPlanName} dashboard setup is active. Use Builder tools to track thresholds, notes, and project history.`
        );
        return;
      }

      showBuilderUpgradePrompt(
        "Working dashboard is a paid workspace.",
        "The preview shows what your future control room could feel like. Unlock a saved dashboard when you want thresholds, alerts, setup notes, and telemetry history.",
        "saved dashboard workspace, thresholds, alerts, and telemetry setup"
      );
      return;
    }

    if (action === "supplier-handoff" && hasConsultantAccess) {
      openConsultantTools(
        "Consultant handoff access is active for supplier and installer packaging."
      );
      return;
    }

    document
      .getElementById("pricing")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    showUpgradePrompt(
      action === "paid-exports"
        ? {
            title: "Proposal exports are available in Builder.",
            copy:
              `Turn this blueprint into a shareable PDF when you are ready to present it or act on it.`,
            planHint: getBuilderUpgradeHint(
              form.skillLevel,
              "PDF exports and saved project history"
            ),
            actionLabel: "Pay with Paystack",
            actionUrl: builderPaymentUrl,
            actionPlanId: "builder"
          }
        : {
            title: "Supplier handoff belongs in the Consultant plan.",
            copy:
              "When you are ready to involve suppliers or installers, Consultant gives you the handoff layer.",
            planHint:
              "Consultant unlocks buying lists, branded reports, client workspaces, and supplier handoff.",
            actionLabel: "Pay with Paystack",
            actionUrl: consultantPaymentUrl || undefined,
            actionPlanId: "consultant"
          }
    );
  }

  async function saveCurrentProject() {
    if (!solution) {
      setError("Generate a blueprint before saving a project.");
      return;
    }

    if (!authUser) {
      openAuthPanel(
        "signup",
        "Create a free account to save blueprints, dashboards, and learning progress."
      );
      return;
    }

    if (!hasBuilderAccess && savedProjects.length >= freeSavedProjectLimit) {
      showBuilderUpgradePrompt(
        "Your first project is safely saved.",
        "Upgrade when you want a full library of projects, dashboard history, and export-ready plans.",
        "multiple saved projects, dashboard history, and exports"
      );
      return;
    }

    const project: SavedProject = {
      id: createSavedProjectId(),
      ownerId: authUser.id,
      title: recommended?.title || form.problem.slice(0, 68) || "Untitled IoT project",
      savedAt: new Date().toISOString(),
      form,
      contextInputs,
      solution
    };

    setIsSavingProject(true);
    setError(null);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
      });
      const payload = await readJsonPayload(response);

      if (!response.ok) {
        throw new Error(getPayloadError(payload, "Project API unavailable."));
      }

      const savedProject = extractProjectFromPayload(payload) || project;

      setSavedProjects((current) => {
        const withoutDuplicate = current.filter(
          (currentProject) =>
            currentProject.id !== savedProject.id &&
            currentProject.title !== savedProject.title
        );

        return [savedProject, ...withoutDuplicate].slice(0, 20);
      });
      setSaveStatus(`Saved "${savedProject.title}" to the backend store.`);
    } catch {
      setSavedProjects((current) => {
        const withoutDuplicate = current.filter(
          (savedProject) => savedProject.title !== project.title
        );

        return [project, ...withoutDuplicate].slice(0, 20);
      });
      setSaveStatus(
        `Saved "${project.title}" in this browser. Backend store unavailable.`
      );
    } finally {
      setIsSavingProject(false);
    }
  }

  function loadSavedProject(project: SavedProject) {
    setForm(project.form);
    setContextInputs(project.contextInputs);
    setSolution(project.solution);
    setError(null);
    setActiveGuide(null);
    setSaveStatus(`Loaded "${project.title}".`);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  }

  async function removeSavedProject(projectId: string) {
    setSavedProjects((current) =>
      current.filter((project) => project.id !== projectId)
    );

    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Project API unavailable.");
      }

      setSaveStatus("Saved project removed from the backend store.");
    } catch {
      setSaveStatus(
        "Project removed from this browser list. Backend delete could not be confirmed."
      );
    }
  }

  function handlePostResultAction(action: string) {
    if (action === "Save blueprint") {
      void saveCurrentProject();
      return;
    }

    if (action === "Start learning path") {
      openLearningPath(true);
      return;
    }

    if (action === "Export proposal") {
      if (hasBuilderAccess) {
        exportProposalAsPdf();
      } else {
        document
          .getElementById("proposal-export")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        setSaveStatus(
          `Proposal preview opened. Exporting the PDF is a clean ${builderPlanName} upgrade moment.`
        );
      }
      return;
    }

    if (action === "Create buying list" || action === "Send to installer") {
      if (hasConsultantAccess) {
        openConsultantTools(
          action === "Create buying list"
            ? "Consultant supplier and buying-list handoff is active."
            : "Consultant installer handoff is active."
        );
      } else {
        requestConsultantAccess(
          action === "Create buying list"
            ? "Buying-list handoff belongs in Consultant."
            : "Installer handoff belongs in Consultant."
        );
      }

      return;
    }

    showUpgradePrompt(
      action === "Create buying list"
          ? {
              title: "Buying lists are a paid follow-through feature.",
              copy:
                "Turn the blueprint into an action list when you are ready to compare components and suppliers.",
              planHint: getBuilderUpgradeHint(
                form.skillLevel,
                "buying lists, with Consultant for supplier handoff"
              )
            }
          : {
              title: "Installer handoff is a professional upgrade.",
              copy:
                "When you are ready to involve an installer, Consultant packages the plan into a clearer handoff.",
              planHint: "Consultant unlocks branded reports and installer handoff."
            }
    );
  }

  return (
    <main className="shell">
      <nav className="siteNav" aria-label="Primary navigation">
        <a href="#top" className="brandMark">
          <span>IoT</span>
          Solution Studio
        </a>
        <div className="navRight">
          <div className="navLinks">
            <a href="#humanity">Humanity</a>
            <a href="#audiences">Audience</a>
            <Link href="/company">Company</Link>
            <a href="#pricing">Pricing</a>
            <a href="#how-it-works">Workflow</a>
            <a
              href="/configurations"
              target="_blank"
              rel="noreferrer"
            >
              Configurations
            </a>
            <a href="#studio">Studio</a>
            {solution ? <a href="#learning-path">Learning path</a> : null}
            {solution ? <a href="#builder-tools">Builder tools</a> : null}
            {solution ? <a href="#consultant-tools">Consultant tools</a> : null}
            {isFounderAccount ? <a href="#admin-users">Users</a> : null}
          </div>
          <div className="authNav" aria-label="Account controls">
            {!hasLoadedAuth ? (
              <span>Checking account...</span>
            ) : authUser ? (
              <>
                <span>{authUser.name}</span>
                <button
                  type="button"
                  disabled={isAuthSubmitting}
                  onClick={() => void handleLogout()}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openAuthPanel("login")}>
                  Log in
                </button>
                <button type="button" onClick={() => openAuthPanel("signup")}>
                  Create account
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {showAuthPanel || authUser ? (
        <section className="authPanel" id="account" aria-label="Account">
          {authUser ? (
            <div className="authSignedIn">
              <div>
                <p className="sectionKicker">Your IoT workspace</p>
                <h2>Welcome back, {authUser.name}.</h2>
                <p>
                  Your blueprints, dashboards, learning progress, and proposal
                  drafts can stay together instead of disappearing into one-off
                  prompts.
                </p>
                {isFounderAccount ? (
                  <div className="founderAccessBadge">
                    <span>Founder access</span>
                    <strong>Unlimited free usage is active for {founderEmail}.</strong>
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                disabled={isAuthSubmitting}
                onClick={() => void handleLogout()}
              >
                Sign out
              </button>
            </div>
          ) : (
            <form className="authForm" onSubmit={(event) => void handleAuthSubmit(event)}>
              <div>
                <p className="sectionKicker">
                  {authMode === "signup" ? "Start your free workspace" : "Welcome back"}
                </p>
                <h2>
                  {authMode === "signup"
                    ? "Keep every IoT idea you generate."
                    : "Pick up your saved IoT work."}
                </h2>
                <p>
                  Get 3 free blueprints, 4 learning previews, and a place to
                  return when an idea becomes a real build.
                </p>
                <div className="authValueList" aria-label="Account benefits">
                  <span>3 free blueprints</span>
                  <span>Saved project workspace</span>
                  <span>Dashboard and proposal previews</span>
                </div>
              </div>

              {authMode === "signup" ? (
                <label>
                  Name
                  <input
                    autoComplete="name"
                    value={authForm.name}
                    onChange={(event) => updateAuthForm("name", event.target.value)}
                    placeholder="Example: Henning Vermaas"
                  />
                </label>
              ) : null}

              <label>
                Email
                <input
                  autoComplete="email"
                  inputMode="email"
                  type="email"
                  value={authForm.email}
                  onChange={(event) => updateAuthForm("email", event.target.value)}
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                  type="password"
                  value={authForm.password}
                  onChange={(event) => updateAuthForm("password", event.target.value)}
                  placeholder="At least 8 characters"
                />
              </label>

              {authError ? (
                <p className="errorMessage" role="alert" aria-live="assertive">
                  {authError}
                </p>
              ) : null}

              <div className="authActions">
                <button type="submit" disabled={isAuthSubmitting}>
                  {isAuthSubmitting
                    ? "Working..."
                    : authMode === "signup"
                      ? "Create free account"
                      : "Log in"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAuthMode(authMode === "signup" ? "login" : "signup")
                  }
                >
                  {authMode === "signup"
                    ? "I already have an account"
                    : "Create a new account"}
                </button>
              </div>
            </form>
          )}
        </section>
      ) : null}

      {isFounderAccount ? (
        <section className="adminPanel" id="admin-users" aria-label="Admin user management">
          <div className="adminHeader">
            <div>
              <p className="sectionKicker">Founder admin</p>
              <h2>Manage users, trials, and temporary access.</h2>
              <p>
                This tab is only visible to {founderEmail}. Invites and resets
                create temporary credentials you can send manually until a real
                email provider is connected.
              </p>
            </div>
            <button
              type="button"
              disabled={isAdminLoading}
              onClick={() => void loadAdminUsers(true)}
            >
              {isAdminLoading ? "Refreshing..." : "Refresh users"}
            </button>
          </div>

          <form className="adminInviteForm" onSubmit={(event) => void inviteAdminUser(event)}>
            <label>
              Invite name
              <input
                value={adminInviteForm.name}
                onChange={(event) =>
                  setAdminInviteForm((current) => ({
                    ...current,
                    name: event.target.value
                  }))
                }
                placeholder="Client or tester name"
              />
            </label>
            <label>
              Invite email
              <input
                inputMode="email"
                type="email"
                value={adminInviteForm.email}
                onChange={(event) =>
                  setAdminInviteForm((current) => ({
                    ...current,
                    email: event.target.value
                  }))
                }
                placeholder="person@example.com"
              />
            </label>
            <label>
              Trial plan
              <select
                value={adminInviteForm.plan}
                onChange={(event) =>
                  setAdminInviteForm((current) => ({
                    ...current,
                    plan: event.target.value as PricingPlanId
                  }))
                }
              >
                <option value="free">Free</option>
                <option value="builder">Builder trial</option>
                <option value="consultant">Consultant trial</option>
              </select>
            </label>
            <button type="submit" disabled={isAdminLoading}>
              Create invite
            </button>
          </form>

          {adminStatus ? (
            <p className="adminStatus" role="status" aria-live="polite">
              {adminStatus}
            </p>
          ) : null}

          <div className="adminUserGrid">
            {adminUsers.map((managedUser) => (
              <article key={managedUser.id}>
                <div>
                  <span>{managedUser.isFounder ? "Founder" : managedUser.plan}</span>
                  <h3>{managedUser.name}</h3>
                  <p>{managedUser.email}</p>
                  <small>
                    Joined{" "}
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium"
                    }).format(new Date(managedUser.createdAt))}
                  </small>
                </div>
                <div className="adminUserActions">
                  <button
                    type="button"
                    disabled={isAdminLoading || managedUser.isFounder}
                    onClick={() => void assignAdminPlan(managedUser.id, "free")}
                  >
                    Set free
                  </button>
                  <button
                    type="button"
                    disabled={isAdminLoading}
                    onClick={() => void assignAdminPlan(managedUser.id, "builder")}
                  >
                    Builder trial
                  </button>
                  <button
                    type="button"
                    disabled={isAdminLoading}
                    onClick={() => void assignAdminPlan(managedUser.id, "consultant")}
                  >
                    Consultant trial
                  </button>
                  <button
                    type="button"
                    disabled={isAdminLoading || managedUser.isFounder}
                    onClick={() => void resetAdminPassword(managedUser.id)}
                  >
                    Reset password
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="marketingHero" id="top" aria-label="IoT Solution Studio">
        <div className="heroContent">
          <p className="eyebrow">Agent-led IoT planning workspace</p>
          <h1>IoT Solution Studio</h1>
          <p>
            Start with any practical IoT use case, then let the AI conductor
            align the components, buying guidance, build steps, learning
            outcomes, value logic, and visual system diagrams to that domain.
          </p>
          <div className="heroActions">
            <a href="#studio" className="primaryCta">
              Plan an IoT Solution
            </a>
            <button
              className="secondaryCta"
              type="button"
              onClick={() => applyExampleProblem(examplePrompts[0])}
            >
              Try an Example Problem
            </button>
          </div>
          <dl className="proofGrid">
            {proofPoints.map((item) => (
              <div key={item.label}>
                <dt>{item.value}</dt>
                <dd>{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="signalStrip" aria-label="Product positioning">
        <strong>
          {hasUnlimitedFreeUsage
            ? "Founder access active: build, test, export, and hand off without paywall friction."
            : "Start free, prove the idea, then keep building when the workspace becomes useful."}
        </strong>
        <button type="button" onClick={() => handleValueLadderAction("free-blueprint")}>
          <span>{freeBlueprintCounterLabel}</span>
          3 free blueprints
        </button>
        <button type="button" onClick={() => handleValueLadderAction("learning-preview")}>
          <span>{freeLearningCounterLabel}</span>
          4 free learning previews
        </button>
        <button type="button" onClick={() => handleValueLadderAction("dashboard-workspace")}>
          <span>{hasBuilderAccess ? "Unlocked" : "Builder"}</span>
          Working dashboard
        </button>
        <button type="button" onClick={() => handleValueLadderAction("paid-exports")}>
          <span>{hasBuilderAccess ? "Unlocked" : "Upgrade"}</span>
          {hasBuilderAccess ? "Exports" : "Paid exports"}
        </button>
        <button type="button" onClick={() => handleValueLadderAction("supplier-handoff")}>
          <span>{hasConsultantAccess ? "Unlocked" : "Upgrade"}</span>
          Supplier handoff
        </button>
      </section>

      <section className="humanityBand" id="humanity" aria-label="Human-centered IoT">
        <div className="humanityHero">
          <p className="sectionKicker">Future direction</p>
          <h2>Put humanity at center stage.</h2>
          <p>
            The next version of IoT Solution Studio should not feel like a tool
            catalog. It should feel like a calm guide that helps real people
            make safer, clearer decisions about the places they live, work,
            grow, store, serve, and protect.
          </p>
          <a href="#studio" className="humanityCta">
            Build around a human outcome
          </a>
        </div>
        <div className="humanityGrid">
          {humanOutcomeCards.map((card) => (
            <article key={card.title}>
              <span>{card.label}</span>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sectionBand" id="audiences">
        <div className="sectionIntro">
          <p className="sectionKicker">Who it helps</p>
          <h2>Bring one operational problem. Leave with a plan people can discuss.</h2>
          <p>
            The MVP is focused on homes, shops, offices, workshops, farms, and
            small facilities where practical monitoring can start smaller than a
            full installation.
          </p>
        </div>
        <div className="audienceGrid">
          {audienceCards.map((card) => (
            <article className="audienceCard" key={card.title}>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pricingBand" id="pricing" aria-label="Pricing">
        <div className="sectionIntro">
          <p className="sectionKicker">Plans</p>
          <h2>
            {hasUnlimitedFreeUsage
              ? "Founder access is unlocked for buildout and testing."
              : "Start free. Upgrade when you want a workspace for the real build."}
          </h2>
          <p>
            {hasUnlimitedFreeUsage
              ? "You can use the paid-plan surfaces without checkout while refining the product experience, testing workflows, and preparing demos."
              : "Try the studio with free blueprints, a learning preview, a generated 3D model, and the savings playground. Paid plans add saved history, full learning paths, dashboard setup, proposal exports, buying lists, and handoff tools for serious projects."}
          </p>
        </div>

        <div className="pricingMarketPanel" aria-label="Pricing currency">
          <div>
            <span>Pricing region</span>
            <strong>{pricingMarketDetails.label}</strong>
            <p>{pricingMarketDetails.helper}</p>
          </div>
          <div className="pricingMarketToggle">
            {(["south_africa", "international"] as PricingMarket[]).map((market) => (
              <button
                className={pricingMarket === market ? "active" : ""}
                key={market}
                type="button"
                onClick={() => setManualPricingMarket(market)}
              >
                {pricingByMarket[market].label}
              </button>
            ))}
          </div>
        </div>

        {visibleUpgradePrompt ? (
          <section className="upgradePrompt" role="status" aria-live="polite">
            <div>
              <span>Keep building</span>
              <h3>{visibleUpgradePrompt.title}</h3>
              <p>{visibleUpgradePrompt.copy}</p>
              <strong>{visibleUpgradePrompt.planHint}</strong>
            </div>
            <div className="upgradePromptActions">
              {visibleUpgradePrompt.actionUrl || visibleUpgradePrompt.actionPlanId ? (
                <button
                  className="inlineUpgradeButton"
                  type="button"
                  onClick={() =>
                    visibleUpgradePrompt.actionPlanId
                      ? void openPlanCheckout(
                          visibleUpgradePrompt.actionPlanId,
                          visibleUpgradePrompt.actionUrl || "",
                          `${visibleUpgradePrompt.title} payment`
                        )
                      : openCheckoutUrl(
                          visibleUpgradePrompt.actionUrl || builderPaymentUrl,
                          "Paystack checkout opened."
                        )
                  }
                >
                  {visibleUpgradePrompt.actionLabel || "Pay now"}
                </button>
              ) : null}
              <button type="button" onClick={() => setUpgradePrompt(null)}>
                Dismiss
              </button>
            </div>
          </section>
        ) : null}

        <div className="pricingGrid">
          {pricingPlans.map((plan) => {
            const displayPlan =
              plan.id === "builder"
                ? {
                    ...plan,
                    name: builderPlanName,
                    description: getBuilderPlanDescription(form.skillLevel),
                    features: getBuilderPlanFeatures(form.skillLevel),
                    action: hasBuilderAccess
                      ? getFounderPlanAction("builder")
                      : "Pay with Paystack"
                  }
                : {
                    ...plan,
                    action: hasConsultantAccess && plan.id === "consultant"
                      ? getFounderPlanAction(plan.id)
                      : hasUnlimitedFreeUsage
                      ? getFounderPlanAction(plan.id)
                      : plan.id === "consultant"
                      ? "Pay with Paystack"
                      : plan.action
                  };

            return (
              <article
                className={plan.id === "builder" ? "featured" : ""}
                key={plan.id}
              >
                <span>{displayPlan.name}</span>
                <h3>{getPlanPrice(plan.id, form.skillLevel, pricingMarket)}</h3>
                <small>{displayPlan.cadence}</small>
                <p>{displayPlan.description}</p>
                <ul>
                  {displayPlan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <button type="button" onClick={() => handlePricingAction(plan.id)}>
                  {displayPlan.action}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="sectionBand compactBand" id="how-it-works">
        <div className="sectionIntro">
          <p className="sectionKicker">Workflow</p>
          <h2>From messy need to structured IoT blueprint.</h2>
        </div>
        <ol className="processList">
          {processSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="featureGrid">
          {featureCards.map((card) => (
            <button
              className="featureCard"
              key={card.title}
              type="button"
              onClick={() => handleFeatureAction(card.action)}
            >
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
              <span>{card.action}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="exampleBand" aria-label="Example prompts">
        <div>
          <p className="sectionKicker">Starting points</p>
          <h2>Use a real problem or borrow one of these.</h2>
        </div>
        <div className="promptGrid">
          {examplePrompts.map((prompt) => (
            <button type="button" key={prompt} onClick={() => applyExampleProblem(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      </section>

      <section className="guideBand" id="solution-guides">
        <div className="sectionIntro">
          <p className="sectionKicker">IoT guide library</p>
          <h2>Give users more than one route into the product.</h2>
          <p>
            These guide buttons turn broad IoT ideas into ready-to-edit studio
            inputs. This makes the app feel like a product catalog, not just a
            blank prompt box.
          </p>
        </div>
        <div className="guideGrid">
          {iotGuides.map((guide) => (
            <article className="guideCard" key={guide.id}>
              <span>{guide.domain}</span>
              <h3>{guide.title}</h3>
              <p>{guide.copy}</p>
              <button type="button" onClick={() => applyGuide(guide)}>
                Use this guide
              </button>
            </article>
          ))}
        </div>
      </section>

      <DeviceConfigurator recommended={recommended} solution={solution} />

      <section className="studioIntro" id="studio">
        <p className="sectionKicker">Live MVP</p>
        <h2>Generate a practical IoT plan.</h2>
        <p>
          The studio can call OpenAI when credentials are configured, and uses a
          deterministic local fallback engine when they are not.
        </p>
      </section>

      <section className="workspace" aria-label="IoT solution planning studio">
        <form className="problemPanel" onSubmit={handleSubmit}>
          {activeGuide ? (
            <section className="guideAppliedPanel" aria-live="polite">
              <span>{activeGuide.domain} guide applied</span>
              <h3>{activeGuide.title}</h3>
              <p>
                The studio filled the problem, constraints, and smart inputs.
                Review them, then generate this blueprint.
              </p>
            </section>
          ) : null}

          <div>
            <p className="sectionKicker">Problem intake</p>
            <h2>What should IoT solve?</h2>
            <p>
              Describe the setting, what feels wasteful or risky, and any hard
              limits before the studio generates the first blueprint.
            </p>
          </div>

          <label>
            <span>
              Problem
              <small>{form.problem.length} characters</small>
            </span>
            <textarea
              ref={problemRef}
              id="problem"
              value={form.problem}
              onChange={(event) =>
                setForm((current) => ({ ...current, problem: event.target.value }))
              }
              required
              minLength={10}
              maxLength={2000}
              aria-invalid={Boolean(error && form.problem.trim().length < 10)}
              aria-describedby="problem-help error-status save-status"
              rows={7}
              placeholder="Example: I want to monitor air quality in an office..."
            />
            <small id="problem-help">
              Use at least 10 characters. Mention the site, the risk, and any
              hardware or installation limits.
            </small>
          </label>

          <div className="fieldGrid">
            <label>
              Environment
              <select
                value={form.environment}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    environment: event.target.value as SolutionRequest["environment"]
                  }))
                }
              >
                {environments.map((value) => (
                  <option value={value} key={value}>
                    {labels[value]}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Budget
              <select
                value={form.budget}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    budget: event.target.value as SolutionRequest["budget"]
                  }))
                }
              >
                {budgets.map((value) => (
                  <option value={value} key={value}>
                    {labels[value]}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Skill level
              <select
                value={form.skillLevel}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    skillLevel: event.target.value as SolutionRequest["skillLevel"]
                  }))
                }
              >
                {skillLevels.map((value) => (
                  <option value={value} key={value}>
                    {labels[value]}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Region
              <input
                value={form.region || ""}
                onChange={(event) =>
                  setForm((current) => ({ ...current, region: event.target.value }))
                }
                placeholder="Optional"
              />
            </label>
          </div>

          <label>
            Constraints
            <input
              value={form.constraints || ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, constraints: event.target.value }))
              }
              placeholder="Example: no rewiring, low budget, beginner-friendly..."
            />
          </label>

          <section className="smartContextPanel">
            <div>
              <p className="sectionKicker">Smart inputs</p>
              <h3>Detected context to improve the answer</h3>
            </div>

            {detectedSignals.length > 0 ? (
              <>
                {primaryDetectedSignal ? (
                  <section className="recognitionSummary" aria-live="polite">
                    <span>{primaryDetectedSignal.badge}</span>
                    <strong>{primaryDetectedSignal.title}</strong>
                    <p>{primaryDetectedSignal.recognition}</p>
                    <div aria-label="Matched problem words">
                      {primaryDetectedSignal.matchedTerms.slice(0, 5).map((term) => (
                        <small key={term}>{term}</small>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => applySignal(primaryDetectedSignal)}
                    >
                      Add {primaryDetectedSignal.badge.toLowerCase()} fields
                    </button>
                  </section>
                ) : null}

                {detectedSignals.length > 1 ? (
                  <div className="signalGrid">
                    {detectedSignals.slice(1, 4).map((signal) => (
                      <article key={signal.id}>
                        <span>{signal.badge}</span>
                        <strong>{signal.title}</strong>
                        <p>{signal.suggestion}</p>
                        <button type="button" onClick={() => applySignal(signal)}>
                          Add {signal.badge.toLowerCase()} fields
                        </button>
                      </article>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <p>
                Start typing words like air quality, ventilation, leak, tank,
                freezer, greenhouse, door, vibration, pump, or energy and the
                studio will suggest extra planning inputs.
              </p>
            )}

            <div className="contextGrid">
              {activeContextFields.map((field) => (
                <label key={field.key}>
                  {field.label}
                  <input
                    value={contextInputs[field.key]}
                    onChange={(event) =>
                      updateContextInput(field.key, event.target.value)
                    }
                    placeholder={field.placeholder}
                  />
                </label>
              ))}
            </div>
          </section>

          <button type="submit" disabled={isLoading}>
            {isLoading
              ? "Generating blueprint..."
              : hasUnlimitedFreeUsage
                ? "Generate IoT blueprint (founder unlimited)"
                : freeBlueprintsRemaining > 0
                ? `Generate IoT blueprint (${freeBlueprintsRemaining} free left)`
                : "Upgrade to generate more blueprints"}
          </button>

          {error ? (
            <p className="errorMessage" id="error-status" role="alert" aria-live="assertive">
              {error}
            </p>
          ) : null}
          {saveStatus ? (
            <p className="statusMessage" id="save-status" aria-live="polite">
              {saveStatus}
            </p>
          ) : null}

          <section className="savePanel">
            <div>
              <p className="sectionKicker">Projects</p>
              <h3>Save and revisit blueprints</h3>
              <p className="paywallHint">
                {!authUser
                  ? "Create a free account to save your first project to an account workspace."
                  : hasUnlimitedFreeUsage
                  ? "Founder unlimited usage is active. Save as many buildout projects as you need while testing."
                  : hasBuilderAccess
                  ? `${builderPlanName} history is active. Save project versions as the build develops.`
                  : freeSavedProjectsRemaining > 0
                  ? `${freeSavedProjectsRemaining} free project save included. More saved projects unlock on ${builderPlanName}.`
                  : `Free project save used. More saved projects, dashboards, and history unlock on ${builderPlanName}.`}
              </p>
            </div>
            <button
              className="saveProjectButton"
              type="button"
              disabled={!solution || isSavingProject}
              onClick={() => void saveCurrentProject()}
            >
              {isSavingProject
                ? "Saving project..."
                : !authUser
                  ? "Create account to save"
                  : hasUnlimitedFreeUsage
                  ? "Save current project"
                  : hasBuilderAccess
                  ? "Save to project history"
                  : freeSavedProjectsRemaining > 0
                  ? "Save current project"
                  : `Upgrade to ${builderPlanName}`}
            </button>

            {savedProjects.length > 0 ? (
              <div className="savedProjectList">
                {savedProjects.map((project) => (
                  <article key={project.id}>
                    <button type="button" onClick={() => loadSavedProject(project)}>
                      <strong>{project.title}</strong>
                      <span>
                        {new Intl.DateTimeFormat("en", {
                          dateStyle: "medium",
                          timeStyle: "short"
                        }).format(new Date(project.savedAt))}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${project.title}`}
                      onClick={() => void removeSavedProject(project.id)}
                    >
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="savedEmpty">
                Saved projects now use the local backend store, with browser
                storage as a fallback.
              </p>
            )}
          </section>

          <div className="intakeFootnote" aria-label="Blueprint includes">
            {blueprintIncludes.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </form>

        <aside className="answerPanel">
          {isLoading ? (
            <div className="loadingState" aria-live="polite">
              <p className="sectionKicker">Generating</p>
              <h2>Building your IoT blueprint.</h2>
              <p>
                The studio is comparing hardware paths, mapping the data flow,
                and packaging the learning plan.
              </p>
              <div className="skeletonStack" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : !solution ? (
            <div className="emptyState">
              <p className="sectionKicker">Output</p>
              <h2>Your generated blueprint will appear here.</h2>
              <p>
                Solution paths, assumptions, component guidance, risks, learning
                outcomes, and the visual system map are grouped for quick comparison.
              </p>
            </div>
          ) : (
            <div className="answerStack">
              <div className="resultHeader">
                <div>
                  <p className="sectionKicker">Generated blueprint</p>
                  <h2>{solution.problemSummary}</h2>
                </div>
                <div className="resultMeta" aria-label="Generation details">
                  <span className="sourceBadge">{getSourceLabel(solution.source)}</span>
                  {generatedTime ? <span>{generatedTime}</span> : null}
                </div>
              </div>

              <p className="trustNote">
                Verify component ratings, local regulations, and installer requirements
                before buying hardware or controlling real equipment.
              </p>

              <div className="resultQuickNav" aria-label="Blueprint quick actions">
                <a className="primary" href="#learning-path">
                  Open learning path
                </a>
                <a href="#dashboard-preview">Dashboard preview</a>
                <a href="#proposal-export">Preview proposal</a>
                <a href="#consultant-tools">Consultant handoff</a>
                <button
                  type="button"
                  disabled={!solution || isSavingProject}
                  onClick={() => void saveCurrentProject()}
                >
                  {isSavingProject
                    ? "Saving..."
                    : !authUser
                      ? "Create account to save"
                      : hasUnlimitedFreeUsage
                      ? "Save blueprint"
                      : hasBuilderAccess
                      ? "Save to history"
                      : freeSavedProjectsRemaining > 0
                      ? "Save blueprint"
                      : `Upgrade to ${builderPlanName}`}
                </button>
                <a href="#studio">Edit inputs</a>
              </div>

              <div className="assumptionGrid">
                {solution.assumptions.map((assumption) => (
                  <span key={assumption}>{assumption}</span>
                ))}
              </div>

              {recommended ? (
                <div className="recommendedCallout">
                  <span>Recommended first build</span>
                  <strong>{recommended.title}</strong>
                  <p>{recommended.summary}</p>
                  <div className="resultActions" aria-label="Post-result actions">
                    {[
                      "Save blueprint",
                      "Start learning path",
                      "Export proposal",
                      "Create buying list",
                      "Send to installer"
                    ].map((action) => (
                      <button
                        type="button"
                        key={action}
                        onClick={() => handlePostResultAction(action)}
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <BuilderToolsPanel
                builderPlanName={builderPlanName}
                canUseBuilderTools={hasBuilderAccess}
                generatedTime={generatedTime}
                recommended={recommended}
                savedProjectCount={savedProjects.length}
                solution={solution}
                onExportProposal={exportProposalAsPdf}
                onOpenDashboard={() =>
                  document
                    .getElementById("dashboard-preview")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                onOpenLearningPath={() => openLearningPath(false)}
                onSaveProject={() => void saveCurrentProject()}
                onUpgradeRequest={() => requestBuilderAccess()}
              />

              <LearningPathPanel
                key={`${solution.generatedAt}-learning`}
                recommended={recommended}
                skillLevel={form.skillLevel}
                solution={solution}
              />

              <ThreeDScenePanel visualization={solution.visualization} />

              <VisualizationPanel visualization={solution.visualization} />

              <SimulationPanel
                key={`${solution.generatedAt}-simulation`}
                solution={solution}
                recommended={recommended}
              />

              <CostSavingsDashboard
                key={`${solution.generatedAt}-savings`}
                solution={solution}
                recommended={recommended}
              />

              <ProposalExportPanel
                builderPlanName={builderPlanName}
                canExportProposal={hasBuilderAccess}
                generatedTime={generatedTime}
                recommended={recommended}
                solution={solution}
                onBrandingRequest={() =>
                  hasConsultantAccess
                    ? openConsultantTools(
                        "Consultant branding tools are active for this proposal."
                      )
                    : requestConsultantAccess("Branding belongs in the Consultant plan.")
                }
                onExportRequest={exportProposalAsPdf}
              />

              <ConsultantToolsPanel
                canUseConsultantTools={hasConsultantAccess}
                generatedTime={generatedTime}
                recommended={recommended}
                savedProjectCount={savedProjects.length}
                solution={solution}
                onOpenConfigurator={() =>
                  document
                    .getElementById("configurations")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                onOpenProposal={() =>
                  document
                    .getElementById("proposal-export")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                onSaveProject={() => void saveCurrentProject()}
                onUpgradeRequest={() => requestConsultantAccess()}
              />

              <TelemetryDashboard
                builderPlanName={builderPlanName}
                solution={solution}
                recommended={recommended}
                onDashboardUpgrade={() =>
                  hasBuilderAccess
                    ? openBuilderTools(
                        `${builderPlanName} dashboard setup is active. Use the Builder checklist and notes to define thresholds and alert rules.`
                      )
                    : showBuilderUpgradePrompt(
                        "Working dashboard is a paid workspace.",
                        "The free preview shows what you will monitor. Unlock the workspace when you want saved metrics, thresholds, alert rules, and telemetry setup.",
                        "saved dashboard workspace, thresholds, alerts, and telemetry setup"
                      )
                }
              />

              <div className="cardsGrid">
                {solution.options.map((option) => (
                  <SolutionCard
                    option={option}
                    key={option.id}
                    recommended={option.id === solution.recommendedPathId}
                  />
                ))}
              </div>

              <section className="riskPanel">
                <div>
                  <p className="sectionKicker">Safety and next discovery</p>
                  <h2>Risks to respect</h2>
                  <ul>
                    {solution.risks.map((risk) => (
                      <li key={risk}>{risk}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2>Questions to ask next</h2>
                  <ul>
                    {solution.nextQuestions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>
          )}
        </aside>
      </section>

      <section className="finalCta">
        <p className="sectionKicker">Early access angle</p>
        <h2>Start free, then upgrade when the project becomes worth keeping.</h2>
        <p>
          The first value stays open. {builderPlanName} unlocks saved project
          history, full learning, working dashboard setup, and proposal exports.
          Consultant adds branded client handoff.
        </p>
        <a href="#studio" className="primaryCta">
          Create My First Plan
        </a>
      </section>
    </main>
  );
}
