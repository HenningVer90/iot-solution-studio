import { energyMonitoringComponents } from "@/lib/catalog";
import type { SolutionRequest, SolutionResponse } from "@/types/solution";

export function buildFallbackSolution(request: SolutionRequest): SolutionResponse {
  const environmentLabel = request.environment.replace("_", " ");
  const regionLine = request.region
    ? `The user may need region-specific device certification and supplier options for ${request.region}.`
    : "The user has not specified a region yet, so supplier guidance should stay general.";

  return {
    source: "fallback",
    generatedAt: new Date().toISOString(),
    problemSummary: `The user wants an IoT approach for an energy-usage problem in a ${environmentLabel} setting: ${request.problem}`,
    assumptions: [
      "The site has usable Wi-Fi or can support a local gateway.",
      "The first version should measure and alert before it controls high-risk electrical loads.",
      regionLine,
      request.constraints || "No special constraints were provided."
    ],
    recommendedPathId: "balanced-monitoring",
    options: [
      {
        id: "plug-level-audit",
        title: "Plug-Level Energy Audit",
        summary:
          "Start with energy-monitoring smart plugs on the most suspicious appliances, then use schedules and alerts to reduce waste.",
        complexity: "beginner",
        estimatedBudget: "low",
        bestFor:
          "A quick prototype where the user wants proof before touching circuits or hiring an installer.",
        coreComponents: [
          energyMonitoringComponents.smartPlug,
          energyMonitoringComponents.dashboard,
          energyMonitoringComponents.notificationChannel
        ],
        dataFlow: [
          "Smart plug measures appliance energy use.",
          "Readings are sent to a dashboard over Wi-Fi.",
          "Dashboard rules detect unusual after-hours usage.",
          "User receives an alert or switches the device off remotely."
        ],
        buildSteps: [
          "Pick two or three appliances or plug-in loads to monitor first.",
          "Install energy-monitoring smart plugs rated for each load.",
          "Connect the plugs to a dashboard or vendor app.",
          "Create an after-hours rule for high usage.",
          "Review one week of usage before adding automation."
        ],
        pros: [
          "Fastest way to learn from real data.",
          "Low installation risk.",
          "Good beginner project."
        ],
        cons: [
          "Only works for plug-in loads.",
          "Does not monitor whole-circuit consumption.",
          "Vendor apps may limit data export."
        ],
        learningOutcomes: [
          "Understand energy monitoring basics.",
          "Learn how thresholds and alerts work.",
          "Practice turning sensor readings into actions."
        ]
      },
      {
        id: "balanced-monitoring",
        title: "Balanced Circuit Monitoring With Occupancy Context",
        summary:
          "Use non-invasive current clamps, occupancy sensing, and a gateway to detect when energy usage does not match real activity.",
        complexity: request.skillLevel === "beginner" ? "beginner" : "intermediate",
        estimatedBudget: request.budget === "low" ? "medium" : request.budget,
        bestFor:
          "A practical MVP that can explain waste, trigger alerts, and later support automation.",
        coreComponents: [
          energyMonitoringComponents.clampMeter,
          energyMonitoringComponents.occupancySensor,
          energyMonitoringComponents.gateway,
          energyMonitoringComponents.dashboard,
          energyMonitoringComponents.notificationChannel
        ],
        dataFlow: [
          "Current clamp monitors lighting or appliance circuit usage.",
          "Occupancy sensor checks whether people are present.",
          "Gateway combines energy and presence data.",
          "Dashboard compares usage against opening hours.",
          "Owner receives an alert when energy remains high after closing."
        ],
        buildSteps: [
          "Map the circuits or zones that seem responsible for waste.",
          "Ask an electrician to install current clamps if the distribution board must be opened.",
          "Place occupancy sensors in the relevant zones.",
          "Connect sensors to a local gateway.",
          "Create dashboard rules for after-hours usage.",
          "Run in alert-only mode before adding automatic shutoff."
        ],
        pros: [
          "Balances cost, insight, and future automation.",
          "Explains whether high usage is expected or wasteful.",
          "Can grow into a serious product feature."
        ],
        cons: [
          "May need professional installation.",
          "Requires more setup than smart plugs.",
          "Occupancy sensing can need calibration."
        ],
        learningOutcomes: [
          "Learn sensor fusion: combining energy and occupancy data.",
          "Understand gateway-based IoT architecture.",
          "Design safer alert-first automation."
        ]
      },
      {
        id: "facility-energy-gateway",
        title: "Professional Energy Gateway",
        summary:
          "Install a commercial energy monitor or building gateway that tracks multiple circuits and exposes reliable dashboards and alerts.",
        complexity: "advanced",
        estimatedBudget: "high",
        bestFor:
          "A serious business installation where reliability, reporting, and future integrations matter.",
        coreComponents: [
          energyMonitoringComponents.clampMeter,
          energyMonitoringComponents.gateway,
          energyMonitoringComponents.relay,
          energyMonitoringComponents.dashboard,
          energyMonitoringComponents.notificationChannel
        ],
        dataFlow: [
          "Commercial gateway reads multiple circuits.",
          "Dashboard groups readings by zone or load type.",
          "Rules detect anomalies and after-hours usage.",
          "Optional relays or contactors control approved non-critical loads.",
          "Reports show trends and estimated savings."
        ],
        buildSteps: [
          "Define the circuits, zones, and reporting goals.",
          "Choose a certified energy gateway and compatible current transformers.",
          "Have a qualified installer wire and commission the system.",
          "Configure dashboards and alert thresholds.",
          "Review data before enabling control features."
        ],
        pros: [
          "Most scalable option.",
          "Better reporting and reliability.",
          "Closer to a commercial-grade product."
        ],
        cons: [
          "Higher upfront cost.",
          "Requires professional installation.",
          "Less beginner-friendly."
        ],
        learningOutcomes: [
          "Understand professional IoT deployment planning.",
          "Learn how energy reports become business value.",
          "Practice specifying requirements for installers."
        ]
      }
    ],
    visualization: {
      title: "Recommended Energy Monitoring Setup",
      caption:
        "A representational view of how circuit monitoring, occupancy sensing, a gateway, dashboard, and phone alerts work together after the solution is generated.",
      nodes: [
        { id: "store", label: "Problem Area", type: "environment", x: 90, y: 210 },
        { id: "clamp", label: "Current Clamp", type: "sensor", x: 260, y: 120 },
        { id: "occupancy", label: "Occupancy Sensor", type: "sensor", x: 260, y: 300 },
        { id: "gateway", label: "IoT Gateway", type: "controller", x: 450, y: 210 },
        { id: "dashboard", label: "Energy Dashboard", type: "cloud", x: 640, y: 130 },
        { id: "alerts", label: "Phone Alerts", type: "user", x: 805, y: 210 },
        { id: "relay", label: "Optional Smart Relay", type: "actuator", x: 640, y: 310 }
      ],
      links: [
        { from: "store", to: "clamp", label: "circuit load" },
        { from: "store", to: "occupancy", label: "presence" },
        { from: "clamp", to: "gateway", label: "power data" },
        { from: "occupancy", to: "gateway", label: "activity data" },
        { from: "gateway", to: "dashboard", label: "telemetry" },
        { from: "dashboard", to: "alerts", label: "after-hours alert" },
        { from: "dashboard", to: "relay", label: "optional control" },
        { from: "relay", to: "store", label: "safe switching" }
      ]
    },
    course: {
      title: "Build An Energy-Waste IoT Monitor",
      promise:
        "Learn how to turn an energy-usage problem into a measured, visual, and alert-driven IoT solution.",
      modules: [
        {
          title: "Module 1: Understand The Energy Problem",
          outcome: "Define the loads, zones, and behavior you need to measure.",
          lessons: [
            "How to describe energy waste clearly",
            "How to choose a first monitoring zone",
            "Why alert-only mode is safer than instant automation"
          ]
        },
        {
          title: "Module 2: Pick The Right Sensors",
          outcome: "Choose between smart plugs, current clamps, and occupancy sensors.",
          lessons: [
            "Smart plugs versus circuit monitoring",
            "Current clamp safety basics",
            "When occupancy context matters"
          ]
        },
        {
          title: "Module 3: Build The Data Flow",
          outcome: "Connect sensor readings to a dashboard and alert rule.",
          lessons: [
            "Gateway basics",
            "Sending readings to a dashboard",
            "Creating after-hours thresholds"
          ]
        },
        {
          title: "Module 4: Turn Insight Into Action",
          outcome: "Use the data to decide whether alerts, schedules, or automation should come next.",
          lessons: [
            "Reading usage trends",
            "Designing safe control rules",
            "Planning the next version"
          ]
        }
      ]
    },
    risks: [
      "Any work inside a distribution board or on mains circuits should involve a qualified electrician.",
      "Supplier availability and device certification vary by region.",
      "Automated shutoff should be tested carefully so it does not interrupt critical equipment.",
      "Energy savings should be estimated from measured baseline data, not guessed before monitoring."
    ],
    nextQuestions: [
      "Which loads are suspected of wasting the most energy?",
      "Does the site already have reliable Wi-Fi where sensors would be placed?",
      "Is the first goal visibility, alerts, or automatic control?",
      "Are there any critical devices that must never be switched off automatically?"
    ]
  };
}
