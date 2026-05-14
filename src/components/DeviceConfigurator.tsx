"use client";

import { useRef, useState } from "react";
import type { CSSProperties, DragEvent } from "react";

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
  category: DeviceCategory;
  icon: string;
  role: string;
  signal: string;
  installNote: string;
  budget: number;
  accent: string;
  stage: number;
};

type PlacedDevice = {
  instanceId: string;
  deviceId: string;
  x: number;
  y: number;
};

type DeviceStyle = CSSProperties & {
  "--device-accent": string;
};

const categories: Array<{ id: DeviceCategory; label: string; copy: string }> = [
  {
    id: "sensor",
    label: "Sensors",
    copy: "Measure the physical world."
  },
  {
    id: "controller",
    label: "Edge control",
    copy: "Collect, filter, and protect signals."
  },
  {
    id: "network",
    label: "Connectivity",
    copy: "Move telemetry from site to cloud."
  },
  {
    id: "cloud",
    label: "Cloud and data",
    copy: "Store readings and trigger rules."
  },
  {
    id: "interface",
    label: "Dashboards",
    copy: "Turn telemetry into decisions."
  },
  {
    id: "actuator",
    label: "Actuators",
    copy: "Carefully control the real world."
  }
];

const devicePalette: DeviceDefinition[] = [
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

const dropZones = [
  { label: "Sense", left: 9, top: 12 },
  { label: "Edge", left: 27, top: 12 },
  { label: "Network", left: 45, top: 12 },
  { label: "Cloud", left: 63, top: 12 },
  { label: "Operate", left: 81, top: 12 }
];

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

function getPlacedDeviceStyle(device: DeviceDefinition, placement: PlacedDevice) {
  return {
    "--device-accent": device.accent,
    left: `${placement.x}%`,
    top: `${placement.y}%`
  } as DeviceStyle;
}

function buildInstanceId(deviceId: string) {
  return `${deviceId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildStarterKit() {
  return starterKitIds.map((deviceId, index) => ({
    deviceId,
    instanceId: buildInstanceId(deviceId),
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

export function DeviceConfigurator() {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [placedDevices, setPlacedDevices] = useState<PlacedDevice[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [dragPayload, setDragPayload] = useState<string | null>(null);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const selectedPlacement =
    placedDevices.find((placement) => placement.instanceId === selectedInstanceId) ||
    null;
  const selectedDevice = selectedPlacement ? getDevice(selectedPlacement.deviceId) : null;
  const orderedPlacements = getOrderedPlacements(placedDevices);
  const totalEstimate = placedDevices.reduce((total, placement) => {
    const device = getDevice(placement.deviceId);

    return total + (device?.budget || 0);
  }, 0);
  const presentCategories = new Set(
    placedDevices
      .map((placement) => getDevice(placement.deviceId)?.category)
      .filter(Boolean)
  );
  const readiness = Math.round((presentCategories.size / categories.length) * 100);
  const missingCategories = categories.filter(
    (category) => !presentCategories.has(category.id)
  );
  const statusNotes =
    missingCategories.length > 0
      ? missingCategories
          .slice(0, 3)
          .map((category) => `Add ${category.label.toLowerCase()} to complete the stack.`)
      : [
          "This configuration has sensing, edge, connectivity, cloud, dashboard, and control coverage.",
          "Review installation safety, local regulations, and supplier availability before buying."
        ];

  function addDevice(deviceId: string, position?: { x: number; y: number }) {
    const device = getDevice(deviceId);

    if (!device) {
      return;
    }

    const nextPlacement = {
      deviceId,
      instanceId: buildInstanceId(deviceId),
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
    event: DragEvent<HTMLButtonElement>,
    instanceId: string
  ) {
    const payload = `placement:${instanceId}`;

    event.dataTransfer.setData("text/plain", payload);
    event.dataTransfer.effectAllowed = "move";
    setDragPayload(payload);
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
        ? `${index + 1}. ${device.name} - ${device.role}`
        : `${index + 1}. Unknown device`;
    });
    const brief = [
      "IoT configuration brief",
      "",
      ...deviceLines,
      "",
      `Prototype device estimate: ${formatCurrency(totalEstimate)}`,
      `Stack readiness: ${readiness}%`,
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

  return (
    <section className="configuratorBand" id="configurations">
      <div className="configuratorIntro">
        <div>
          <p className="sectionKicker">Configurations</p>
          <h2>Drag devices into a working IoT stack.</h2>
          <p>
            Build your own solution before asking the AI for a blueprint. Pick
            sensors, controllers, connectivity, cloud services, dashboards, and
            safe actuators, then review the stack for missing pieces.
          </p>
        </div>
        <div className="configuratorActions">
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
        </div>
      </div>

      <div className="configuratorShell">
        <aside className="devicePalette" aria-label="IoT device palette">
          <div>
            <h3>Device palette</h3>
            <p>Drag a card to the canvas or use Add for touch screens.</p>
          </div>

          {categories.map((category) => (
            <section className="paletteGroup" key={category.id}>
              <div>
                <span>{category.label}</span>
                <small>{category.copy}</small>
              </div>
              <div className="paletteDeviceList">
                {devicePalette
                  .filter((device) => device.category === category.id)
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
          <div className="dropZoneRail" aria-hidden="true">
            {dropZones.map((zone) => (
              <span
                key={zone.label}
                style={{ left: `${zone.left}%`, top: `${zone.top}%` }}
              >
                {zone.label}
              </span>
            ))}
          </div>

          <svg className="configurationLinks" aria-hidden="true">
            {orderedPlacements.slice(0, -1).map((placement, index) => {
              const nextPlacement = orderedPlacements[index + 1];

              return (
                <line
                  key={`${placement.instanceId}-${nextPlacement.instanceId}`}
                  x1={`${placement.x}%`}
                  x2={`${nextPlacement.x}%`}
                  y1={`${placement.y}%`}
                  y2={`${nextPlacement.y}%`}
                />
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
              <button
                className={`placedDevice${
                  placement.instanceId === selectedInstanceId ? " isSelected" : ""
                }`}
                draggable
                key={placement.instanceId}
                onClick={() => setSelectedInstanceId(placement.instanceId)}
                onDragEnd={() => setDragPayload(null)}
                onDragStart={(event) =>
                  handlePlacementDragStart(event, placement.instanceId)
                }
                style={getPlacedDeviceStyle(device, placement)}
                type="button"
              >
                <span>{index + 1}</span>
                <strong>{device.name}</strong>
                <small>{categories.find((category) => category.id === device.category)?.label}</small>
              </button>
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
              <span>{selectedDevice.category}</span>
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
              <button
                type="button"
                onClick={() => removeDevice(selectedPlacement.instanceId)}
              >
                Remove selected
              </button>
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
    </section>
  );
}
