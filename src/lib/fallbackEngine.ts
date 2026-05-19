import { iotComponentCatalog } from "@/lib/catalog";
import {
  identifyUseCaseFromRequest,
  isGeyserEnergyControlText,
  type IoTUseCase
} from "@/lib/iotUseCases";
import type {
  Budget,
  ComponentItem,
  SkillLevel,
  SolutionOption,
  SolutionRequest,
  SolutionResponse,
  VisualizationSpec
} from "@/types/solution";

type FallbackBlueprint = {
  assumptions: string[];
  course: SolutionResponse["course"];
  nextQuestions: string[];
  options: SolutionOption[];
  problemKind: string;
  recommendedPathId: string;
  risks: string[];
  visualization: VisualizationSpec;
};

function option(
  id: string,
  title: string,
  summary: string,
  complexity: SkillLevel,
  estimatedBudget: Budget,
  bestFor: string,
  coreComponents: ComponentItem[],
  dataFlow: string[],
  buildSteps: string[],
  pros: string[],
  cons: string[],
  learningOutcomes: string[]
): SolutionOption {
  return {
    id,
    title,
    summary,
    complexity,
    estimatedBudget,
    bestFor,
    coreComponents,
    dataFlow,
    buildSteps,
    pros,
    cons,
    learningOutcomes
  };
}

const c = iotComponentCatalog;

const geyserEnergyComponents = {
  currentMeter: {
    name: "Geyser circuit current and energy meter",
    purpose:
      "Measures geyser current, estimated kW, kWh, runtime, and cost-to-run trends for the hot-water load.",
    buyingGuidance:
      "Compare split-core CT clamps or certified DIN-rail energy meters for South African voltage, expected geyser current, data export, and dashboard integration.",
    safetyNote:
      "Current clamps or meters inside a distribution board must be selected and installed by a qualified electrician."
  },
  controllerCheck: {
    name: "Deep Sea controller interface check",
    purpose:
      "Confirms whether the existing controller exposes a safe dry contact, relay input/output, Modbus, API, or only a manual-control path.",
    buyingGuidance:
      "Get the exact Deep Sea or DSE model number and installation wiring diagram before buying any integration hardware.",
    safetyNote:
      "Do not wire into an unknown controller output. Verify terminals, voltage, isolation, and warranty implications first."
  },
  contactor: {
    name: "Certified geyser contactor or smart relay path",
    purpose:
      "Allows remote start/stop only after the monitoring rules are proven and the electrical switching path is rated for the geyser load.",
    buyingGuidance:
      "Compare DIN-rail contactors, isolators, smart relays, manual override, enclosure rating, local certification, and fail-safe behavior.",
    safetyNote:
      "High-current geyser switching must be designed and installed by a qualified electrician with manual override and safe default behavior."
  },
  gateway: c.energy.gateway,
  dashboard: {
    name: "Geyser cost and runtime dashboard",
    purpose:
      "Shows live current, runtime, kWh, estimated Rand cost, schedule state, alerts, and manual review notes.",
    buyingGuidance:
      "Start with a vendor dashboard, Home Assistant, Node-RED Dashboard, Grafana, or ThingsBoard before building a custom dashboard.",
    safetyNote: ""
  },
  notificationChannel: {
    name: "Phone alert and approval channel",
    purpose:
      "Notifies the user when the geyser is running unexpectedly, cost exceeds a threshold, or remote switching needs human approval.",
    buyingGuidance:
      "Use push notifications, WhatsApp/SMS provider APIs, email, or the dashboard app's built-in alerts.",
    safetyNote:
      "Keep start/stop actions explicit and reviewable until the control behavior has been tested safely."
  }
} satisfies Record<string, ComponentItem>;

const geyserEnergyBlueprint: FallbackBlueprint = {
  problemKind: "geyser energy monitoring and safe remote control",
  recommendedPathId: "geyser-measure-first-pilot",
  assumptions: [
    "In South Africa, a geyser usually means a high-current electric water heater, so this is an energy/load-control problem, not a water-leak problem.",
    "The first version should measure current, runtime, kWh, and estimated Rand cost before any remote switching is enabled.",
    "Remote start/stop should use a properly rated contactor or controller interface installed by a qualified electrician."
  ],
  options: [
    option(
      "geyser-measure-first-pilot",
      "Measure-First Geyser Cost Monitor",
      "Use a safe current/energy meter on the geyser circuit to measure amps, estimate kWh and Rand cost, and show when the geyser is running before enabling remote control.",
      "beginner",
      "low",
      "A beginner-safe first step where the user wants to understand current draw and running cost without touching live control yet.",
      [
        geyserEnergyComponents.currentMeter,
        geyserEnergyComponents.gateway,
        geyserEnergyComponents.dashboard,
        geyserEnergyComponents.notificationChannel
      ],
      [
        "Current sensor measures the geyser circuit or feed.",
        "Gateway sends current, kWh estimate, and runtime telemetry to the dashboard.",
        "Dashboard applies tariff assumptions to estimate Rand cost per run and per month.",
        "Rules flag long runtime, high cost, or unexpected operation.",
        "Remote stop/start remains advisory until a rated switching path is installed."
      ],
      [
        "Confirm geyser circuit rating, breaker size, and whether the Deep Sea controller has a documented interface.",
        "Ask a qualified electrician to confirm a non-invasive current clamp or certified meter placement.",
        "Connect readings to a dashboard and enter the tariff assumption.",
        "Run a one-week baseline to learn normal heating times and cost.",
        "Only plan remote start/stop after the measured baseline and switching path are reviewed."
      ],
      ["Directly answers current draw and running cost.", "Keeps the first step safe.", "Creates data for schedule or control decisions."],
      ["Does not switch the geyser yet.", "Cost estimates depend on tariff accuracy.", "DB-board work still needs a qualified electrician."],
      ["Learn CT/current monitoring.", "Calculate kWh and Rand cost.", "Understand why control should follow measurement."]
    ),
    option(
      "geyser-safe-remote-control",
      "Safe Remote Start/Stop Geyser Pilot",
      "Add a certified contactor or compatible controller interface so remote on/off can be tested with manual override and fail-safe rules.",
      "intermediate",
      "medium",
      "A controlled pilot where the user already has monitoring data and wants remote switching reviewed professionally.",
      [
        geyserEnergyComponents.currentMeter,
        geyserEnergyComponents.controllerCheck,
        geyserEnergyComponents.contactor,
        geyserEnergyComponents.gateway,
        geyserEnergyComponents.dashboard,
        geyserEnergyComponents.notificationChannel
      ],
      [
        "Energy meter reports current, runtime, and kWh.",
        "Controller/interface check confirms the safe switching method.",
        "Gateway sends telemetry and receives approved control commands.",
        "Dashboard shows cost, schedule state, and manual override status.",
        "Contactor or controller input switches the geyser only when safety rules allow it."
      ],
      [
        "Get the exact Deep Sea controller model and wiring diagram.",
        "Define safe states, manual override, and what should happen after power or network failure.",
        "Have a qualified electrician install the contactor or verified controller interface.",
        "Test remote off first while watching current drop to zero.",
        "Enable schedules only after manual tests and alert acknowledgements are reliable."
      ],
      ["Adds the requested stop/start capability.", "Uses measurement to prove commands worked.", "Better suited to a real client handoff."],
      ["Requires professional electrical work.", "Controller compatibility is unknown until the exact model is verified.", "Remote control needs careful fail-safe design."],
      ["Specify control safety.", "Validate controller interfaces.", "Build remote-command audit logs."]
    ),
    option(
      "geyser-optimized-control-stack",
      "Optimized Geyser Energy Control Stack",
      "Combine measured kWh, tariff windows, temperature or hot-water availability context, and approved control rules for a more advanced savings workflow.",
      "advanced",
      "high",
      "Homes, guesthouses, or small facilities where hot-water energy cost is material and professional control is justified.",
      [
        geyserEnergyComponents.currentMeter,
        geyserEnergyComponents.controllerCheck,
        geyserEnergyComponents.contactor,
        geyserEnergyComponents.gateway,
        geyserEnergyComponents.dashboard,
        geyserEnergyComponents.notificationChannel
      ],
      [
        "Energy telemetry builds a baseline.",
        "Tariff and schedule rules estimate cost windows.",
        "Dashboard compares runtime, cost, and comfort needs.",
        "Approved control rules switch the geyser through rated hardware.",
        "Reports summarize monthly cost and avoided runtime."
      ],
      [
        "Capture baseline data first.",
        "Add tariff and schedule assumptions.",
        "Review comfort and hot-water availability constraints.",
        "Commission professional switching hardware.",
        "Review monthly reports before tightening automation."
      ],
      ["Most complete cost-control path.", "Good for reporting.", "Can support tariff-aware schedules."],
      ["Highest complexity.", "Needs professional electrical design.", "Savings are not guaranteed without baseline comparison."],
      ["Model energy cost.", "Design tariff-aware rules.", "Prepare installer and client reports."]
    )
  ],
  visualization: {
    title: "Recommended Geyser Energy Monitoring Setup",
    caption:
      "A geyser-specific energy map showing current sensing, Deep Sea controller verification, dashboard cost estimates, alerts, and optional rated remote-control switching.",
    nodes: [
      { id: "site", label: "Geyser Circuit", type: "environment", x: 90, y: 210 },
      { id: "meter", label: "Current Meter", type: "sensor", x: 260, y: 125 },
      { id: "controller", label: "Deep Sea Check", type: "controller", x: 260, y: 300 },
      { id: "gateway", label: "IoT Gateway", type: "network", x: 455, y: 210 },
      { id: "dashboard", label: "Cost Dashboard", type: "cloud", x: 650, y: 125 },
      { id: "alerts", label: "Phone Approval", type: "user", x: 820, y: 210 },
      { id: "contactor", label: "Rated Contactor", type: "actuator", x: 650, y: 315 }
    ],
    links: [
      { from: "site", to: "meter", label: "amps / kWh" },
      { from: "site", to: "controller", label: "existing control context" },
      { from: "meter", to: "gateway", label: "energy telemetry" },
      { from: "controller", to: "gateway", label: "interface status" },
      { from: "gateway", to: "dashboard", label: "runtime and cost" },
      { from: "dashboard", to: "alerts", label: "approval alert" },
      { from: "dashboard", to: "contactor", label: "optional command" }
    ]
  },
  course: {
    title: "Build A Geyser Energy And Control Monitor",
    promise:
      "Learn how to measure a high-current water-heater load, estimate running cost, and plan safe remote control without rushing into unsafe switching.",
    modules: [
      { title: "Module 1: Understand The Geyser Load", outcome: "Define the circuit, controller, breaker rating, and cost question.", lessons: ["Identify the geyser circuit.", "Record tariff assumptions.", "List safe-control limits."] },
      { title: "Module 2: Measure Current Safely", outcome: "Choose a CT clamp or certified energy meter and understand what it reports.", lessons: ["Compare CT and DIN-rail meters.", "Understand amps, kW, and kWh.", "Know when an electrician is required."] },
      { title: "Module 3: Build The Cost Dashboard", outcome: "Turn current and runtime into daily and monthly cost estimates.", lessons: ["Calculate kWh.", "Apply tariff assumptions.", "Create long-runtime alerts."] },
      { title: "Module 4: Plan Remote Start/Stop", outcome: "Design a fail-safe control path using a rated contactor or verified Deep Sea controller interface.", lessons: ["Verify controller model.", "Specify manual override.", "Test remote off before automation."] }
    ]
  },
  risks: [
    "Geysers are high-current mains loads and should not be switched with underrated smart plugs or hobby relays.",
    "The exact Deep Sea controller model and wiring diagram must be verified before integration.",
    "Remote switching needs manual override and a safe default after power, Wi-Fi, or software failure.",
    "Cost estimates need correct tariff settings and measured baseline data."
  ],
  nextQuestions: [
    "What is the geyser breaker size and approximate element rating in kW?",
    "What exact Deep Sea or DSE controller model is installed?",
    "Does the controller expose dry contacts, Modbus, relay input/output, or an API?",
    "Is the first goal to measure cost only, or to add remote start/stop after professional review?",
    "Should remote control be manual approval, schedule-based, or tariff-window based?"
  ]
};

const fallbackBlueprints: Record<IoTUseCase, FallbackBlueprint> = {
  energy: {
    problemKind: "energy operations",
    recommendedPathId: "energy-visibility-pilot",
    assumptions: [
      "The first version should measure and alert before it controls electrical equipment.",
      "Energy claims should be based on a measured baseline, not a promise made before monitoring."
    ],
    options: [
      option(
        "plug-level-audit",
        "Plug-Level Energy Audit",
        "Start with energy-monitoring smart plugs on the most suspicious appliances, then use schedules and alerts to reduce waste.",
        "beginner",
        "low",
        "A quick prototype where the user wants proof before touching circuits or hiring an installer.",
        [
          c.energy.smartPlug,
          c.energy.dashboard,
          c.energy.notificationChannel
        ],
        [
          "Smart plug measures appliance energy use.",
          "Readings are sent to a dashboard over Wi-Fi.",
          "Dashboard rules detect unusual after-hours usage.",
          "User receives an alert or switches the device off remotely."
        ],
        [
          "Pick two or three plug-in appliances to monitor first.",
          "Install energy-monitoring smart plugs rated for each appliance.",
          "Connect the plugs to a dashboard or vendor app.",
          "Create an after-hours rule for high usage.",
          "Review one week of data before adding automation."
        ],
        ["Fastest way to learn from real data.", "Low installation risk.", "Good beginner project."],
        ["Only works for plug-in loads.", "Does not monitor whole-circuit consumption.", "Vendor apps may limit data export."],
        ["Understand energy monitoring basics.", "Learn how thresholds and alerts work.", "Practice turning sensor readings into actions."]
      ),
      option(
        "energy-visibility-pilot",
        "Energy Visibility Pilot With Occupancy Context",
        "Use non-invasive current sensing, occupancy context, and a gateway to detect when usage does not match real activity.",
        "beginner",
        "medium",
        "A practical MVP that can explain waste, trigger alerts, and later support safe automation.",
        [
          c.energy.clampMeter,
          c.energy.occupancySensor,
          c.energy.gateway,
          c.energy.dashboard,
          c.energy.notificationChannel
        ],
        [
          "Current sensor measures the selected circuit or load.",
          "Occupancy sensor adds context about expected activity.",
          "Gateway combines readings and forwards telemetry.",
          "Dashboard compares usage against operating hours.",
          "User receives an alert when usage is unusual."
        ],
        [
          "Map the circuits or loads that seem responsible for waste.",
          "Use a qualified electrician for distribution-board work.",
          "Place occupancy sensors only where useful and privacy-safe.",
          "Connect readings to a dashboard.",
          "Run alert-only rules before adding control."
        ],
        ["Balances cost, insight, and future automation.", "Explains whether high usage is expected.", "Can grow into a serious feature."],
        ["May need professional installation.", "Requires more setup than smart plugs.", "Occupancy sensing can need calibration."],
        ["Learn sensor fusion.", "Understand gateway-based IoT architecture.", "Design safer alert-first automation."]
      ),
      option(
        "facility-energy-gateway",
        "Professional Energy Gateway",
        "Install a commercial monitor or building gateway that tracks multiple circuits and exposes reliable dashboards and alerts.",
        "advanced",
        "high",
        "A serious business installation where reliability, reporting, and future integrations matter.",
        [
          c.energy.clampMeter,
          c.energy.gateway,
          c.energy.relay,
          c.energy.dashboard,
          c.energy.notificationChannel
        ],
        [
          "Commercial gateway reads multiple circuits.",
          "Dashboard groups readings by zone or load type.",
          "Rules detect anomalies and after-hours usage.",
          "Optional relays control approved non-critical loads.",
          "Reports show trends and estimated savings."
        ],
        [
          "Define circuits, zones, and reporting goals.",
          "Choose a certified gateway and compatible current transformers.",
          "Have a qualified installer commission the system.",
          "Configure dashboards and thresholds.",
          "Review data before enabling control."
        ],
        ["Most scalable option.", "Better reporting and reliability.", "Closer to commercial grade."],
        ["Higher upfront cost.", "Requires professional installation.", "Less beginner-friendly."],
        ["Understand professional IoT deployment planning.", "Learn how reports become business value.", "Practice requirements for installers."]
      )
    ],
    visualization: {
      title: "Recommended Energy Monitoring Setup",
      caption:
        "A representational view of how current sensing, occupancy context, gateway logic, dashboards, and alerts work together.",
      nodes: [
        { id: "site", label: "Problem Area", type: "environment", x: 90, y: 210 },
        { id: "clamp", label: "Current Sensor", type: "sensor", x: 260, y: 120 },
        { id: "occupancy", label: "Occupancy Sensor", type: "sensor", x: 260, y: 300 },
        { id: "gateway", label: "IoT Gateway", type: "controller", x: 450, y: 210 },
        { id: "dashboard", label: "Energy Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "alerts", label: "Phone Alerts", type: "user", x: 805, y: 210 },
        { id: "relay", label: "Optional Relay", type: "actuator", x: 640, y: 310 }
      ],
      links: [
        { from: "site", to: "clamp", label: "usage signal" },
        { from: "site", to: "occupancy", label: "presence signal" },
        { from: "clamp", to: "gateway", label: "power telemetry" },
        { from: "occupancy", to: "gateway", label: "activity context" },
        { from: "gateway", to: "dashboard", label: "telemetry" },
        { from: "dashboard", to: "alerts", label: "usage alert" },
        { from: "dashboard", to: "relay", label: "optional control" }
      ]
    },
    course: {
      title: "Build An Energy Operations IoT Monitor",
      promise: "Learn how to turn usage signals into a measured, visual, and alert-driven IoT solution.",
      modules: [
        { title: "Module 1: Understand The Usage Problem", outcome: "Define the loads, zones, and behavior to measure.", lessons: ["Describe energy waste clearly.", "Choose a first monitoring zone.", "Use alert-only mode before automation."] },
        { title: "Module 2: Pick Sensors Safely", outcome: "Choose between smart plugs, current sensors, and occupancy context.", lessons: ["Compare smart plugs and current sensing.", "Respect distribution-board safety.", "Use occupancy only where it adds value."] },
        { title: "Module 3: Build The Data Flow", outcome: "Connect readings to a dashboard and alert rule.", lessons: ["Gateway basics.", "Sending readings to a dashboard.", "Creating threshold rules."] },
        { title: "Module 4: Turn Insight Into Action", outcome: "Use data to decide if alerts, schedules, or automation should come next.", lessons: ["Read usage trends.", "Design safe control rules.", "Plan the next version."] }
      ]
    },
    risks: [
      "Mains electrical work should involve a qualified electrician.",
      "Automated shutoff must not interrupt critical equipment.",
      "Occupancy sensing needs privacy-aware placement.",
      "Savings estimates need measured baseline data."
    ],
    nextQuestions: [
      "Which loads or circuits are suspected of wasting energy?",
      "Does Wi-Fi reach the meter board or gateway location?",
      "Is the first goal visibility, alerts, or control?",
      "Which equipment must never be switched off automatically?"
    ]
  },
  water: {
    problemKind: "water, level, leak, or pump operations",
    recommendedPathId: "water-leak-level-pilot",
    assumptions: [
      "The first version should detect and alert before closing valves or controlling pumps.",
      "Outdoor water assets may need LoRaWAN, cellular, or weatherproof enclosures."
    ],
    options: [
      option(
        "point-leak-alerts",
        "Point Leak Alert Pilot",
        "Place leak sensors at the highest-risk points and send urgent phone alerts before damage spreads.",
        "beginner",
        "low",
        "Homes, restrooms, plant rooms, or small facilities with a few obvious leak points.",
        [c.water.leakSensor, c.water.gateway, c.water.dashboard, c.water.notificationChannel],
        ["Leak sensor changes wet/dry state.", "Gateway sends the event to the dashboard.", "Rule marks the event urgent.", "Alert channel notifies the responsible person."],
        ["List the highest-risk leak points.", "Place sensors without plumbing work.", "Test wet/dry detection.", "Configure urgent alerts.", "Review false alarms before adding more sensors."],
        ["Low installation risk.", "Fast value for obvious leak points.", "Easy to explain."],
        ["Does not measure flow volume.", "Needs sensor maintenance.", "Can miss leaks outside sensor placement."],
        ["Learn leak-state monitoring.", "Build urgent alert workflows.", "Understand sensor placement tradeoffs."]
      ),
      option(
        "water-leak-level-pilot",
        "Water Level And Leak Monitoring Pilot",
        "Combine leak detection, level sensing, and flow or pump context so abnormal water movement is visible.",
        "beginner",
        "medium",
        "A practical first build for tanks, pumps, basins, buildings, or small farms.",
        [c.water.leakSensor, c.water.levelSensor, c.water.gateway, c.water.dashboard, c.water.notificationChannel],
        ["Level sensor reports tank or basin height.", "Leak sensor reports wet/dry state.", "Gateway forwards readings over Wi-Fi or LoRaWAN.", "Dashboard shows level trend and leak state.", "Alerts escalate leak, overflow, or low-level events."],
        ["Map tanks, pipes, pumps, and leak-prone points.", "Confirm connectivity at each placement.", "Install level and leak sensors.", "Build a dashboard with normal ranges.", "Run alert-only before considering valve or pump control."],
        ["Covers more than one water failure mode.", "Works for indoor and outdoor scenarios.", "Creates a clear operations dashboard."],
        ["Outdoor range must be tested.", "Level sensors need correct mounting.", "Pump or valve control still needs safety review."],
        ["Understand water telemetry.", "Design LoRa/Wi-Fi placement.", "Turn level and leak events into alerts."]
      ),
      option(
        "water-control-ready",
        "Control-Ready Water Operations Stack",
        "Add flow sensing and optional valve or pump control after the monitoring rules are proven.",
        "advanced",
        "high",
        "Sites where water loss, downtime, or overflow risk justifies professional installation.",
        [c.water.flowMeter, c.water.levelSensor, c.water.valve, c.water.gateway, c.water.dashboard, c.water.notificationChannel],
        ["Flow meter detects abnormal movement.", "Level sensor adds tank context.", "Rules decide whether the event is leak, overflow, or pump issue.", "Dashboard logs actions.", "Optional valve or relay can be enabled after safety review."],
        ["Confirm plumbing and pump constraints.", "Select rated sensors and enclosures.", "Install monitoring first.", "Validate abnormal-flow rules.", "Add manual override before control."],
        ["Most complete water view.", "Can reduce response time dramatically.", "Supports future automation."],
        ["Higher installation complexity.", "May require plumbing or electrical professionals.", "Control mistakes can cause outages."],
        ["Specify water-control safety.", "Build event classification.", "Plan professional handoff."]
      )
    ],
    visualization: {
      title: "Recommended Water Monitoring Setup",
      caption:
        "A clear water-system map showing leak, level, gateway, dashboard, alert, and optional valve or pump-control paths.",
      nodes: [
        { id: "site", label: "Water Zone", type: "environment", x: 90, y: 210 },
        { id: "leak", label: "Leak Sensor", type: "sensor", x: 255, y: 120 },
        { id: "level", label: "Level Sensor", type: "sensor", x: 255, y: 300 },
        { id: "gateway", label: "LoRa/Wi-Fi Gateway", type: "network", x: 450, y: 210 },
        { id: "dashboard", label: "Water Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "alerts", label: "Urgent Alerts", type: "user", x: 805, y: 210 },
        { id: "valve", label: "Optional Valve", type: "actuator", x: 640, y: 310 }
      ],
      links: [
        { from: "site", to: "leak", label: "wet/dry state" },
        { from: "site", to: "level", label: "level trend" },
        { from: "leak", to: "gateway", label: "leak telemetry" },
        { from: "level", to: "gateway", label: "level telemetry" },
        { from: "gateway", to: "dashboard", label: "water telemetry" },
        { from: "dashboard", to: "alerts", label: "leak or level alert" },
        { from: "dashboard", to: "valve", label: "optional control" }
      ]
    },
    course: {
      title: "Build A Water Operations IoT Monitor",
      promise: "Learn how leak, level, flow, pump, and alert signals become a safe water-monitoring pilot.",
      modules: [
        { title: "Module 1: Map The Water Risk", outcome: "Identify leak, level, pump, overflow, and response points.", lessons: ["Map the water assets.", "Name the event to detect.", "Decide who responds."] },
        { title: "Module 2: Choose Water Sensors", outcome: "Match leak, level, and flow sensors to the site.", lessons: ["Compare leak and level sensing.", "Check outdoor ratings.", "Plan sensor maintenance."] },
        { title: "Module 3: Build The Alert Flow", outcome: "Move water telemetry into dashboard and escalation rules.", lessons: ["Choose Wi-Fi, LoRaWAN, or cellular.", "Create urgent alerts.", "Log acknowledgement."] },
        { title: "Module 4: Plan Safe Control", outcome: "Decide whether valves or pump relays are safe to add.", lessons: ["Keep control advisory first.", "Require manual override.", "Review plumbing and pump risks."] }
      ]
    },
    risks: [
      "Water and outdoor installs need sealed enclosures and safe cable routing.",
      "Pressurized plumbing changes should involve qualified help.",
      "Valve or pump control can interrupt supply if rules are wrong.",
      "Sensor placement determines what leaks or overflow events can be detected."
    ],
    nextQuestions: [
      "Which tanks, pipes, pumps, or rooms are highest risk?",
      "Is Wi-Fi available, or is LoRa/cellular needed?",
      "Who receives urgent leak alerts?",
      "Should the first version only alert, or eventually control a valve or pump?"
    ]
  },
  agriculture: {
    problemKind: "agriculture or growing-condition",
    recommendedPathId: "grower-climate-pilot",
    assumptions: [
      "The first version should recommend care actions before controlling pumps, fans, vents, or shade.",
      "Outdoor or greenhouse sensors need moisture-resistant placement and maintenance."
    ],
    options: [
      option(
        "portable-grower-readings",
        "Portable Growing-Condition Readings",
        "Start with a few climate and soil readings so the user learns what changes during the day.",
        "beginner",
        "low",
        "A small greenhouse, tunnel, or grow room where the first goal is visibility.",
        [c.agriculture.climateSensor, c.agriculture.soilSensor, c.agriculture.dashboard],
        ["Sensor measures soil and climate.", "Readings go to a dashboard.", "Dashboard compares readings to target ranges.", "User receives care prompts."],
        ["Pick one crop zone.", "Place climate and soil sensors.", "Record target ranges.", "Review daily trends.", "Add alerts after baseline data."],
        ["Simple and affordable.", "No equipment control.", "Good learning project."],
        ["Limited zone coverage.", "Sensor placement can skew readings.", "Manual action still required."],
        ["Understand growing-condition telemetry.", "Learn target ranges.", "Practice dashboard interpretation."]
      ),
      option(
        "grower-climate-pilot",
        "Greenhouse Climate And Moisture Coach",
        "Combine soil moisture, temperature, humidity, and light context into a dashboard that recommends irrigation, ventilation, or shade actions.",
        "intermediate",
        "medium",
        "Growers who want recommendations before trusting automation.",
        [c.agriculture.soilSensor, c.agriculture.climateSensor, c.agriculture.lightSensor, c.agriculture.gateway, c.agriculture.dashboard],
        ["Soil and climate sensors report growing-zone state.", "Gateway forwards readings.", "Dashboard compares readings to crop target ranges.", "Rules create care actions.", "User confirms manual response before automation."],
        ["Map growing zones and crop targets.", "Test connectivity and enclosure placement.", "Install sensors in representative positions.", "Build a care-action dashboard.", "Tune thresholds over one growing cycle."],
        ["Actionable without immediate control.", "Handles moisture and climate together.", "Expandable to pumps or fans later."],
        ["Needs calibration against local crop needs.", "Outdoor sensors need protection.", "Recommendations still require human judgement."],
        ["Learn crop-zone monitoring.", "Design dashboard care queues.", "Validate thresholds before automation."]
      ),
      option(
        "controlled-growing-stack",
        "Controlled Growing Environment Stack",
        "Add irrigation, fan, or shade control only after monitoring rules have been tested with manual override.",
        "advanced",
        "high",
        "Higher-value growing spaces where control can justify professional setup.",
        [c.agriculture.soilSensor, c.agriculture.climateSensor, c.agriculture.gateway, c.agriculture.actuator, c.agriculture.dashboard],
        ["Sensors detect climate and moisture drift.", "Gateway runs or forwards rules.", "Dashboard recommends actions.", "Optional relay controls irrigation or ventilation after review.", "Manual override remains available."],
        ["Define crop-safe thresholds.", "Select rated actuators.", "Run recommendation mode first.", "Test manual override.", "Enable limited control windows."],
        ["Can reduce manual checking.", "Supports repeatable growing routines.", "Creates a scalable control path."],
        ["Higher risk if automation is wrong.", "Requires more maintenance.", "May need electrical or irrigation expertise."],
        ["Plan safe agricultural automation.", "Design control windows.", "Create operational runbooks."]
      )
    ],
    visualization: {
      title: "Recommended Growing-Condition Monitoring Setup",
      caption:
        "A generated map of climate, soil, gateway, dashboard, care prompts, and optional irrigation or ventilation control.",
      nodes: [
        { id: "site", label: "Grow Zone", type: "environment", x: 90, y: 210 },
        { id: "soil", label: "Soil Probe", type: "sensor", x: 255, y: 120 },
        { id: "climate", label: "Climate Sensor", type: "sensor", x: 255, y: 300 },
        { id: "gateway", label: "Farm Gateway", type: "network", x: 450, y: 210 },
        { id: "dashboard", label: "Grower Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "user", label: "Care Prompts", type: "user", x: 805, y: 210 },
        { id: "actuator", label: "Pump/Fan Relay", type: "actuator", x: 640, y: 310 }
      ],
      links: [
        { from: "site", to: "soil", label: "moisture" },
        { from: "site", to: "climate", label: "temperature and humidity" },
        { from: "soil", to: "gateway", label: "soil telemetry" },
        { from: "climate", to: "gateway", label: "climate telemetry" },
        { from: "gateway", to: "dashboard", label: "growing data" },
        { from: "dashboard", to: "user", label: "care recommendation" },
        { from: "dashboard", to: "actuator", label: "optional control" }
      ]
    },
    course: {
      title: "Build A Growing-Condition IoT Coach",
      promise: "Learn how soil, climate, light, and care-action signals become useful growing guidance.",
      modules: [
        { title: "Module 1: Map The Growing Problem", outcome: "Define crop zones, target ranges, and care decisions.", lessons: ["Map zones.", "Name target ranges.", "Choose manual-first actions."] },
        { title: "Module 2: Choose Sensors", outcome: "Select soil, climate, and light sensors that survive the environment.", lessons: ["Compare probes.", "Protect enclosures.", "Plan calibration."] },
        { title: "Module 3: Build The Care Dashboard", outcome: "Turn readings into trends and care prompts.", lessons: ["Build climate bands.", "Create care actions.", "Review daily summaries."] },
        { title: "Module 4: Decide On Automation", outcome: "Safely evaluate pumps, fans, or vents after baseline data.", lessons: ["Use manual override.", "Test control windows.", "Record crop response."] }
      ]
    },
    risks: [
      "Sensor placement can misrepresent crop conditions.",
      "Moisture, heat, and sunlight can damage consumer devices.",
      "Pump or fan automation needs manual override and dry-run protection.",
      "Crop thresholds should be validated locally."
    ],
    nextQuestions: [
      "Which growing zones need separate readings?",
      "What crop target ranges matter most?",
      "Is Wi-Fi available, or is LoRa/cellular needed?",
      "Should the first version recommend actions only?"
    ]
  },
  cold_chain: {
    problemKind: "cold-chain or temperature-sensitive stock",
    recommendedPathId: "cold-chain-alert-pilot",
    assumptions: [
      "The first version should alert and log events without interrupting refrigeration power.",
      "Probe placement, calibration, and evidence logs matter when stock or compliance is involved."
    ],
    options: [
      option(
        "single-fridge-alert",
        "Single-Fridge Temperature Alert",
        "Monitor one fridge or freezer and send alerts before stock damage becomes likely.",
        "beginner",
        "low",
        "A cafe, clinic, store, or home lab with one critical cold unit.",
        [c.cold_chain.temperatureProbe, c.cold_chain.dashboard, c.cold_chain.notificationChannel],
        ["Probe reads temperature.", "Dashboard compares reading to safe range.", "Alert triggers after threshold duration.", "User acknowledges the event."],
        ["Choose one critical cold unit.", "Place the probe safely.", "Set safe temperature range.", "Test alerts.", "Review one week of history."],
        ["Quick to deploy.", "Clear risk story.", "No control of refrigeration power."],
        ["Only covers one unit.", "Probe placement affects readings.", "Compliance needs calibration evidence."],
        ["Understand cold-chain thresholds.", "Build escalation alerts.", "Create temperature logs."]
      ),
      option(
        "cold-chain-alert-pilot",
        "Cold-Chain Alert And Evidence Pilot",
        "Combine temperature probes, door context, escalation, and exportable history for multiple cold units.",
        "beginner",
        "medium",
        "Small stores, clinics, kitchens, or stock rooms where response time matters.",
        [c.cold_chain.temperatureProbe, c.cold_chain.doorSensor, c.cold_chain.gateway, c.cold_chain.dashboard, c.cold_chain.notificationChannel],
        ["Probe measures unit temperature.", "Door sensor adds open-time context.", "Gateway forwards readings.", "Dashboard logs threshold status and acknowledgements.", "Escalation alerts responsible staff."],
        ["List cold units and stock risk.", "Place probes and door sensors.", "Confirm signal through cold-room walls.", "Create threshold-duration rules.", "Export a sample report."],
        ["Explains why temperature drift happened.", "Supports evidence-style reporting.", "Scales across units."],
        ["Gateway range can be tricky.", "Needs calibration policy.", "May need food-safety process review."],
        ["Learn threshold-duration logic.", "Design evidence logs.", "Plan escalation workflows."]
      ),
      option(
        "cold-chain-compliance-stack",
        "Professional Cold-Chain Compliance Stack",
        "Use calibrated probes, stronger gateways, escalation routes, and scheduled reports for higher-stakes stock.",
        "advanced",
        "high",
        "Sites where stock loss, audit evidence, or regulatory expectations justify a stronger setup.",
        [c.cold_chain.temperatureProbe, c.cold_chain.doorSensor, c.cold_chain.gateway, c.cold_chain.dashboard, c.cold_chain.notificationChannel],
        ["Calibrated probes report to gateway.", "Dashboard stores immutable-style event history.", "Rules detect drift and door context.", "Escalation routes alert multiple users.", "Reports support management review."],
        ["Define evidence requirements.", "Choose calibrated hardware.", "Commission gateway coverage.", "Test escalation.", "Schedule reports."],
        ["Most reliable reporting path.", "Better for teams.", "Supports audits and management review."],
        ["Higher cost.", "Needs calibration and process discipline.", "More setup work."],
        ["Specify compliance-style monitoring.", "Build escalation trees.", "Create reporting routines."]
      )
    ],
    visualization: {
      title: "Recommended Cold-Chain Monitoring Setup",
      caption:
        "A cold-chain map showing probes, door events, gateway, evidence dashboard, and escalation alerts.",
      nodes: [
        { id: "site", label: "Cold Unit", type: "environment", x: 90, y: 210 },
        { id: "probe", label: "Temp Probe", type: "sensor", x: 255, y: 120 },
        { id: "door", label: "Door Sensor", type: "sensor", x: 255, y: 300 },
        { id: "gateway", label: "Cold Gateway", type: "network", x: 450, y: 210 },
        { id: "dashboard", label: "Temp Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "alerts", label: "Escalation Alerts", type: "user", x: 805, y: 210 }
      ],
      links: [
        { from: "site", to: "probe", label: "temperature" },
        { from: "site", to: "door", label: "door state" },
        { from: "probe", to: "gateway", label: "temperature telemetry" },
        { from: "door", to: "gateway", label: "door context" },
        { from: "gateway", to: "dashboard", label: "evidence log" },
        { from: "dashboard", to: "alerts", label: "threshold escalation" }
      ]
    },
    course: {
      title: "Build A Cold-Chain IoT Monitor",
      promise: "Learn how temperature, door, probe-health, and escalation signals protect stock.",
      modules: [
        { title: "Module 1: Map Stock Risk", outcome: "Define units, safe ranges, and response times.", lessons: ["List stock risk.", "Set safe ranges.", "Choose escalation times."] },
        { title: "Module 2: Place Probes Correctly", outcome: "Understand probe placement, calibration, and range.", lessons: ["Choose probe positions.", "Check gateway range.", "Plan calibration."] },
        { title: "Module 3: Build Alert Evidence", outcome: "Create alerts, acknowledgement, and reporting.", lessons: ["Use threshold duration.", "Log acknowledgements.", "Export history."] },
        { title: "Module 4: Operationalize It", outcome: "Turn monitoring into routine response.", lessons: ["Assign owners.", "Review reports.", "Test escalation."] }
      ]
    },
    risks: [
      "Probe placement and calibration affect trust in the data.",
      "Do not switch off refrigeration equipment automatically.",
      "Connectivity through cold rooms can be unreliable.",
      "Compliance needs may exceed a prototype dashboard."
    ],
    nextQuestions: [
      "Which units and stock are highest risk?",
      "What temperature range and duration should trigger alerts?",
      "Who responds after hours?",
      "Is exportable history required?"
    ]
  },
  security: {
    problemKind: "access awareness or site event",
    recommendedPathId: "privacy-aware-access-pilot",
    assumptions: [
      "The first version should detect and escalate events without over-collecting personal data.",
      "Locks, alarms, and cameras require privacy, consent, and professional review where relevant."
    ],
    options: [
      option(
        "door-event-alerts",
        "Door Event Alert Pilot",
        "Use door or gate sensors to show when a restricted area opens and who should be notified.",
        "beginner",
        "low",
        "A simple site-awareness need without cameras or lock automation.",
        [c.security.doorSensor, c.security.gateway, c.security.dashboard, c.security.notificationChannel],
        ["Door sensor reports open/closed state.", "Gateway forwards event.", "Dashboard logs time and zone.", "Responsible person receives an alert."],
        ["List doors or gates to monitor.", "Place contact sensors.", "Name alert recipients.", "Test open/closed events.", "Review false alarms."],
        ["Privacy-light.", "Beginner-friendly.", "Quick to validate."],
        ["Limited context.", "Battery sensors need maintenance.", "Does not control access."],
        ["Learn event telemetry.", "Build escalation rules.", "Plan privacy boundaries."]
      ),
      option(
        "privacy-aware-access-pilot",
        "Privacy-Aware Access And Occupancy Pilot",
        "Combine door, motion, and event timeline data so unusual access can be reviewed without jumping straight to cameras.",
        "beginner",
        "medium",
        "Offices, storerooms, workshops, or restricted zones that need practical awareness.",
        [c.security.doorSensor, c.security.motionSensor, c.security.gateway, c.security.dashboard, c.security.notificationChannel],
        ["Door sensor reports entry state.", "Motion sensor adds zone context.", "Gateway filters events.", "Dashboard shows timeline and status.", "Alert channel escalates unusual activity."],
        ["Map access zones and privacy limits.", "Place sensors where they answer the question.", "Configure event windows.", "Create escalation rules.", "Review privacy and false positives."],
        ["Better context than door sensors alone.", "Avoids camera-first design.", "Scales to multiple zones."],
        ["Needs privacy communication.", "Motion sensors can false alarm.", "Lock integration remains a separate project."],
        ["Understand access event design.", "Use privacy-aware sensing.", "Build escalation workflows."]
      ),
      option(
        "access-control-handoff",
        "Access Control Handoff Architecture",
        "Prepare the event logic, dashboard, and safety boundaries before integrating locks or alarm systems.",
        "advanced",
        "high",
        "Facilities where access monitoring may later connect to professional security systems.",
        [c.security.doorSensor, c.security.motionSensor, c.security.lockInterface, c.security.dashboard, c.security.notificationChannel],
        ["Sensors detect access state.", "Rules decide normal or unusual events.", "Dashboard stores audit notes.", "Optional lock or alarm interface stays professionally managed.", "Escalation reaches responsible people."],
        ["Document access policy.", "Specify certified hardware.", "Keep lock control out of the prototype.", "Test event logs.", "Prepare installer handoff."],
        ["Professional path.", "Clear privacy and safety boundaries.", "Supports future integration."],
        ["Not a DIY lock-control project.", "Higher cost.", "Needs policy and installer input."],
        ["Plan security system boundaries.", "Design audit trails.", "Prepare installer requirements."]
      )
    ],
    visualization: {
      title: "Recommended Access Awareness Setup",
      caption:
        "A privacy-aware access map showing entry sensors, local gateway, event dashboard, alerts, and optional professional access-control integration.",
      nodes: [
        { id: "site", label: "Restricted Zone", type: "environment", x: 90, y: 210 },
        { id: "door", label: "Door Sensor", type: "sensor", x: 255, y: 120 },
        { id: "motion", label: "Motion Sensor", type: "sensor", x: 255, y: 300 },
        { id: "gateway", label: "Site Gateway", type: "controller", x: 450, y: 210 },
        { id: "dashboard", label: "Event Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "alerts", label: "Manager Alerts", type: "user", x: 805, y: 210 },
        { id: "lock", label: "Optional Lock", type: "actuator", x: 640, y: 310 }
      ],
      links: [
        { from: "site", to: "door", label: "open/closed state" },
        { from: "site", to: "motion", label: "movement context" },
        { from: "door", to: "gateway", label: "entry event" },
        { from: "motion", to: "gateway", label: "motion event" },
        { from: "gateway", to: "dashboard", label: "event timeline" },
        { from: "dashboard", to: "alerts", label: "escalation" },
        { from: "dashboard", to: "lock", label: "professional control" }
      ]
    },
    course: {
      title: "Build A Privacy-Aware Access Monitor",
      promise: "Learn how access, motion, event timelines, privacy limits, and escalation work together.",
      modules: [
        { title: "Module 1: Define Access Events", outcome: "Name zones, events, owners, and privacy boundaries.", lessons: ["Map zones.", "Define unusual access.", "Set privacy boundaries."] },
        { title: "Module 2: Choose Sensors", outcome: "Select door and motion sensors without over-collecting.", lessons: ["Compare contact and motion sensors.", "Reduce false alarms.", "Avoid unnecessary cameras."] },
        { title: "Module 3: Build The Event Timeline", outcome: "Turn events into dashboard history and escalation.", lessons: ["Create event windows.", "Log acknowledgements.", "Escalate responsibly."] },
        { title: "Module 4: Prepare Safe Handoff", outcome: "Understand when locks, alarms, or professionals are needed.", lessons: ["Avoid DIY lock control.", "Write installer notes.", "Review legal and privacy limits."] }
      ]
    },
    risks: [
      "Access monitoring can create privacy and consent obligations.",
      "Motion sensors can produce false alarms without careful placement.",
      "Locks and alarms should not be controlled casually.",
      "Event data should be protected with appropriate access controls."
    ],
    nextQuestions: [
      "Which doors, rooms, or zones matter most?",
      "Are cameras explicitly needed, or should they be avoided?",
      "Who receives alerts and when?",
      "What privacy or consent rules apply?"
    ]
  },
  air_quality: {
    problemKind: "indoor air quality and ventilation",
    recommendedPathId: "iaq-ventilation-guidance-pilot",
    assumptions: [
      "The first version should make indoor conditions visible and recommend action before controlling HVAC.",
      "CO2, humidity, temperature, VOC, or particulate readings should be treated as guidance signals unless certified monitoring is required.",
      "Sensor placement matters: avoid direct vents, windows, corners, and unusual heat sources."
    ],
    options: [
      option(
        "portable-iaq-display",
        "Portable IAQ Visibility Pilot",
        "Start with a visible CO2, humidity, and temperature display in one or two rooms so staff can see when ventilation attention is needed.",
        "beginner",
        "low",
        "An office, classroom, salon, clinic waiting room, or small shared space that needs immediate visibility.",
        [c.air_quality.iaqSensor, c.air_quality.co2Display, c.air_quality.notificationChannel],
        [
          "IAQ sensor measures CO2, humidity, temperature, and optional VOC or PM2.5.",
          "Display shows traffic-light comfort state in the room.",
          "Simple threshold rule marks ventilation attention needed.",
          "Prompt is sent to staff when the room stays outside the comfort band."
        ],
        [
          "Pick one or two occupied rooms with recurring comfort complaints.",
          "Place sensors at breathing-zone height away from vents, windows, and direct sunlight.",
          "Set initial CO2, humidity, and temperature bands.",
          "Use the display and phone prompt for one week.",
          "Review whether prompts led to ventilation or humidity action."
        ],
        ["Very beginner-friendly.", "No HVAC integration needed.", "Makes the problem visible quickly."],
        ["Limited room coverage.", "Consumer sensors need calibration awareness.", "Staff still need to respond manually."],
        ["Understand IAQ signals.", "Learn sensor placement.", "Turn comfort thresholds into useful prompts."]
      ),
      option(
        "iaq-ventilation-guidance-pilot",
        "IAQ And Ventilation Guidance Pilot",
        "Combine room IAQ sensors, dashboard trends, and ventilation recommendation rules so the user can see when CO2, humidity, or air quality needs attention.",
        "beginner",
        "medium",
        "A practical MVP for offices that need healthier comfort decisions before investing in HVAC automation.",
        [
          c.air_quality.iaqSensor,
          c.air_quality.gateway,
          c.air_quality.rulesEngine,
          c.air_quality.dashboard,
          c.air_quality.notificationChannel
        ],
        [
          "Room sensors measure CO2, humidity, temperature, and optional VOC or PM2.5.",
          "Gateway or cloud connector forwards readings to the dashboard.",
          "Rules compare readings against comfort and ventilation thresholds.",
          "Dashboard shows room status, trend, and recommended action.",
          "Staff receive prompts to ventilate, inspect humidity, or review filtration."
        ],
        [
          "Map the rooms or comfort zones that need separate readings.",
          "Choose IAQ sensors with the right signals and data export path.",
          "Place sensors away from vents, windows, and direct heat sources.",
          "Build a dashboard with CO2, humidity, particulate/VOC, and device-health rows.",
          "Run recommendation-only alerts before discussing HVAC integration."
        ],
        ["Targets the actual office air-quality problem.", "Creates useful dashboard evidence.", "Keeps HVAC control safe and advisory at first."],
        ["Sensor accuracy and calibration must be managed.", "Ventilation action may depend on building constraints.", "HVAC integration is a later professional step."],
        ["Learn indoor-air telemetry.", "Design comfort thresholds.", "Build ventilation recommendation workflows."]
      ),
      option(
        "hvac-advisory-integration",
        "HVAC Advisory Integration Stack",
        "Add facilities workflow or BMS/HVAC advisory integration after the IAQ dashboard proves which rooms need action.",
        "advanced",
        "high",
        "Facilities teams or consultants preparing a more professional smart-building handoff.",
        [
          c.air_quality.iaqSensor,
          c.air_quality.gateway,
          c.air_quality.rulesEngine,
          c.air_quality.hvacInterface,
          c.air_quality.dashboard,
          c.air_quality.notificationChannel
        ],
        [
          "IAQ sensors report room comfort and ventilation state.",
          "Rules classify CO2, humidity, VOC, or particulate conditions.",
          "Dashboard ranks rooms by attention needed.",
          "Facilities workflow receives advisory actions.",
          "Optional HVAC/BMS interface is reviewed before any control is enabled."
        ],
        [
          "Define room zones, comfort targets, and occupant communication.",
          "Verify IAQ sensor accuracy, calibration, and export path.",
          "Build room comparison and alert history.",
          "Create facilities response workflow.",
          "Review HVAC/BMS integration with a qualified professional."
        ],
        ["Most scalable for offices.", "Supports facilities handoff.", "Can become a serious paid workspace."],
        ["Higher setup complexity.", "HVAC integration depends on building systems.", "Professional review is required before control."],
        ["Plan smart-building IAQ architecture.", "Create room-ranking dashboards.", "Prepare HVAC advisory handoff."]
      )
    ],
    visualization: {
      title: "Recommended IAQ And Ventilation Monitoring Setup",
      caption:
        "A representational IAQ architecture showing room sensors, gateway, ventilation rules, comfort dashboard, staff prompts, and optional HVAC advisory integration.",
      nodes: [
        { id: "site", label: "Office Rooms", type: "environment", x: 90, y: 210 },
        { id: "iaq", label: "IAQ Sensor", type: "sensor", x: 255, y: 110 },
        { id: "display", label: "CO2 Display", type: "sensor", x: 255, y: 310 },
        { id: "gateway", label: "IAQ Gateway", type: "network", x: 450, y: 210 },
        { id: "rules", label: "Ventilation Rules", type: "cloud", x: 620, y: 120 },
        { id: "dashboard", label: "Comfort Dashboard", type: "cloud", x: 650, y: 310 },
        { id: "staff", label: "Staff Prompts", type: "user", x: 805, y: 210 },
        { id: "hvac", label: "HVAC Advisory", type: "actuator", x: 805, y: 330 }
      ],
      links: [
        { from: "site", to: "iaq", label: "CO2 humidity PM data" },
        { from: "site", to: "display", label: "room status" },
        { from: "iaq", to: "gateway", label: "IAQ telemetry" },
        { from: "display", to: "gateway", label: "local comfort state" },
        { from: "gateway", to: "rules", label: "room readings" },
        { from: "rules", to: "dashboard", label: "threshold status" },
        { from: "dashboard", to: "staff", label: "ventilation prompt" },
        { from: "rules", to: "hvac", label: "advisory only" }
      ]
    },
    course: {
      title: "Build An Indoor Air Quality IoT Monitor",
      promise:
        "Learn how CO2, humidity, temperature, VOC or particulate readings, ventilation prompts, and dashboard trends become a safe IAQ guidance system.",
      modules: [
        { title: "Module 1: Understand The IAQ Problem", outcome: "Define rooms, comfort signals, thresholds, and the decision staff need to make.", lessons: ["Explain CO2, humidity, temperature, VOC, and particulate signals.", "Choose the first rooms to monitor.", "Keep recommendations separate from HVAC control."] },
        { title: "Module 2: Choose IAQ Hardware", outcome: "Select sensors, displays, gateways, and data export paths for indoor spaces.", lessons: ["Compare CO2 and multi-sensor IAQ devices.", "Place sensors away from vents and windows.", "Plan calibration and device health checks."] },
        { title: "Module 3: Build The Ventilation Data Flow", outcome: "Trace readings from rooms to dashboard, rules, and prompts.", lessons: ["Send room readings to a dashboard.", "Create threshold and duration rules.", "Design staff prompts that are useful, not noisy."] },
        { title: "Module 4: Prove The Comfort Story", outcome: "Use trends and response notes to decide whether HVAC integration is justified.", lessons: ["Review poor-air-quality windows.", "Compare room patterns.", "Prepare facilities handoff notes."] }
      ]
    },
    risks: [
      "IAQ sensors guide decisions but may not meet statutory or occupational-hygiene measurement requirements.",
      "CO2 is a ventilation proxy, not a complete air-quality diagnosis.",
      "Humidity recommendations should consider mold risk, comfort, and building constraints.",
      "HVAC automation should stay advisory until facilities or HVAC professionals review the building system."
    ],
    nextQuestions: [
      "Which rooms have comfort, humidity, or stale-air complaints?",
      "Do you need CO2 only, or also VOC/PM2.5 particulate readings?",
      "Who should receive ventilation or humidity prompts?",
      "Is HVAC integration allowed, or should the first version stay advisory?"
    ]
  },
  industrial: {
    problemKind: "industrial asset or maintenance",
    recommendedPathId: "asset-condition-pilot",
    assumptions: [
      "The first version should monitor and alert before controlling production equipment.",
      "Industrial installs need safe mounting, protected cabling, and qualified review near machinery or electrical panels."
    ],
    options: [
      option(
        "runtime-visibility",
        "Runtime Visibility Pilot",
        "Track whether one or two assets are running normally before adding richer condition monitoring.",
        "beginner",
        "low",
        "Workshops or small facilities that need basic asset visibility.",
        [c.industrial.runtimeSensor, c.industrial.gateway, c.industrial.dashboard],
        ["Runtime sensor detects asset state.", "Gateway forwards state.", "Dashboard shows run history.", "User reviews anomalies."],
        ["Choose one asset.", "Use non-invasive runtime detection.", "Build run-history dashboard.", "Set simple alert windows.", "Review before adding sensors."],
        ["Simple first step.", "Avoids equipment control.", "Useful for baselining."],
        ["Limited fault detail.", "Needs safe mounting.", "Manual investigation still required."],
        ["Learn runtime telemetry.", "Build asset baselines.", "Understand safe mounting."]
      ),
      option(
        "asset-condition-pilot",
        "Asset Condition Monitoring Pilot",
        "Combine vibration, temperature, runtime, gateway logic, and a maintenance dashboard to surface early anomaly patterns.",
        "intermediate",
        "medium",
        "Teams that want earlier maintenance warnings without touching control systems.",
        [c.industrial.vibrationSensor, c.industrial.runtimeSensor, c.industrial.gateway, c.industrial.dashboard, c.industrial.notificationChannel],
        ["Condition sensor measures vibration or heat.", "Runtime signal adds operating context.", "Gateway filters readings.", "Dashboard shows asset trend and anomaly state.", "Technician receives alerts for review."],
        ["List critical assets and downtime cost.", "Choose safe sensor mounting.", "Confirm network and enclosure needs.", "Build asset health dashboard.", "Tune alerts before changing maintenance routines."],
        ["Targets downtime risk.", "Does not control machinery.", "Creates maintenance queue data."],
        ["Sensor placement is critical.", "False positives need tuning.", "Industrial hardware may cost more."],
        ["Learn condition monitoring.", "Build anomaly workflows.", "Plan maintenance handoff."]
      ),
      option(
        "industrial-edge-stack",
        "Industrial Edge Monitoring Stack",
        "Use rugged gateways, protocol integration, dashboards, and maintenance workflows for production-grade monitoring.",
        "advanced",
        "high",
        "Industrial sites where reliability and integration justify a stronger architecture.",
        [c.industrial.vibrationSensor, c.industrial.runtimeSensor, c.industrial.gateway, c.industrial.dashboard, c.industrial.notificationChannel],
        ["Sensors and PLC/status data reach the edge gateway.", "Gateway filters and buffers telemetry.", "Dashboard groups assets by line or zone.", "Rules generate maintenance actions.", "Alerts route to technicians or CMMS."],
        ["Define asset hierarchy.", "Choose rugged sensors and gateway.", "Verify protocols.", "Build dashboards and alert queue.", "Document production safety boundaries."],
        ["Best scalability.", "Supports professional integrations.", "Improves maintenance visibility."],
        ["Higher complexity.", "May require industrial integrator.", "Needs cybersecurity and safety review."],
        ["Specify industrial protocols.", "Design edge buffering.", "Prepare production deployment notes."]
      )
    ],
    visualization: {
      title: "Recommended Asset Condition Monitoring Setup",
      caption:
        "An industrial IoT map showing condition sensors, runtime context, edge gateway, maintenance dashboard, and technician alerts.",
      nodes: [
        { id: "site", label: "Machine Area", type: "environment", x: 90, y: 210 },
        { id: "vibration", label: "Vibration Sensor", type: "sensor", x: 255, y: 120 },
        { id: "runtime", label: "Runtime Sensor", type: "sensor", x: 255, y: 300 },
        { id: "gateway", label: "Edge Gateway", type: "controller", x: 450, y: 210 },
        { id: "dashboard", label: "Maintenance Dashboard", type: "cloud", x: 650, y: 130 },
        { id: "tech", label: "Technician Alerts", type: "user", x: 805, y: 210 }
      ],
      links: [
        { from: "site", to: "vibration", label: "condition signal" },
        { from: "site", to: "runtime", label: "runtime context" },
        { from: "vibration", to: "gateway", label: "condition telemetry" },
        { from: "runtime", to: "gateway", label: "asset state" },
        { from: "gateway", to: "dashboard", label: "asset health" },
        { from: "dashboard", to: "tech", label: "maintenance alert" }
      ]
    },
    course: {
      title: "Build An Asset Condition IoT Monitor",
      promise: "Learn how runtime, vibration, anomaly, and maintenance signals become early-warning workflows.",
      modules: [
        { title: "Module 1: Map Asset Risk", outcome: "Define assets, downtime cost, and early-warning signals.", lessons: ["List critical assets.", "Choose signals.", "Set response owners."] },
        { title: "Module 2: Place Sensors Safely", outcome: "Select vibration/runtime sensors and safe mounting.", lessons: ["Compare sensor types.", "Protect cabling.", "Avoid moving parts."] },
        { title: "Module 3: Build Asset Dashboard", outcome: "Turn telemetry into trend, anomaly, and maintenance queue views.", lessons: ["Build baseline trends.", "Create anomaly rules.", "Log technician actions."] },
        { title: "Module 4: Prepare Production Handoff", outcome: "Document safety, integration, and cybersecurity needs.", lessons: ["Plan edge gateway.", "Review protocols.", "Prepare installer notes."] }
      ]
    },
    risks: [
      "Unsafe mounting near moving machinery can create hazards.",
      "Industrial electrical or PLC work needs qualified personnel.",
      "Anomaly alerts need baseline data before they are trusted.",
      "Production systems need cybersecurity and change-control review."
    ],
    nextQuestions: [
      "Which assets cause the most downtime?",
      "Can sensors be mounted safely without stopping production?",
      "Is Wi-Fi reliable near machines, or is wired/industrial networking needed?",
      "Who receives maintenance alerts?"
    ]
  },
  generic: {
    problemKind: "general IoT telemetry",
    recommendedPathId: "general-monitoring-pilot",
    assumptions: [
      "The first version should define the signal, dashboard, alert, and response before automation.",
      "The safest MVP is a monitored pilot with clear thresholds and human review."
    ],
    options: [
      option(
        "simple-sensor-pilot",
        "Simple Sensor Pilot",
        "Choose one physical signal, send it to a dashboard, and learn whether it predicts the operational problem.",
        "beginner",
        "low",
        "A vague idea that needs a safe first proof point.",
        [c.generic.sensor, c.generic.gateway, c.generic.dashboard],
        ["Sensor measures the selected condition.", "Gateway sends readings.", "Dashboard shows current state and trend.", "User reviews events."],
        ["Name the condition to monitor.", "Pick one zone.", "Connect one sensor.", "Create a simple dashboard.", "Review data before expanding."],
        ["Low-risk start.", "Easy to learn from.", "Flexible."],
        ["May be too narrow.", "Needs clearer success criteria.", "No automation yet."],
        ["Learn basic telemetry.", "Build a dashboard.", "Define thresholds."]
      ),
      option(
        "general-monitoring-pilot",
        "General IoT Monitoring Pilot",
        "Combine sensors, gateway, dashboard, and alert rules around the user's actual operational decision.",
        "beginner",
        "medium",
        "Users who know the problem but need help turning it into an IoT architecture.",
        [c.generic.sensor, c.generic.gateway, c.generic.rulesEngine, c.generic.dashboard, c.generic.notificationChannel],
        ["Sensor captures the real-world condition.", "Gateway forwards telemetry.", "Rules detect threshold or anomaly events.", "Dashboard shows state and trend.", "Alert channel prompts a response."],
        ["Clarify the monitored signal.", "Map zones and connectivity.", "Choose compatible sensor and gateway.", "Build dashboard and rules.", "Run alert-only before automation."],
        ["Works across many IoT use cases.", "Keeps the decision clear.", "Ready for later specialization."],
        ["Less specific than a domain template.", "Hardware choices need validation.", "Savings or value assumptions are rough."],
        ["Understand generic IoT architecture.", "Trace data flow.", "Create safe alert rules."]
      ),
      option(
        "workflow-integration-stack",
        "Workflow Integration Stack",
        "Add integrations to business tools after the monitoring pilot proves what action should happen.",
        "advanced",
        "high",
        "Teams that need IoT data to trigger tickets, reports, or workflows.",
        [c.generic.sensor, c.generic.gateway, c.generic.rulesEngine, c.generic.dashboard, c.generic.notificationChannel],
        ["Sensor telemetry reaches gateway.", "Rules classify events.", "Dashboard shows operations state.", "Workflow tool receives action payload.", "Team reviews and closes events."],
        ["Define business workflow.", "Select dashboard and rules engine.", "Map payload fields.", "Test event handoff.", "Document ownership."],
        ["More business value.", "Integrates with real operations.", "Scales beyond one dashboard."],
        ["Needs clearer process design.", "More setup.", "Can overcomplicate an early MVP."],
        ["Design workflow payloads.", "Plan integrations.", "Create operational handoff."]
      )
    ],
    visualization: {
      title: "Recommended IoT Telemetry Setup",
      caption:
        "A generic IoT architecture showing sensor, gateway, rules, dashboard, alert, and optional workflow integration.",
      nodes: [
        { id: "site", label: "Problem Area", type: "environment", x: 90, y: 210 },
        { id: "sensor", label: "Primary Sensor", type: "sensor", x: 255, y: 210 },
        { id: "gateway", label: "IoT Gateway", type: "network", x: 450, y: 210 },
        { id: "rules", label: "Rules Engine", type: "cloud", x: 640, y: 130 },
        { id: "dashboard", label: "Operations Dashboard", type: "cloud", x: 640, y: 310 },
        { id: "user", label: "User Alerts", type: "user", x: 805, y: 210 }
      ],
      links: [
        { from: "site", to: "sensor", label: "physical signal" },
        { from: "sensor", to: "gateway", label: "sensor telemetry" },
        { from: "gateway", to: "rules", label: "event stream" },
        { from: "rules", to: "dashboard", label: "state and trend" },
        { from: "dashboard", to: "user", label: "action prompt" }
      ]
    },
    course: {
      title: "Build A Practical IoT Telemetry Pilot",
      promise: "Learn how to turn a real-world signal into dashboard state, alerts, and safe next actions.",
      modules: [
        { title: "Module 1: Define The Signal", outcome: "Name what should be measured and why.", lessons: ["Describe the event.", "Choose one pilot zone.", "Define success."] },
        { title: "Module 2: Choose Components", outcome: "Select sensor, gateway, and dashboard pieces.", lessons: ["Pick compatible hardware.", "Check power and network.", "Plan safe installation."] },
        { title: "Module 3: Trace Data Flow", outcome: "Map readings to rules, alerts, and dashboard views.", lessons: ["Send telemetry.", "Create thresholds.", "Show device health."] },
        { title: "Module 4: Expand Safely", outcome: "Decide what to save, export, or automate next.", lessons: ["Review baseline data.", "Tune alerts.", "Plan next integration."] }
      ]
    },
    risks: [
      "A vague problem can lead to buying the wrong sensor.",
      "Connectivity and power constraints should be tested before scaling.",
      "Automation should wait until the dashboard and alert behavior are trusted.",
      "Supplier claims need validation against the actual environment."
    ],
    nextQuestions: [
      "What physical signal should be measured first?",
      "Where will the first sensor be placed?",
      "Who receives alerts?",
      "What action should happen when the dashboard changes?"
    ]
  }
};

function getEnvironmentLabel(environment: SolutionRequest["environment"]) {
  return environment.replace("_", " ");
}

export function buildFallbackSolution(request: SolutionRequest): SolutionResponse {
  const requestText = [
    request.problem,
    request.environment,
    request.region,
    request.constraints
  ]
    .filter(Boolean)
    .join(" ");
  const isGeyserEnergyControl = isGeyserEnergyControlText(requestText);
  const useCase = isGeyserEnergyControl ? "energy" : identifyUseCaseFromRequest(request);
  const blueprint = isGeyserEnergyControl
    ? geyserEnergyBlueprint
    : fallbackBlueprints[useCase];
  const environmentLabel = getEnvironmentLabel(request.environment);
  const regionLine = request.region
    ? `The user may need region-specific device certification and supplier options for ${request.region}.`
    : "The user has not specified a region yet, so supplier guidance should stay general.";

  return {
    source: "fallback",
    generatedAt: new Date().toISOString(),
    problemSummary: `The user wants an IoT approach for a ${blueprint.problemKind} problem in a ${environmentLabel} setting: ${request.problem}`,
    assumptions: [
      "The site has usable connectivity or can support a local gateway.",
      ...blueprint.assumptions,
      regionLine,
      request.constraints || "No special constraints were provided."
    ],
    recommendedPathId: blueprint.recommendedPathId,
    options: blueprint.options,
    visualization: blueprint.visualization,
    course: blueprint.course,
    risks: blueprint.risks,
    nextQuestions: blueprint.nextQuestions
  };
}
