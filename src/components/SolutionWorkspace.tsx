"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CostSavingsDashboard } from "@/components/CostSavingsDashboard";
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
import {
  budgets,
  environments,
  skillLevels,
  type SolutionRequest,
  type SolutionResponse
} from "@/types/solution";

const defaultRequest: SolutionRequest = {
  problem:
    "I want to reduce wasted electricity in a small retail store. Lights are sometimes left on overnight, and I want alerts when energy usage stays high after closing.",
  environment: "small_business",
  budget: "medium",
  skillLevel: "beginner",
  region: "",
  constraints: "I do not want to rewire the whole store for the first version."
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
      "Turn after-hours energy waste, workshop usage, or office monitoring needs into a practical first plan."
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

const monetizationStages = [
  {
    stage: "Free discovery",
    title: "Let users see the blueprint first.",
    copy:
      "The first plan, learning preview, simulation, and rough savings story should prove the product is useful before a payment moment appears."
  },
  {
    stage: "Conversion moment",
    title: "Ask when the user wants to keep or share value.",
    copy:
      "Saving project history, exporting a proposal, comparing supplier lists, or continuing a guided build are natural upgrade triggers."
  },
  {
    stage: "Paid workspace",
    title: "Charge for professional follow-through.",
    copy:
      "Paid tiers can package client-ready reports, team/project libraries, advanced simulations, and installer or supplier handoff."
  }
];

const pricingPlans = [
  {
    id: "free",
    name: "Free",
    price: "US$0",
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
    price: "US$19",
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
    price: "US$79",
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

function getBuilderPlanName(skillLevel: SolutionRequest["skillLevel"]) {
  if (skillLevel === "beginner") {
    return "Beginner Builder";
  }

  if (skillLevel === "advanced") {
    return "Pro Builder";
  }

  return "Builder";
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

  return `Recommend ${planName} for ${skillPrefix}${benefit}.`;
}

const freeBlueprintLimit = 3;
const freeLearningPreviewLimit = 4;
const freeUsageStorageKey = "iot-solution-studio.free-usage.v1";

const processSteps = [
  "Describe the energy problem",
  "Add budget, skill, location, and constraints",
  "Compare practical IoT solution paths",
  "Review components, risks, and the system diagram"
];

const examplePrompts = [
  "My shop lights are often left on overnight, and I want alerts when usage stays high after closing.",
  "I run a small workshop and want to track which machines are using the most electricity.",
  "I want a beginner-friendly home energy monitoring project that does not require rewiring.",
  "My farm pump runs longer than expected, and I want a simple way to detect unusual power use."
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
      "hvac",
      "kwh",
      "kw",
      "load",
      "current clamp",
      "circuit",
      "after hours",
      "overnight"
    ],
    recognition:
      "This sounds like usage, load, schedule, or occupancy mismatch. The extra fields should capture monitored circuits, operating hours, critical loads, and the safest alert-first workflow.",
    suggestion:
      "Add circuit, schedule, load, and after-hours details so the plan can estimate monitoring value.",
    fields: [
      {
        key: "siteSize",
        label: "Circuits or loads to watch",
        placeholder: "Example: lighting circuit, fridge, aircon, workshop plugs"
      },
      {
        key: "connectivity",
        label: "Gateway and meter access",
        placeholder: "Example: Wi-Fi near DB board, no meter cabinet access"
      },
      {
        key: "automationGoal",
        label: "Energy rule to prove",
        placeholder: "Example: alert when load stays high after closing"
      },
      {
        key: "criticalLoads",
        label: "Loads that must stay on",
        placeholder: "Example: fridges, alarms, payment systems, security lights"
      },
      {
        key: "dataDestination",
        label: "Alert and savings view",
        placeholder: "Example: phone alerts, daily usage chart, monthly savings view"
      },
      {
        key: "installationLimit",
        label: "Electrical install limit",
        placeholder: "Example: non-invasive clamps first, electrician for DB work"
      }
    ],
    context: {
      siteSize: "List the circuits, zones, or appliances that look wasteful after hours.",
      connectivity: "Confirm whether Wi-Fi reaches the meter board or gateway location.",
      automationGoal: "Measure usage, alert on waste, then consider safe automation.",
      criticalLoads:
        "Name any load that must never be switched off automatically, such as fridges, alarms, or payment systems.",
      dataDestination: "Energy dashboard, phone alerts, and a simple cost-savings view.",
      installationLimit:
        "Start with non-invasive current clamps or smart plugs; use a qualified electrician for distribution-board work."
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
  const [freeUsage, setFreeUsage] = useState<FreeUsage>({
    blueprintsUsed: 0,
    learningPreviewsUsed: 0
  });
  const [hasLoadedFreeUsage, setHasLoadedFreeUsage] = useState(false);
  const [upgradePrompt, setUpgradePrompt] = useState<UpgradePrompt | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedProjects() {
      const browserProjects = parseSavedProjects(
        localStorage.getItem(savedProjectsStorageKey)
      );

      try {
        const response = await fetch("/api/projects", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Project API unavailable.");
        }

        const payload = await response.json();
        const backendProjects = extractProjectsFromPayload(payload);

        if (cancelled) {
          return;
        }

        setSavedProjects(
          backendProjects.length > 0 ? backendProjects : browserProjects
        );

        if (backendProjects.length === 0 && browserProjects.length > 0) {
          setSaveStatus(
            "Loaded browser-saved projects. Save a project to sync it to the backend store."
          );
        }
      } catch {
        if (cancelled) {
          return;
        }

        setSavedProjects(browserProjects);

        if (browserProjects.length > 0) {
          setSaveStatus(
            "Using browser-saved projects because the backend store is unavailable."
          );
        } else {
          setSaveStatus("Saved projects could not be loaded from the backend.");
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
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedProjects) {
      return;
    }

    try {
      localStorage.setItem(savedProjectsStorageKey, JSON.stringify(savedProjects));
    } catch {
      window.setTimeout(() => {
        setSaveStatus("This browser is blocking project storage.");
      }, 0);
    }
  }, [hasLoadedSavedProjects, savedProjects]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFreeUsage(parseFreeUsage(localStorage.getItem(freeUsageStorageKey)));
      setHasLoadedFreeUsage(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasLoadedFreeUsage) {
      return;
    }

    localStorage.setItem(freeUsageStorageKey, JSON.stringify(freeUsage));
  }, [freeUsage, hasLoadedFreeUsage]);

  const detectedSignals = detectProblemSignals(form.problem);
  const primaryDetectedSignal = detectedSignals[0] || null;
  const activeContextFields =
    primaryDetectedSignal?.fields || defaultContextFields;
  const freeBlueprintsRemaining = Math.max(
    0,
    freeBlueprintLimit - freeUsage.blueprintsUsed
  );
  const freeLearningPreviewsRemaining = Math.max(
    0,
    freeLearningPreviewLimit - freeUsage.learningPreviewsUsed
  );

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
    setUpgradePrompt(prompt);
    document
      .getElementById("pricing")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSaveStatus(prompt.copy);
  }

  function handlePricingAction(planId: string) {
    if (planId === "free") {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      setSaveStatus(
        `${freeBlueprintsRemaining} free blueprint${freeBlueprintsRemaining === 1 ? "" : "s"} and ${freeLearningPreviewsRemaining} free learning preview${freeLearningPreviewsRemaining === 1 ? "" : "s"} remaining.`
      );
      return;
    }

    showUpgradePrompt({
      title:
        planId === "builder"
          ? `${getBuilderPlanName(form.skillLevel)} checkout should start here.`
          : "Consultant checkout should start here.",
      copy:
        "Checkout is not connected yet. The next build step is adding Paddle or Stripe so this upgrade button can create a real subscription.",
      planHint:
        planId === "builder"
          ? getBuilderUpgradeHint(
              form.skillLevel,
              "guided learning, saved history, and exports"
            )
          : "Consultant unlocks branded proposals, supplier handoff, and client workspaces."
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

    if (freeUsage.blueprintsUsed >= freeBlueprintLimit) {
      showUpgradePrompt({
        title: "Free blueprint limit reached.",
        copy:
          `Users get 3 free blueprint generations. More blueprints should become a ${getBuilderPlanName(form.skillLevel)} upgrade so the product monetizes after value is proven.`,
        planHint: getBuilderUpgradeHint(
          form.skillLevel,
          "more blueprints, saved history, and exports"
        )
      });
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

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Something went wrong.");
      }

      setSolution(payload as SolutionResponse);
      setActiveGuide(null);
      const nextBlueprintCount = freeUsage.blueprintsUsed + 1;
      const remaining = Math.max(0, freeBlueprintLimit - nextBlueprintCount);
      setFreeUsage((current) => ({
        ...current,
        blueprintsUsed: current.blueprintsUsed + 1
      }));
      setSaveStatus(
        remaining > 0
          ? `${remaining} free blueprint generation${remaining === 1 ? "" : "s"} left before paid exports and handoff become the upgrade moment.`
          : "Free blueprint previews used. Keep testing in the MVP, but paid plans should unlock exports, saved history, and handoff."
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
        freeBlueprintsRemaining > 0
          ? `${freeBlueprintsRemaining} free blueprint generation${freeBlueprintsRemaining === 1 ? "" : "s"} available. Generate a plan before asking for paid exports.`
          : "Free blueprint previews are used. In the real product, this is where paid saved history and exports can appear."
      );
      return;
    }

    if (action === "learning-preview") {
      if (!solution) {
        document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
        setSaveStatus(
          "Generate a blueprint first, then users can open a free learning preview."
        );
        return;
      }

      if (freeUsage.learningPreviewsUsed >= freeLearningPreviewLimit) {
        showUpgradePrompt({
          title: "Free learning previews used.",
          copy:
            `Users get 4 free learning previews. Full guided build mode should become a ${getBuilderPlanName(form.skillLevel)} upgrade.`,
          planHint: getBuilderUpgradeHint(
            form.skillLevel,
            "full modules, notes, progress sync, and saved learning history"
          )
        });
        return;
      }

      const nextCount = freeUsage.learningPreviewsUsed + 1;
      const remaining = Math.max(0, freeLearningPreviewLimit - nextCount);
      setFreeUsage((current) => ({
        ...current,
        learningPreviewsUsed: current.learningPreviewsUsed + 1
      }));
      document
        .getElementById("learning-path")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setSaveStatus(
        remaining > 0
          ? `${remaining} free learning preview${remaining === 1 ? "" : "s"} left before guided build mode becomes a paid upgrade.`
          : "Free learning previews are used. Paid plans should unlock full guided builds, notes, and progress sync."
      );
      return;
    }

    if (action === "paid-exports" && solution) {
      document
        .getElementById("proposal-export")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setSaveStatus(
        `Proposal preview opened. The preview is free; PDF export is the ${getBuilderPlanName(form.skillLevel)} upgrade.`
      );
      return;
    }

    document
      .getElementById("monetization-timing")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    showUpgradePrompt(
      action === "paid-exports"
        ? {
            title: "Proposal exports are a paid conversion moment.",
            copy:
              `The user has seen the plan. Exporting a PDF proposal is a strong ${getBuilderPlanName(form.skillLevel)} upgrade trigger.`,
            planHint: getBuilderUpgradeHint(
              form.skillLevel,
              "PDF exports and saved project history"
            )
          }
        : {
            title: "Supplier handoff belongs in the Consultant plan.",
            copy:
              "Supplier and installer handoff happens after the plan feels credible, so it should be monetized as professional follow-through.",
            planHint: "Recommend Consultant for buying lists, branded reports, and supplier handoff."
          }
    );
  }

  async function saveCurrentProject() {
    if (!solution) {
      setError("Generate a blueprint before saving a project.");
      return;
    }

    const project: SavedProject = {
      id: createSavedProjectId(),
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
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Project API unavailable.");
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
      if (freeUsage.learningPreviewsUsed >= freeLearningPreviewLimit) {
        showUpgradePrompt({
          title: "Free learning previews used.",
          copy:
            `Users get 4 free learning previews. Continuing the guided build path should become a ${getBuilderPlanName(form.skillLevel)} upgrade.`,
          planHint: getBuilderUpgradeHint(
            form.skillLevel,
            "full learning paths, notes, and progress sync"
          )
        });
        return;
      }

      const nextCount = freeUsage.learningPreviewsUsed + 1;
      const remaining = Math.max(0, freeLearningPreviewLimit - nextCount);
      setFreeUsage((current) => ({
        ...current,
        learningPreviewsUsed: current.learningPreviewsUsed + 1
      }));
      document
        .getElementById("learning-path")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setSaveStatus(
        remaining > 0
          ? `${remaining} free learning preview${remaining === 1 ? "" : "s"} left.`
          : "Free learning previews are used. Full guided build mode should be paid."
      );
      return;
    }

    if (action === "Export proposal") {
      document
        .getElementById("proposal-export")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setSaveStatus(
        `Proposal preview opened. Exporting the PDF is a clean ${getBuilderPlanName(form.skillLevel)} upgrade moment.`
      );
      return;
    }

    showUpgradePrompt(
      action === "Create buying list"
          ? {
              title: "Buying lists are a paid follow-through feature.",
              copy:
                "Component and supplier research turns the plan into action, so it belongs after the free blueprint proves value.",
              planHint: getBuilderUpgradeHint(
                form.skillLevel,
                "buying lists, with Consultant for supplier handoff"
              )
            }
          : {
              title: "Installer handoff is a professional upgrade.",
              copy:
                "When users want to send the plan to an installer, they are close to implementation. That is a strong Consultant conversion moment.",
              planHint: "Recommend Consultant for branded reports and handoff."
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
        <div className="navLinks">
          <a href="#audiences">Audience</a>
          <a href="#how-it-works">Workflow</a>
          <a href="#studio">Studio</a>
          {solution ? <a href="#learning-path">Learning path</a> : null}
        </div>
      </nav>

      <section className="marketingHero" id="top" aria-label="IoT Solution Studio">
        <div className="heroContent">
          <p className="eyebrow">Practical IoT planning workspace</p>
          <h1>IoT Solution Studio</h1>
          <p>
            Start with energy usage, then expand into practical IoT operations:
            components, buying guidance, build steps, learning outcomes, and
            visual system diagrams.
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
        <strong>Value before checkout: help users trust the plan before asking them to pay.</strong>
        <button type="button" onClick={() => handleValueLadderAction("free-blueprint")}>
          <span>{freeBlueprintsRemaining} left</span>
          3 free blueprints
        </button>
        <button type="button" onClick={() => handleValueLadderAction("learning-preview")}>
          <span>{freeLearningPreviewsRemaining} left</span>
          4 free learning previews
        </button>
        <button type="button" onClick={() => handleValueLadderAction("paid-exports")}>
          <span>Upgrade</span>
          Paid exports
        </button>
        <button type="button" onClick={() => handleValueLadderAction("supplier-handoff")}>
          <span>Upgrade</span>
          Supplier handoff
        </button>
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

      <section
        className="monetizationBand"
        id="monetization-timing"
        aria-label="Monetization timing"
      >
        <div className="sectionIntro">
          <p className="sectionKicker">Monetization timing</p>
          <h2>Earn the upgrade after the user sees a useful path.</h2>
          <p>
            This keeps the product from feeling like a paywall too early. Users
            should understand the solution, learning path, and savings case
            before paid features appear.
          </p>
        </div>
        <div className="monetizationGrid">
          {monetizationStages.map((item) => (
            <article key={item.stage}>
              <span>{item.stage}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pricingBand" id="pricing" aria-label="Pricing">
        <div className="sectionIntro">
          <p className="sectionKicker">Pricing model</p>
          <h2>Free until the user wants to keep, share, or act.</h2>
          <p>
            The free tier proves the AI studio is useful. Paid tiers unlock the
            moments that have business value: more plans, saved history, guided
            builds, exports, buying lists, and handoff. The builder tier adapts
            to the selected skill level, so beginners see a safer path.
          </p>
        </div>

        {upgradePrompt ? (
          <section className="upgradePrompt" role="status" aria-live="polite">
            <div>
              <span>Upgrade moment</span>
              <h3>{upgradePrompt.title}</h3>
              <p>{upgradePrompt.copy}</p>
              <strong>{upgradePrompt.planHint}</strong>
            </div>
            <button type="button" onClick={() => setUpgradePrompt(null)}>
              Dismiss
            </button>
          </section>
        ) : null}

        <div className="pricingGrid">
          {pricingPlans.map((plan) => {
            const displayPlan =
              plan.id === "builder"
                ? {
                    ...plan,
                    name: getBuilderPlanName(form.skillLevel),
                    description: getBuilderPlanDescription(form.skillLevel),
                    features: getBuilderPlanFeatures(form.skillLevel),
                    action: `Upgrade ${getBuilderPlanName(form.skillLevel).toLowerCase()}`
                  }
                : plan;

            return (
              <article
                className={plan.id === "builder" ? "featured" : ""}
                key={plan.id}
              >
                <span>{displayPlan.name}</span>
                <h3>{displayPlan.price}</h3>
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
              placeholder="Example: My store uses too much electricity after hours..."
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
                Start typing words like energy, pump, leak, dam, freezer,
                greenhouse, door, air quality, or vibration and the studio will
                suggest extra planning inputs.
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
            </div>
            <button
              className="saveProjectButton"
              type="button"
              disabled={!solution || isSavingProject}
              onClick={() => void saveCurrentProject()}
            >
              {isSavingProject ? "Saving project..." : "Save current project"}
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
                <a href="#proposal-export">Preview proposal</a>
                <button
                  type="button"
                  disabled={!solution || isSavingProject}
                  onClick={() => void saveCurrentProject()}
                >
                  {isSavingProject ? "Saving..." : "Save blueprint"}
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
                builderPlanName={getBuilderPlanName(form.skillLevel)}
                generatedTime={generatedTime}
                recommended={recommended}
                solution={solution}
                onBrandingRequest={() =>
                  showUpgradePrompt({
                    title: "Branding belongs in the Consultant plan.",
                    copy:
                      "Client logos, consultant contact details, and installer-ready handoff make the proposal useful for paid work.",
                    planHint:
                      "Recommend Consultant for branded proposals, supplier notes, and client workspaces."
                  })
                }
                onExportRequest={() =>
                  showUpgradePrompt({
                    title: "Proposal export is ready to monetize.",
                    copy:
                      `The user has already seen the blueprint, learning path, simulation, and savings story. Exporting a PDF is the right ${getBuilderPlanName(form.skillLevel)} upgrade.`,
                    planHint:
                      getBuilderUpgradeHint(
                        form.skillLevel,
                        "PDF exports and saved project history"
                      )
                  })
                }
              />

              <TelemetryDashboard solution={solution} recommended={recommended} />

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
        <h2>Start free with planning, then grow into saved projects and exports.</h2>
        <p>
          Future paid plans can add proposal branding, richer diagrams, client-ready
          reports, and supplier handoff links.
        </p>
        <a href="#studio" className="primaryCta">
          Create My First Plan
        </a>
      </section>
    </main>
  );
}
