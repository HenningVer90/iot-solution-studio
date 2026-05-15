"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  DragEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent
} from "react";

type DeviceCategory =
  | "sensor"
  | "controller"
  | "network"
  | "cloud"
  | "interface"
  | "actuator";

type DeviceDefinition = {
  id: string;
  name: string;
  brand?: string;
  category: DeviceCategory;
  icon: string;
  role: string;
  signal: string;
  installNote: string;
  budget: number;
  accent: string;
  stage: number;
  sourceUrl?: string;
};

type PlacedDevice = {
  instanceId: string;
  deviceId: string;
  width: number;
  x: number;
  y: number;
};

type DeviceStyle = CSSProperties & {
  "--device-accent": string;
};

type HardwareOption = {
  provider: string;
  title: string;
  price: string;
  availability: string;
  fit: string;
  href: string;
};

type NodeRedNode = {
  id: string;
  type: string;
  z?: string;
  name?: string;
  wires?: string[][];
  x?: number;
  y?: number;
  [key: string]: unknown;
};

type DeviceLayerId =
  | "sense"
  | "edge"
  | "network"
  | "cloud"
  | "operate"
  | "control";

type DeviceLayer = {
  id: DeviceLayerId;
  label: string;
  copy: string;
  order: number;
};

const deviceLayers: Record<DeviceLayerId, DeviceLayer> = {
  sense: {
    id: "sense",
    label: "Sense",
    copy: "Physical-world inputs: water, air, current, occupancy, vibration.",
    order: 1
  },
  edge: {
    id: "edge",
    label: "Edge",
    copy: "Local controllers and gateways that collect, buffer, or protect signals.",
    order: 2
  },
  network: {
    id: "network",
    label: "Network",
    copy: "Connectivity between site devices, gateways, and the internet.",
    order: 3
  },
  cloud: {
    id: "cloud",
    label: "Cloud",
    copy: "Storage, rules, APIs, and services that make telemetry useful.",
    order: 4
  },
  operate: {
    id: "operate",
    label: "Operate",
    copy: "Dashboards, alerts, and user-facing control room experiences.",
    order: 5
  },
  control: {
    id: "control",
    label: "Control",
    copy: "Careful physical outputs like relays, valves, and actuators.",
    order: 6
  }
};

const deviceLayerOrder = Object.values(deviceLayers).sort(
  (first, second) => first.order - second.order
);

const devicePalette: DeviceDefinition[] = [
  {
    id: "milesight-ws303",
    name: "Milesight WS303 leak sensor",
    brand: "Milesight",
    category: "sensor",
    icon: "MS",
    role: "LoRaWAN mini leak detection sensor for pumps, pipes, tanks, restrooms, and plant rooms.",
    signal: "Leak event, alarm status, battery, LoRaWAN uplink",
    installNote: "Pair with a Milesight gateway or LoRaWAN network server before client deployment.",
    budget: 760,
    accent: "#36b4c7",
    stage: 1,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "milesight-em500-udl",
    name: "Milesight EM500-UDL level sensor",
    brand: "Milesight",
    category: "sensor",
    icon: "UDL",
    role: "Ultrasonic distance and level monitoring for tanks, dams, bins, and reservoirs.",
    signal: "Distance, fill level, low/high threshold, battery",
    installNote: "Use the outdoor mounting guidance and verify measurement range against the site.",
    budget: 2350,
    accent: "#7bd38a",
    stage: 1,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "milesight-am103",
    name: "Milesight AM103 IAQ sensor",
    brand: "Milesight",
    category: "sensor",
    icon: "IAQ",
    role: "LoRaWAN indoor air-quality sensor for temperature, humidity, and CO2-aware spaces.",
    signal: "Indoor air quality, comfort trends, occupancy context",
    installNote: "Place at breathing height and away from vents, windows, and direct sunlight.",
    budget: 1850,
    accent: "#8ed8ff",
    stage: 1,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "milesight-vs121",
    name: "Milesight VS121 occupancy sensor",
    brand: "Milesight",
    category: "sensor",
    icon: "PPL",
    role: "AI workplace occupancy sensor for space usage, energy logic, and utilization planning.",
    signal: "Occupancy count, people presence, utilization trend",
    installNote: "Review privacy expectations and mounting coverage before collecting occupancy data.",
    budget: 4200,
    accent: "#c8b6ff",
    stage: 1,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "milesight-ct10x",
    name: "Milesight CT10x current transformer",
    brand: "Milesight",
    category: "sensor",
    icon: "CT",
    role: "Smart current transformer for circuit monitoring and energy visibility.",
    signal: "Current, circuit runtime, abnormal load trend",
    installNote: "Use a qualified electrician for distribution-board installation.",
    budget: 980,
    accent: "#e3aa2f",
    stage: 1,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "water-level",
    name: "Tank or level sensor",
    category: "sensor",
    icon: "LVL",
    role: "Reads tank, dam, bin, or reservoir level changes.",
    signal: "Level percentage, overflow, low-level threshold",
    installNote: "Use weather-rated mounting and validate readings against manual marks.",
    budget: 650,
    accent: "#61d3a2",
    stage: 1
  },
  {
    id: "leak-rope",
    name: "Leak rope",
    category: "sensor",
    icon: "LEK",
    role: "Detects water along pipes, floors, valves, pumps, and tanks.",
    signal: "Wet or dry event, zone, event duration",
    installNote: "Place around high-risk edges and test with clean water before relying on it.",
    budget: 520,
    accent: "#58c5db",
    stage: 1
  },
  {
    id: "energy-meter",
    name: "Clamp energy meter",
    category: "sensor",
    icon: "kW",
    role: "Measures current draw without cutting into the circuit.",
    signal: "Amps, kW estimate, after-hours load pattern",
    installNote: "Electrical-board work should be handled by a qualified electrician.",
    budget: 920,
    accent: "#d4951f",
    stage: 1
  },
  {
    id: "environment-sensor",
    name: "Climate sensor",
    category: "sensor",
    icon: "ENV",
    role: "Tracks temperature, humidity, air quality, or greenhouse conditions.",
    signal: "Temperature, humidity, CO2/VOC, comfort band",
    installNote: "Keep away from direct sun, vents, and wet splash zones.",
    budget: 380,
    accent: "#74b6ff",
    stage: 1
  },
  {
    id: "vibration-sensor",
    name: "Vibration sensor",
    category: "sensor",
    icon: "VIB",
    role: "Monitors pumps, motors, conveyors, compressors, and moving assets.",
    signal: "Vibration pattern, runtime, abnormal movement",
    installNote: "Mount firmly to the machine body and baseline normal operation first.",
    budget: 740,
    accent: "#f0a56b",
    stage: 1
  },
  {
    id: "occupancy-sensor",
    name: "Occupancy sensor",
    category: "sensor",
    icon: "OCC",
    role: "Adds people or motion context to energy, access, and safety decisions.",
    signal: "Presence, motion count, after-hours activity",
    installNote: "Avoid private areas and document how occupancy data is used.",
    budget: 340,
    accent: "#b6d47a",
    stage: 1
  },
  {
    id: "milesight-uc300",
    name: "Milesight UC300 IoT controller",
    brand: "Milesight",
    category: "controller",
    icon: "UC",
    role: "LoRaWAN and 4G IoT controller for industrial I/O, Modbus, and field automation.",
    signal: "Input states, output commands, controller health, Modbus values",
    installNote: "Keep automation rules conservative until monitoring and manual overrides are proven.",
    budget: 3300,
    accent: "#6fa0ff",
    stage: 2,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "esp32-node",
    name: "ESP32 sensor node",
    category: "controller",
    icon: "MCU",
    role: "Beginner-friendly controller for local sensor collection and prototyping.",
    signal: "Sensor readings, simple rules, local status",
    installNote: "Use an enclosure and safe power supply before field deployment.",
    budget: 280,
    accent: "#6fa0ff",
    stage: 2
  },
  {
    id: "industrial-gateway",
    name: "Edge gateway",
    category: "controller",
    icon: "GW",
    role: "Aggregates devices, buffers data, and separates experiments from critical controls.",
    signal: "Device health, local queue, edge rule status",
    installNote: "Prefer this when multiple sensors, weak internet, or uptime matter.",
    budget: 1800,
    accent: "#78909c",
    stage: 2
  },
  {
    id: "milesight-uc51x",
    name: "Milesight UC51x valve controller",
    brand: "Milesight",
    category: "actuator",
    icon: "UCV",
    role: "LoRaWAN solenoid-valve controller for irrigation, leak response, and water control.",
    signal: "Valve command, control state, battery, manual override",
    installNote: "Use fail-safe logic and physical bypass before controlling real water flow.",
    budget: 2450,
    accent: "#ffbd70",
    stage: 6,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "relay-module",
    name: "Relay controller",
    category: "actuator",
    icon: "RLY",
    role: "Switches non-critical loads or triggers safe automation.",
    signal: "Command state, lockout status, manual override",
    installNote: "Do not automate critical equipment until monitoring is proven and reviewed.",
    budget: 430,
    accent: "#ff9b8c",
    stage: 6
  },
  {
    id: "shutoff-valve",
    name: "Motorized valve",
    category: "actuator",
    icon: "VAL",
    role: "Closes water or process lines after a confirmed leak or overflow event.",
    signal: "Open or closed state, fail-safe status",
    installNote: "Keep a manual bypass and test failure modes before unattended use.",
    budget: 1450,
    accent: "#ffbd70",
    stage: 6
  },
  {
    id: "milesight-ug65",
    name: "Milesight UG65 indoor gateway",
    brand: "Milesight",
    category: "network",
    icon: "UG",
    role: "Indoor LoRaWAN gateway for smart buildings, offices, retail, and controlled spaces.",
    signal: "LoRaWAN packets, gateway health, network server forwarding",
    installNote: "Use PoE where possible and test coverage from the final mounting location.",
    budget: 5200,
    accent: "#78d2ff",
    stage: 3,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "milesight-ug67",
    name: "Milesight UG67 outdoor gateway",
    brand: "Milesight",
    category: "network",
    icon: "UG67",
    role: "Outdoor LoRaWAN gateway for farms, estates, campuses, tanks, and remote sensor coverage.",
    signal: "Wide-area LoRaWAN packets, gateway health, backhaul state",
    installNote: "Plan antenna height, weather exposure, lightning protection, and backhaul power.",
    budget: 7800,
    accent: "#9b8cff",
    stage: 3,
    sourceUrl: "https://www.milesight.com/iot/"
  },
  {
    id: "wifi-router",
    name: "Wi-Fi bridge",
    category: "network",
    icon: "Wi",
    role: "Connects nearby indoor devices to the internet.",
    signal: "Signal strength, connected devices, outage state",
    installNote: "Use only where power and signal are reliable enough for the use case.",
    budget: 520,
    accent: "#8ed8ff",
    stage: 3
  },
  {
    id: "lorawan-gateway",
    name: "LoRaWAN gateway",
    category: "network",
    icon: "LoRa",
    role: "Connects low-power sensors across farms, yards, buildings, and remote zones.",
    signal: "Packet count, RSSI, device join status",
    installNote: "Best for small telemetry packets, not cameras or high-frequency data.",
    budget: 2100,
    accent: "#9b8cff",
    stage: 3
  },
  {
    id: "lte-router",
    name: "LTE router",
    category: "network",
    icon: "LTE",
    role: "Keeps remote sites online when fixed internet is weak or unavailable.",
    signal: "Cell signal, data usage, failover state",
    installNote: "Check monthly data costs and outdoor antenna placement.",
    budget: 1250,
    accent: "#4dd0a5",
    stage: 3
  },
  {
    id: "iot-cloud",
    name: "IoT cloud registry",
    category: "cloud",
    icon: "API",
    role: "Receives telemetry, manages device identity, and exposes APIs.",
    signal: "Device messages, certificates, online state",
    installNote: "Start with least-privilege keys and separate test devices from production.",
    budget: 250,
    accent: "#a8d8f0",
    stage: 4
  },
  {
    id: "rules-engine",
    name: "Rules engine",
    category: "cloud",
    icon: "IF",
    role: "Turns readings into alerts, automations, and escalation workflows.",
    signal: "Threshold hit, rule fired, escalation state",
    installNote: "Tune thresholds slowly so alerts stay useful instead of noisy.",
    budget: 180,
    accent: "#f5ce6a",
    stage: 4
  },
  {
    id: "timeseries-db",
    name: "Time-series database",
    category: "cloud",
    icon: "DB",
    role: "Stores sensor readings for trends, reporting, and cost-saving proof.",
    signal: "Historical readings, trend windows, anomaly baseline",
    installNote: "Define retention before collecting more data than the user needs.",
    budget: 300,
    accent: "#97c977",
    stage: 4
  },
  {
    id: "operations-dashboard",
    name: "Operations dashboard",
    category: "interface",
    icon: "UI",
    role: "Shows live status, trends, alerts, and actions for the operator.",
    signal: "KPIs, device states, alerts, historical charts",
    installNote: "Design for decisions: what is wrong, where, and what to do next.",
    budget: 900,
    accent: "#ffb4a9",
    stage: 5
  },
  {
    id: "mobile-alerts",
    name: "Mobile alerts",
    category: "interface",
    icon: "SMS",
    role: "Notifies the right person when a rule needs attention.",
    signal: "Alert, severity, acknowledgement, escalation",
    installNote: "Add quiet hours and escalation rules before sending alerts to clients.",
    budget: 220,
    accent: "#ffffff",
    stage: 5
  }
];

const starterKitIds = [
  "environment-sensor",
  "esp32-node",
  "wifi-router",
  "iot-cloud",
  "rules-engine",
  "operations-dashboard"
];

const configurationStorageKey = "iot-solution-studio.configuration.v1";
const flowFuseEditorUrl = process.env.NEXT_PUBLIC_FLOWFUSE_EDITOR_URL || "";

const categorySearchTerms: Record<DeviceCategory, string> = {
  actuator: "industrial relay valve actuator",
  cloud: "IoT cloud telemetry platform",
  controller: "ESP32 industrial IoT gateway controller",
  interface: "IoT dashboard alert software",
  network: "IoT LoRaWAN LTE Wi-Fi gateway",
  sensor: "industrial IoT sensor module"
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    currency: "ZAR",
    maximumFractionDigits: 0,
    style: "currency"
  }).format(value);
}

function getDevice(deviceId: string) {
  return devicePalette.find((device) => device.id === deviceId) || null;
}

function getDeviceLayer(device: DeviceDefinition) {
  if (device.category === "sensor") {
    return deviceLayers.sense;
  }

  if (device.category === "controller") {
    return device.role.toLowerCase().includes("valve") ||
      device.role.toLowerCase().includes("relay")
      ? deviceLayers.control
      : deviceLayers.edge;
  }

  if (device.category === "network") {
    return deviceLayers.network;
  }

  if (device.category === "cloud") {
    return deviceLayers.cloud;
  }

  if (device.category === "actuator") {
    return deviceLayers.control;
  }

  return deviceLayers.operate;
}

function getLayeredPalette(layerId: DeviceLayerId) {
  return devicePalette.filter((device) => getDeviceLayer(device).id === layerId);
}

function getIndefiniteArticle(value: string) {
  return /^[aeiou]/i.test(value) ? "an" : "a";
}

function buildNodeRedId(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (Math.imul(31, hash) + seed.charCodeAt(index)) >>> 0;
  }

  return hash.toString(16).padStart(8, "0");
}

function buildNodeRedFunction(device: DeviceDefinition, layer: DeviceLayer, index: number) {
  const event = {
    deviceId: device.id,
    name: device.name,
    layer: layer.label,
    role: device.role,
    signal: device.signal,
    installNote: device.installNote,
    topic: `iot-studio/${layer.id}/${device.id}`,
    sequence: index + 1
  };

  return [
    `const event = ${JSON.stringify(event, null, 2)};`,
    "const currentPayload = typeof msg.payload === \"object\" && msg.payload !== null ? msg.payload : {};",
    "const previousStack = Array.isArray(currentPayload.generatedStack) ? currentPayload.generatedStack : [];",
    "msg.topic = event.topic;",
    "msg.payload = {",
    "  ...currentPayload,",
    "  lastDevice: event,",
    "  generatedStack: previousStack.concat(event),",
    "  source: \"IoT Solution Studio FlowFuse starter\"",
    "};",
    "return msg;"
  ].join("\n");
}

function buildNodeRedFlow(placements: PlacedDevice[]) {
  const orderedDevices = getOrderedPlacements(placements).flatMap((placement) => {
    const device = getDevice(placement.deviceId);

    return device ? [{ device, placement }] : [];
  });
  const flowId = buildNodeRedId(`iot-studio-flow-${orderedDevices.length}`);
  const injectId = buildNodeRedId(`${flowId}-inject`);
  const debugId = buildNodeRedId(`${flowId}-debug`);
  const functionNodeIds = orderedDevices.map(({ placement }, index) =>
    buildNodeRedId(`${placement.instanceId}-${index}`)
  );
  const lastPlacement = orderedDevices.at(-1)?.placement;
  const flowNodes: NodeRedNode[] = [
    {
      id: flowId,
      type: "tab",
      label: "IoT Studio FlowFuse starter",
      disabled: false,
      info:
        "Generated from IoT Solution Studio. Import this JSON into the FlowFuse editor as a starter telemetry flow, then replace simulated payloads with real MQTT/HTTP/device nodes."
    },
    {
      id: buildNodeRedId(`${flowId}-comment`),
      type: "comment",
      z: flowId,
      name: "Generated for FlowFuse from IoT Solution Studio",
      info:
        "This FlowFuse-ready starter mirrors the planned device stack. It is intentionally safe: it simulates telemetry and does not trigger physical outputs until you replace nodes deliberately.",
      x: 250,
      y: 60,
      wires: []
    },
    {
      id: injectId,
      type: "inject",
      z: flowId,
      name: "Simulate telemetry input",
      props: [
        { p: "payload" },
        { p: "topic", vt: "str" }
      ],
      repeat: "",
      crontab: "",
      once: false,
      onceDelay: 0.1,
      topic: "iot-studio/simulated-telemetry",
      payload: JSON.stringify({
        generatedAt: new Date().toISOString(),
        source: "IoT Solution Studio FlowFuse starter",
        deviceCount: orderedDevices.length
      }),
      payloadType: "json",
      x: 140,
      y: 150,
      wires: [[functionNodeIds[0] || debugId]]
    }
  ];

  orderedDevices.forEach(({ device, placement }, index) => {
    const layer = getDeviceLayer(device);

    flowNodes.push({
      id: functionNodeIds[index],
      type: "function",
      z: flowId,
      name: `${index + 1}. ${layer.label}: ${device.name}`,
      func: buildNodeRedFunction(device, layer, index),
      outputs: 1,
      timeout: 0,
      noerr: 0,
      initialize: "",
      finalize: "",
      libs: [],
      x: Math.round(160 + placement.x * 10),
      y: Math.round(80 + placement.y * 6),
      wires: [[functionNodeIds[index + 1] || debugId]]
    });
  });

  flowNodes.push({
    id: debugId,
    type: "debug",
    z: flowId,
    name: "View generated IoT stack",
    active: true,
    tosidebar: true,
    console: false,
    tostatus: false,
    complete: "payload",
    targetType: "msg",
    statusVal: "",
    statusType: "auto",
    x: lastPlacement ? Math.round(400 + lastPlacement.x * 10) : 380,
    y: lastPlacement ? Math.round(80 + lastPlacement.y * 6) : 150,
    wires: []
  });

  return flowNodes;
}

function isPlacedDevice(value: unknown): value is PlacedDevice {
  if (!value || typeof value !== "object") {
    return false;
  }

  const placement = value as Partial<PlacedDevice>;

  return (
    typeof placement.instanceId === "string" &&
    typeof placement.deviceId === "string" &&
    typeof placement.width === "number" &&
    typeof placement.x === "number" &&
    typeof placement.y === "number" &&
    Boolean(getDevice(placement.deviceId))
  );
}

function getPlacedDeviceStyle(device: DeviceDefinition, placement: PlacedDevice) {
  return {
    "--device-accent": device.accent,
    left: `${placement.x}%`,
    top: `${placement.y}%`,
    width: `${placement.width}px`
  } as DeviceStyle;
}

function getDefaultWidgetWidth(device: DeviceDefinition) {
  if (device.category === "interface" || device.category === "cloud") {
    return 176;
  }

  if (device.category === "network" || device.category === "controller") {
    return 162;
  }

  return 148;
}

function buildSupplierSearchUrl(provider: string, query: string) {
  const encodedQuery = encodeURIComponent(query);
  const plusQuery = encodedQuery.replace(/%20/g, "+");

  if (provider === "Milesight") {
    return `https://www.milesight.com/iot/?search=${encodedQuery}`;
  }

  if (provider === "Communica") {
    return `https://www.communica.co.za/search?q=${encodedQuery}`;
  }

  if (provider === "Mantech") {
    return `https://www.mantech.co.za/Stock.aspx?Query=${plusQuery}and`;
  }

  if (provider === "PiShop") {
    return `https://www.pishop.co.za/store/index.php?rt=product/search&keyword=${encodedQuery}`;
  }

  if (provider === "Mouser") {
    return `https://www.mouser.com/c/?q=${encodedQuery}`;
  }

  if (provider === "DigiKey") {
    return `https://www.digikey.com/en/products?keywords=${encodedQuery}`;
  }

  if (provider === "RS") {
    return `https://za.rs-online.com/web/c/?searchTerm=${encodedQuery}`;
  }

  return `https://octopart.com/search?q=${encodedQuery}`;
}

function buildHardwareOptions(device: DeviceDefinition): HardwareOption[] {
  const query = `${device.name} ${categorySearchTerms[device.category]}`;

  return [
    {
      provider: "RS South Africa",
      title: "Local industrial supplier check",
      price: `${formatCurrency(Math.round(device.budget * 0.95))} - ${formatCurrency(
        Math.round(device.budget * 1.55)
      )}`,
      availability: "Useful for South African procurement, installer-friendly parts, and later eProcurement/PunchOut workflows.",
      fit:
        "Best local first stop for industrial components, enclosures, relays, networking, and installation consumables.",
      href: buildSupplierSearchUrl("RS", query)
    },
    {
      provider: "Communica",
      title: "SA electronics and maker-supply search",
      price: `${formatCurrency(Math.round(device.budget * 0.75))} - ${formatCurrency(
        Math.round(device.budget * 1.35)
      )}`,
      availability: "Good South African stock check for sensors, IoT modules, prototyping boards, tools, and accessories.",
      fit:
        "Useful for early prototypes and education-friendly kits before the buyer commits to industrial hardware.",
      href: buildSupplierSearchUrl("Communica", query)
    },
    {
      provider: "Mantech",
      title: "SA industrial and electronics stock search",
      price: `${formatCurrency(Math.round(device.budget * 0.8))} - ${formatCurrency(
        Math.round(device.budget * 1.45)
      )}`,
      availability: "Good for components, test gear, relays, sensors, automation accessories, and installer consumables.",
      fit:
        "Useful when the solution needs practical field parts rather than only branded IoT devices.",
      href: buildSupplierSearchUrl("Mantech", query)
    },
    {
      provider: "PiShop",
      title: "SA Raspberry Pi and edge-compute search",
      price: `${formatCurrency(Math.round(device.budget * 0.7))} - ${formatCurrency(
        Math.round(device.budget * 1.3)
      )}`,
      availability: "Useful for Raspberry Pi, ESP32, prototyping, gateways, displays, and learning-friendly kits.",
      fit:
        "Best for builder-grade edge compute and proof-of-concept materials before a rugged industrial version.",
      href: buildSupplierSearchUrl("PiShop", query)
    },
    ...(device.brand === "Milesight"
      ? [
          {
            provider: "Milesight official",
            title: "Official product fit and datasheet path",
            price: "Product fit, not a live SA price",
            availability: "Best for product fit, datasheets, gateways, cloud platform setup, and partner sourcing.",
            fit:
              "Use this to confirm the device family, then compare actual South African pricing through local suppliers or distributors.",
            href: device.sourceUrl || buildSupplierSearchUrl("Milesight", query)
          }
        ]
      : []),
    {
      provider: "Nexar / Octopart",
      title: "Compare authorized distributor offers",
      price: `${formatCurrency(Math.round(device.budget * 0.8))} - ${formatCurrency(
        Math.round(device.budget * 1.35)
      )}`,
      availability: "Best live multi-supplier fit once API keys are connected.",
      fit:
        "Recommended first API because it can compare pricing, stock, lifecycle, and technical data across multiple distributors.",
      href: buildSupplierSearchUrl("Octopart", query)
    },
    {
      provider: "Mouser",
      title: "Direct catalog search and price breaks",
      price: `${formatCurrency(Math.round(device.budget * 0.9))} - ${formatCurrency(
        Math.round(device.budget * 1.4)
      )}`,
      availability: "Good for detailed part data, stock, images, datasheets, and price breaks.",
      fit:
        "Strong second integration for exact component search when users want a single distributor path.",
      href: buildSupplierSearchUrl("Mouser", query)
    },
    {
      provider: "DigiKey",
      title: "Direct product, price, and availability lookup",
      price: `${formatCurrency(Math.round(device.budget * 0.85))} - ${formatCurrency(
        Math.round(device.budget * 1.45)
      )}`,
      availability: "Good for product information, real-time price/availability, and later ordering workflows.",
      fit:
        "Useful when we want purchasing automation after the planning experience proves value.",
      href: buildSupplierSearchUrl("DigiKey", query)
    }
  ];
}

function buildInstanceId(deviceId: string) {
  return `${deviceId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildStarterKit() {
  return starterKitIds.map((deviceId, index) => ({
    deviceId,
    instanceId: buildInstanceId(deviceId),
    width: getDefaultWidgetWidth(getDevice(deviceId) || devicePalette[0]),
    x: 12 + index * 15,
    y: index % 2 === 0 ? 42 : 62
  }));
}

function getOrderedPlacements(placements: PlacedDevice[]) {
  return [...placements].sort((first, second) => {
    const firstDevice = getDevice(first.deviceId);
    const secondDevice = getDevice(second.deviceId);

    return (
      (firstDevice?.stage || 0) - (secondDevice?.stage || 0) ||
      first.x - second.x
    );
  });
}

function getInitialPlacedDevices() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedConfiguration = localStorage.getItem(configurationStorageKey);

    if (!savedConfiguration) {
      return [];
    }

    const parsed = JSON.parse(savedConfiguration) as unknown;

    return Array.isArray(parsed) ? parsed.filter(isPlacedDevice).slice(0, 40) : [];
  } catch {
    return [];
  }
}

function shouldOpenInWorkspaceMode() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.location.pathname === "/configurations" ||
    new URLSearchParams(window.location.search).get("configuratorWindow") === "1"
  );
}

export function DeviceConfigurator() {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const [placedDevices, setPlacedDevices] =
    useState<PlacedDevice[]>(getInitialPlacedDevices);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [dragPayload, setDragPayload] = useState<string | null>(null);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(shouldOpenInWorkspaceMode);
  const [sourcingDeviceId, setSourcingDeviceId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const selectedPlacement =
    placedDevices.find((placement) => placement.instanceId === selectedInstanceId) ||
    null;
  const selectedDevice = selectedPlacement ? getDevice(selectedPlacement.deviceId) : null;
  const sourcingDevice = sourcingDeviceId ? getDevice(sourcingDeviceId) : null;
  const hardwareOptions = sourcingDevice ? buildHardwareOptions(sourcingDevice) : [];
  const orderedPlacements = getOrderedPlacements(placedDevices);
  const totalEstimate = placedDevices.reduce((total, placement) => {
    const device = getDevice(placement.deviceId);

    return total + (device?.budget || 0);
  }, 0);
  const presentLayers = new Set(
    placedDevices
      .map((placement) => {
        const device = getDevice(placement.deviceId);

        return device ? getDeviceLayer(device).id : null;
      })
      .filter((layerId): layerId is DeviceLayerId => Boolean(layerId))
  );
  const readiness = Math.round((presentLayers.size / deviceLayerOrder.length) * 100);
  const missingLayers = deviceLayerOrder.filter(
    (layer) => !presentLayers.has(layer.id)
  );
  const statusNotes =
    missingLayers.length > 0
      ? missingLayers
          .slice(0, 3)
          .map((layer) => {
            const label = layer.label.toLowerCase();

            return `Add ${getIndefiniteArticle(label)} ${label} widget to complete the stack.`;
          })
      : [
          "This configuration has sensing, edge, network, cloud, operator, and control coverage.",
          "Review installation safety, local regulations, and supplier availability before buying."
        ];
  const flowFuseMilestones = [
    {
      label: "Canvas started",
      done: placedDevices.length > 0,
      detail:
        placedDevices.length > 0
          ? `${placedDevices.length} widget${placedDevices.length === 1 ? "" : "s"} placed`
          : "Add at least one widget"
    },
    {
      label: "Layer coverage",
      done: missingLayers.length === 0,
      detail:
        missingLayers.length === 0
          ? "All IoT layers represented"
          : `${presentLayers.size}/${deviceLayerOrder.length} layers covered`
    },
    {
      label: "Migration package",
      done: placedDevices.length > 0,
      detail:
        placedDevices.length > 0
          ? "FlowFuse import can be copied"
          : "Needs a canvas build first"
    },
    {
      label: "Workspace link",
      done: Boolean(flowFuseEditorUrl),
      detail: flowFuseEditorUrl
        ? "FlowFuse URL configured"
        : "Set NEXT_PUBLIC_FLOWFUSE_EDITOR_URL later"
    }
  ];
  const flowFuseCompletion = Math.round(
    (flowFuseMilestones.filter((milestone) => milestone.done).length /
      flowFuseMilestones.length) *
      100
  );

  useEffect(() => {
    try {
      localStorage.setItem(configurationStorageKey, JSON.stringify(placedDevices));
    } catch {
      console.warn("Configuration could not be saved locally.");
    }
  }, [placedDevices]);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }

    window.setTimeout(() => {
      document
        .getElementById("configurations")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [isFullscreen]);

  useEffect(() => {
    return () => {
      resizeCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsFullscreen(false);
        setSourcingDeviceId(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  function addDevice(deviceId: string, position?: { x: number; y: number }) {
    const device = getDevice(deviceId);

    if (!device) {
      return;
    }

    const nextPlacement = {
      deviceId,
      instanceId: buildInstanceId(deviceId),
      width: getDefaultWidgetWidth(device),
      x: position?.x ?? clamp(10 + device.stage * 12, 10, 84),
      y: position?.y ?? clamp(26 + placedDevices.length * 9, 24, 82)
    };

    setPlacedDevices((current) => [...current, nextPlacement]);
    setSelectedInstanceId(nextPlacement.instanceId);
    setCopyStatus(null);
  }

  function moveDevice(instanceId: string, position: { x: number; y: number }) {
    setPlacedDevices((current) =>
      current.map((placement) =>
        placement.instanceId === instanceId
          ? { ...placement, x: position.x, y: position.y }
          : placement
      )
    );
    setSelectedInstanceId(instanceId);
    setCopyStatus(null);
  }

  function removeDevice(instanceId: string) {
    setPlacedDevices((current) =>
      current.filter((placement) => placement.instanceId !== instanceId)
    );
    setSelectedInstanceId((current) => (current === instanceId ? null : current));
    setCopyStatus(null);
  }

  function loadStarterKit() {
    const starterDevices = buildStarterKit();

    setPlacedDevices(starterDevices);
    setSelectedInstanceId(starterDevices[0]?.instanceId || null);
    setCopyStatus("Loaded a balanced starter configuration.");
  }

  function handlePaletteDragStart(
    event: DragEvent<HTMLElement>,
    deviceId: string
  ) {
    const payload = `device:${deviceId}`;

    event.dataTransfer.setData("text/plain", payload);
    event.dataTransfer.effectAllowed = "copy";
    setDragPayload(payload);
  }

  function handlePlacementDragStart(
    event: DragEvent<HTMLElement>,
    instanceId: string
  ) {
    const payload = `placement:${instanceId}`;

    event.dataTransfer.setData("text/plain", payload);
    event.dataTransfer.effectAllowed = "move";
    setDragPayload(payload);
  }

  function resizeDevice(instanceId: string, width: number) {
    setPlacedDevices((current) =>
      current.map((placement) =>
        placement.instanceId === instanceId
          ? { ...placement, width: clamp(width, 118, 286) }
          : placement
      )
    );
  }

  function handleResizeStart(
    event: ReactPointerEvent<HTMLSpanElement>,
    placement: PlacedDevice
  ) {
    event.preventDefault();
    event.stopPropagation();
    setSelectedInstanceId(placement.instanceId);
    resizeCleanupRef.current?.();

    const startX = event.clientX;
    const startWidth = placement.width;

    function handlePointerMove(moveEvent: PointerEvent) {
      resizeDevice(placement.instanceId, startWidth + moveEvent.clientX - startX);
    }

    function handlePointerUp() {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      resizeCleanupRef.current = null;
    }

    resizeCleanupRef.current = handlePointerUp;
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }

  function handlePlacementKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
    placement: PlacedDevice
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedInstanceId(placement.instanceId);
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removeDevice(placement.instanceId);
    }

    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      resizeDevice(placement.instanceId, placement.width + 16);
    }

    if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      resizeDevice(placement.instanceId, placement.width - 16);
    }
  }

  function openSourcingPanel(deviceId: string, instanceId?: string) {
    if (instanceId) {
      setSelectedInstanceId(instanceId);
    }

    setSourcingDeviceId(deviceId);
    setCopyStatus("Opened hardware sourcing options for the selected widget.");
  }

  function openWorkspaceWindow() {
    if (typeof window === "undefined") {
      setIsFullscreen(true);

      return;
    }

    const url = new URL("/configurations", window.location.origin);

    url.hash = "configurations";

    const popup = window.open(
      url.toString(),
      "iot-solution-studio-configurations",
      "popup=yes,width=1500,height=960,left=80,top=40,resizable=yes,scrollbars=yes"
    );

    if (popup) {
      popup.focus();
      setCopyStatus("Opened the configuration workspace in a new browser window.");

      return;
    }

    setIsFullscreen(true);
    setCopyStatus(
      "Your browser blocked the new window, so the workspace opened fullscreen here."
    );
  }

  function getDropPosition(event: DragEvent<HTMLDivElement>) {
    const bounds = canvasRef.current?.getBoundingClientRect();

    if (!bounds) {
      return { x: 50, y: 50 };
    }

    return {
      x: clamp(((event.clientX - bounds.left) / bounds.width) * 100, 7, 88),
      y: clamp(((event.clientY - bounds.top) / bounds.height) * 100, 16, 86)
    };
  }

  function handleCanvasDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const payload = event.dataTransfer.getData("text/plain") || dragPayload;
    const position = getDropPosition(event);

    if (payload?.startsWith("device:")) {
      addDevice(payload.replace("device:", ""), position);
    }

    if (payload?.startsWith("placement:")) {
      moveDevice(payload.replace("placement:", ""), position);
    }

    setIsDropTarget(false);
    setDragPayload(null);
  }

  async function copyConfigurationBrief() {
    if (placedDevices.length === 0) {
      setCopyStatus("Add at least one device before copying a brief.");

      return;
    }

    const deviceLines = orderedPlacements.map((placement, index) => {
      const device = getDevice(placement.deviceId);

      return device
        ? `${index + 1}. ${device.name} (${getDeviceLayer(device).label}) - ${device.role}`
        : `${index + 1}. Unknown device`;
    });
    const brief = [
      "IoT configuration brief",
      "",
      ...deviceLines,
      "",
      `Prototype device estimate: ${formatCurrency(totalEstimate)}`,
      `Stack readiness: ${readiness}%`,
      `FlowFuse migration readiness: ${flowFuseCompletion}%`,
      "Next checks:",
      ...statusNotes.map((note) => `- ${note}`)
    ].join("\n");

    try {
      await navigator.clipboard.writeText(brief);
      setCopyStatus("Configuration brief copied.");
    } catch {
      setCopyStatus("Clipboard is unavailable in this browser.");
    }
  }

  function openFlowFuseWorkspace() {
    if (typeof window === "undefined") {
      return false;
    }

    const targetUrl = flowFuseEditorUrl || "https://app.flowfuse.com/";
    const popup = window.open(targetUrl, "_blank", "noopener,noreferrer");

    if (!popup) {
      setCopyStatus(
        "Your browser blocked the FlowFuse window. Use the FlowFuse button again or allow popups for this site."
      );

      return false;
    }

    popup.focus();
    setCopyStatus(
      flowFuseEditorUrl
        ? "Opened the configured FlowFuse workspace."
        : "Opened FlowFuse Cloud. Add NEXT_PUBLIC_FLOWFUSE_EDITOR_URL later to connect a specific workspace."
    );

    return true;
  }

  async function prepareFlowFuseMigration(openWorkspace = false) {
    if (placedDevices.length === 0) {
      setCopyStatus("Add at least one device before preparing a FlowFuse migration.");

      return;
    }

    const openedWorkspace = openWorkspace ? openFlowFuseWorkspace() : false;
    const flowFuseFlow = JSON.stringify(buildNodeRedFlow(placedDevices), null, 2);

    try {
      await navigator.clipboard.writeText(flowFuseFlow);
      setCopyStatus(
        openedWorkspace
          ? "FlowFuse migration copied. In FlowFuse, use Import > Clipboard, then replace simulated nodes with real MQTT, HTTP, or device nodes."
          : "FlowFuse migration copied. Open FlowFuse, use Import > Clipboard, then replace simulated nodes with real MQTT, HTTP, or device nodes."
      );
    } catch {
      setCopyStatus("Clipboard is unavailable in this browser.");
    }
  }

  return (
    <section
      className={`configuratorBand${isFullscreen ? " isFullscreen" : ""}`}
      id="configurations"
    >
      <div className="configuratorIntro">
        <div>
          <p className="sectionKicker">Configurations</p>
          <h2>Drag devices into a working IoT stack.</h2>
          <p>
            Build your own solution before asking the AI for a blueprint. Pick
            sensors, controllers, connectivity, cloud services, dashboards, and
            safe actuators, then review the stack for missing pieces. Double-click
            a placed widget to compare hardware sourcing paths.
          </p>
        </div>
        <div className="configuratorActions">
          <button type="button" onClick={openWorkspaceWindow}>
            Open workspace window
          </button>
          <button
            type="button"
            aria-pressed={isFullscreen}
            onClick={() => setIsFullscreen((current) => !current)}
          >
            {isFullscreen ? "Exit fullscreen" : "Open fullscreen"}
          </button>
          <button type="button" onClick={loadStarterKit}>
            Load starter kit
          </button>
          <button
            type="button"
            onClick={() => {
              setPlacedDevices([]);
              setSelectedInstanceId(null);
              setCopyStatus("Canvas cleared.");
            }}
          >
            Clear canvas
          </button>
          <button type="button" onClick={() => void copyConfigurationBrief()}>
            Copy build brief
          </button>
          <button type="button" onClick={() => void prepareFlowFuseMigration(true)}>
            Migrate to FlowFuse
          </button>
        </div>
      </div>

      <div className="configuratorShell">
        <aside className="devicePalette" aria-label="IoT device palette">
          <div>
            <h3>Device palette</h3>
            <p>Drag a card to the canvas or use Add for touch screens.</p>
          </div>

          {deviceLayerOrder.map((layer) => (
            <section className="paletteGroup" key={layer.id}>
              <div>
                <span>{layer.label}</span>
                <small>{layer.copy}</small>
              </div>
              <div className="paletteDeviceList">
                {getLayeredPalette(layer.id)
                  .map((device) => (
                    <article
                      className="deviceCard"
                      draggable
                      key={device.id}
                      onDragEnd={() => setDragPayload(null)}
                      onDragStart={(event) => handlePaletteDragStart(event, device.id)}
                      style={{ "--device-accent": device.accent } as DeviceStyle}
                    >
                      <strong>
                        <span>{device.icon}</span>
                        {device.name}
                      </strong>
                      <p>{device.role}</p>
                      <small className="deviceBrand">
                        {device.brand
                          ? `${device.brand} product`
                          : `${getDeviceLayer(device).label} layer`}
                      </small>
                      <button type="button" onClick={() => addDevice(device.id)}>
                        Add
                      </button>
                    </article>
                  ))}
              </div>
            </section>
          ))}
        </aside>

        <div
          className={`configurationCanvas${isDropTarget ? " isDropTarget" : ""}`}
          onDragLeave={() => setIsDropTarget(false)}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = dragPayload?.startsWith("placement:")
              ? "move"
              : "copy";

            if (!isDropTarget) {
              setIsDropTarget(true);
            }
          }}
          onDrop={handleCanvasDrop}
          ref={canvasRef}
          role="application"
          aria-label="IoT configuration canvas"
        >
          <div className="canvasGrid" aria-hidden="true" />

          <svg
            className="configurationLinks"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {orderedPlacements.slice(0, -1).map((placement, index) => {
              const nextPlacement = orderedPlacements[index + 1];
              const path = `M ${placement.x.toFixed(2)} ${placement.y.toFixed(
                2
              )} L ${nextPlacement.x.toFixed(2)} ${nextPlacement.y.toFixed(2)}`;

              return (
                <g
                  key={`${placement.instanceId}-${nextPlacement.instanceId}`}
                >
                  <path className="configurationLinkPath" d={path} />
                  <circle className="configurationFlowPulse" r="1.15">
                    <animateMotion
                      begin={`${index * 0.35}s`}
                      dur="2.9s"
                      path={path}
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle className="configurationFlowPulse secondary" r="0.72">
                    <animateMotion
                      begin={`${index * 0.35 + 1.2}s`}
                      dur="2.9s"
                      path={path}
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {placedDevices.length === 0 ? (
            <div className="canvasEmptyState">
              <strong>Drop IoT devices here</strong>
              <p>
                Start with a sensor, add edge control, connect it to the cloud,
                then give the operator a dashboard or alert.
              </p>
            </div>
          ) : null}

          {placedDevices.map((placement, index) => {
            const device = getDevice(placement.deviceId);

            if (!device) {
              return null;
            }

            return (
              <div
                aria-label={`${device.name}. Double-click for hardware options. Press plus or minus to resize.`}
                className={`placedDevice${
                  placement.instanceId === selectedInstanceId ? " isSelected" : ""
                }`}
                draggable
                key={placement.instanceId}
                onClick={() => setSelectedInstanceId(placement.instanceId)}
                onDoubleClick={() => openSourcingPanel(device.id, placement.instanceId)}
                onDragEnd={() => setDragPayload(null)}
                onDragStart={(event) =>
                  handlePlacementDragStart(event, placement.instanceId)
                }
                onKeyDown={(event) => handlePlacementKeyDown(event, placement)}
                role="button"
                style={getPlacedDeviceStyle(device, placement)}
                tabIndex={0}
              >
                <span className="placedDeviceNumber">{index + 1}</span>
                <strong>{device.name}</strong>
                <small>
                  {device.brand
                    ? `${device.brand} ${getDeviceLayer(device).label.toLowerCase()} layer`
                    : `${getDeviceLayer(device).label} layer`}
                </small>
                <span
                  className="resizeHandle"
                  aria-hidden="true"
                  onPointerDown={(event) => handleResizeStart(event, placement)}
                />
              </div>
            );
          })}
        </div>

        <aside className="configurationInspector" aria-label="Configuration inspector">
          <div
            className="readinessGauge"
            style={
              { "--readiness": `${readiness}%` } as CSSProperties & {
                "--readiness": string;
              }
            }
          >
            <span>{readiness}%</span>
            <p>Stack readiness</p>
          </div>

          <div className="configurationStats">
            <article>
              <strong>{placedDevices.length}</strong>
              <span>Devices placed</span>
            </article>
            <article>
              <strong>{formatCurrency(totalEstimate)}</strong>
              <span>Prototype estimate</span>
            </article>
          </div>

          {selectedDevice && selectedPlacement ? (
            <section className="deviceInspectorCard">
              <span>{getDeviceLayer(selectedDevice).label} layer</span>
              <h3>{selectedDevice.name}</h3>
              <p>{selectedDevice.role}</p>
              <dl>
                <div>
                  <dt>Signal</dt>
                  <dd>{selectedDevice.signal}</dd>
                </div>
                <div>
                  <dt>Install note</dt>
                  <dd>{selectedDevice.installNote}</dd>
                </div>
              </dl>
              <div className="widgetSizeControls" aria-label="Widget size controls">
                <button
                  type="button"
                  onClick={() =>
                    resizeDevice(selectedPlacement.instanceId, selectedPlacement.width - 18)
                  }
                >
                  Smaller
                </button>
                <span>{selectedPlacement.width}px wide</span>
                <button
                  type="button"
                  onClick={() =>
                    resizeDevice(selectedPlacement.instanceId, selectedPlacement.width + 18)
                  }
                >
                  Larger
                </button>
              </div>
              <div className="inspectorActions">
                <button
                  type="button"
                  onClick={() => openSourcingPanel(selectedDevice.id)}
                >
                  Hardware options
                </button>
                <button
                  type="button"
                  onClick={() => removeDevice(selectedPlacement.instanceId)}
                >
                  Remove selected
                </button>
              </div>
            </section>
          ) : (
            <section className="deviceInspectorCard">
              <span>Inspector</span>
              <h3>Select a placed device.</h3>
              <p>
                Click any card on the canvas to review its signal, installation
                note, and why it belongs in the system.
              </p>
            </section>
          )}

          <section className="configurationChecklist">
            <h3>Next checks</h3>
            {statusNotes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </section>

          {copyStatus ? (
            <p className="configurationStatus" role="status" aria-live="polite">
              {copyStatus}
            </p>
          ) : null}
        </aside>
      </div>

      <section className="embeddedBuilderPanel" aria-label="Embedded IoT builder recommendation">
        <div className="builderPanelHeader">
          <div>
            <p className="sectionKicker">Builder embed recommendation</p>
            <h3>Use FlowFuse for the real automation layer.</h3>
            <p>
              The canvas above is the client-friendly planning view. FlowFuse gives
              us the production builder path: MQTT/API flows, edge gateways,
              dashboards, remote device management, and team-friendly operations.
            </p>
          </div>
          <div className="builderPanelActions">
            <button type="button" onClick={() => void prepareFlowFuseMigration(true)}>
              Migrate to FlowFuse
            </button>
            <button type="button" onClick={openFlowFuseWorkspace}>
              Open FlowFuse
            </button>
          </div>
        </div>

        <div className="flowFuseProgressPanel">
          <div className="flowFuseProgressHeader">
            <div>
              <span>Migration readiness</span>
              <strong>{flowFuseCompletion}% ready for FlowFuse</strong>
              <p>
                This turns the visual configuration into a safe FlowFuse starter.
                It copies an importable flow now; direct deployment can be added
                later with authentication and a preview step.
              </p>
            </div>
            <button type="button" onClick={() => void prepareFlowFuseMigration(true)}>
              Prepare migration
            </button>
          </div>
          <div
            className="flowFuseProgressTrack"
            aria-label={`${flowFuseCompletion}% FlowFuse migration ready`}
          >
            <i style={{ width: `${flowFuseCompletion}%` }} />
          </div>
          <div className="flowFuseMilestoneGrid">
            {flowFuseMilestones.map((milestone) => (
              <article className={milestone.done ? "isDone" : ""} key={milestone.label}>
                <span>{milestone.done ? "Done" : "Next"}</span>
                <strong>{milestone.label}</strong>
                <p>{milestone.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="builderComparisonGrid">
          <article className="isRecommended">
            <span>Recommended core</span>
            <h4>FlowFuse</h4>
            <p>
              Best fit for IoT because it starts from real device data, edge
              runtimes, MQTT/API flows, and production instance management.
            </p>
          </article>
          <article>
            <span>Later integration</span>
            <h4>n8n</h4>
            <p>
              Use after telemetry exists, when users want business workflows like
              CRM tickets, email reports, finance sheets, or AI agent handoffs.
            </p>
          </article>
          <article>
            <span>Specialized view</span>
            <h4>FUXA</h4>
            <p>
              Add for SCADA/HMI-style industrial dashboards where the client needs
              a live plant-room or machine-control visualization.
            </p>
          </article>
        </div>

        {flowFuseEditorUrl ? (
          <iframe
            className="builderEmbedFrame"
            src={flowFuseEditorUrl}
            title="FlowFuse workspace"
          />
        ) : (
          <div className="builderEmbedPlaceholder">
            <strong>Embed slot ready</strong>
            <p>
              Add <code>NEXT_PUBLIC_FLOWFUSE_EDITOR_URL</code> in Vercel when the
              FlowFuse workspace URL is ready. If FlowFuse blocks iframe
              embedding, this same card opens the authenticated builder in a new
              tab while the migration button still copies the starter flow.
            </p>
          </div>
        )}
      </section>

      {sourcingDevice ? (
        <div
          className="hardwarePanelOverlay"
          role="presentation"
          onClick={() => setSourcingDeviceId(null)}
        >
          <section
            className="hardwarePanel"
            aria-label={`Hardware sourcing options for ${sourcingDevice.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hardwarePanelHeader">
              <div>
                <p className="sectionKicker">Hardware sourcing</p>
                <h3>{sourcingDevice.name}</h3>
                <p>
                  These are planning estimates and integration paths. Live stock,
                  exact price breaks, images, and part numbers should come from a
                  supplier API before users buy.
                </p>
              </div>
              <button type="button" onClick={() => setSourcingDeviceId(null)}>
                Close
              </button>
            </div>

            <div className="hardwareProviderGrid">
              {hardwareOptions.map((option) => (
                <article key={option.provider}>
                  <span>{option.provider}</span>
                  <h4>{option.title}</h4>
                  <strong>{option.price}</strong>
                  <p>{option.availability}</p>
                  <small>{option.fit}</small>
                  <a href={option.href} target="_blank" rel="noreferrer">
                    Open supplier search
                  </a>
                </article>
              ))}
            </div>

            <div className="hardwareIntegrationNote">
              <strong>Recommended API path</strong>
              <p>
                Start with South African supplier searches so users see realistic
                local buying paths. Add Nexar/Octopart next for multi-distributor
                comparison, then add direct APIs where suppliers offer partner or
                eProcurement access.
              </p>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
