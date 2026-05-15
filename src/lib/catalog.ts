import type { ComponentItem } from "@/types/solution";

export const energyMonitoringComponents: Record<string, ComponentItem> = {
  smartPlug: {
    name: "Energy-monitoring smart plug",
    purpose: "Measures appliance-level power usage and can switch devices off on a schedule.",
    buyingGuidance:
      "Search electronics retailers or marketplaces for smart plugs with energy monitoring, local voltage support, and an open integration path.",
    safetyNote: "Only use plugs rated for the appliance load."
  },
  clampMeter: {
    name: "Non-invasive current clamp sensor",
    purpose: "Measures current flowing through a circuit without cutting the wire.",
    buyingGuidance:
      "Look for split-core current transformer clamps compatible with ESP32, Arduino, Shelly, or commercial energy monitors.",
    safetyNote:
      "Installation inside a distribution board should be handled by a qualified electrician."
  },
  occupancySensor: {
    name: "PIR or mmWave occupancy sensor",
    purpose: "Detects whether people are present before deciding whether energy usage is expected.",
    buyingGuidance:
      "Buy PIR sensors for simple motion detection or mmWave sensors for more accurate presence detection.",
    safetyNote: ""
  },
  gateway: {
    name: "Wi-Fi IoT gateway or microcontroller",
    purpose: "Collects sensor readings and sends them to a dashboard or automation service.",
    buyingGuidance:
      "For prototypes, search for ESP32 dev boards. For commercial installs, compare Shelly, Sonoff, Arduino, or industrial gateways.",
    safetyNote: ""
  },
  relay: {
    name: "Smart relay or contactor",
    purpose: "Switches lighting or non-critical loads after rules are triggered.",
    buyingGuidance:
      "Search for certified smart relays, DIN-rail relays, or contactors that match the load and installation environment.",
    safetyNote:
      "Mains switching should be designed and installed by a qualified electrician."
  },
  dashboard: {
    name: "Energy dashboard",
    purpose: "Shows trends, alerts, and after-hours usage patterns.",
    buyingGuidance:
      "Start with Home Assistant, ThingsBoard, Blynk, Grafana, or a vendor dashboard before building a custom dashboard.",
    safetyNote: ""
  },
  notificationChannel: {
    name: "Phone alert channel",
    purpose: "Notifies the owner when usage stays high outside normal hours.",
    buyingGuidance:
      "Use email, SMS, WhatsApp provider APIs, push notifications, or the dashboard app's built-in alerting.",
    safetyNote: ""
  }
};

export const iotComponentCatalog = {
  energy: energyMonitoringComponents,
  water: {
    leakSensor: {
      name: "Leak rope or point water sensor",
      purpose: "Detects water at leak-prone pipes, pump rooms, tanks, restrooms, or plant areas.",
      buyingGuidance:
        "Compare battery life, IP rating, probe length, alarm output, LoRaWAN/Wi-Fi support, and whether the sensor can report dry/wet state to your dashboard.",
      safetyNote: "Use waterproof enclosures and keep electronics away from submerged or high-pressure plumbing."
    },
    levelSensor: {
      name: "Ultrasonic or pressure level sensor",
      purpose: "Measures tank, dam, bin, or reservoir level without manually checking the site.",
      buyingGuidance:
        "Search for level sensors that match the tank depth, outdoor rating, mounting distance, power source, and gateway protocol.",
      safetyNote: "Outdoor and water-adjacent installs need sealed cabling, strain relief, and safe mounting."
    },
    flowMeter: {
      name: "Inline or clamp-on flow sensor",
      purpose: "Measures water movement so abnormal flow, pump runtime, or consumption changes are visible.",
      buyingGuidance:
        "Verify pipe diameter, flow range, pressure rating, pulse/MQTT output, and whether plumbing work is needed.",
      safetyNote: "Use qualified plumbing help for pressurized lines or any change to potable-water systems."
    },
    gateway: {
      name: "LoRaWAN or Wi-Fi gateway",
      purpose: "Collects water sensor readings from indoor and outdoor points and sends them to the dashboard.",
      buyingGuidance:
        "Choose Wi-Fi for short indoor runs, LoRaWAN for long outdoor distance, or cellular where no local network exists.",
      safetyNote: ""
    },
    dashboard: {
      name: "Water operations dashboard",
      purpose: "Shows leak state, level trend, pump runtime, flow history, and alert acknowledgement.",
      buyingGuidance:
        "Start with a vendor dashboard, ThingsBoard, Node-RED Dashboard, Grafana, or a custom web dashboard with alert history.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Urgent alert channel",
      purpose: "Escalates leak, overflow, low-level, or abnormal-flow events to the responsible person.",
      buyingGuidance:
        "Use push notifications, SMS, WhatsApp, email, or voice escalation depending on how urgent the water event is.",
      safetyNote: ""
    },
    valve: {
      name: "Optional shutoff valve or pump relay",
      purpose: "Can stop flow or pump operation after the monitoring logic is proven and safety reviewed.",
      buyingGuidance:
        "Compare valve type, pipe size, fail-safe behavior, manual override, power requirements, and local certification.",
      safetyNote:
        "Keep control advisory-only until plumbing, pump protection, and manual override have been reviewed."
    }
  },
  agriculture: {
    soilSensor: {
      name: "Soil moisture sensor",
      purpose: "Measures growing-zone moisture so irrigation decisions can be based on real conditions.",
      buyingGuidance:
        "Prefer capacitive or commercial probes rated for the soil type, cable length, outdoor exposure, and dashboard protocol.",
      safetyNote: "Protect probes and cables from water ingress, tools, animals, and routine farm work."
    },
    climateSensor: {
      name: "Temperature and humidity sensor",
      purpose: "Tracks growing-condition drift in a greenhouse, tunnel, nursery, or farm storage area.",
      buyingGuidance:
        "Compare accuracy, radiation shielding, condensation tolerance, battery life, and LoRaWAN/Wi-Fi range.",
      safetyNote: ""
    },
    lightSensor: {
      name: "Light or PAR sensor",
      purpose: "Adds context for shade, ventilation, crop stress, and daily growing-condition decisions.",
      buyingGuidance:
        "Use a PAR sensor for crop-specific decisions or a lower-cost light sensor for early trend monitoring.",
      safetyNote: ""
    },
    gateway: {
      name: "Farm IoT gateway",
      purpose: "Moves greenhouse or field readings into a dashboard across Wi-Fi, LoRaWAN, or cellular.",
      buyingGuidance:
        "Select the gateway around distance, enclosure rating, power availability, SIM costs, and sensor protocol.",
      safetyNote: ""
    },
    dashboard: {
      name: "Grower dashboard",
      purpose: "Shows climate bands, soil moisture, care actions, sensor health, and daily recommendations.",
      buyingGuidance:
        "Start with a simple dashboard that supports alerts, trend views, and manual notes before automating pumps or fans.",
      safetyNote: ""
    },
    actuator: {
      name: "Optional irrigation or fan relay",
      purpose: "Controls pumps, fans, vents, or shade only after advisory rules are proven.",
      buyingGuidance:
        "Compare load rating, enclosure rating, manual override, local certification, and pump/fan protection requirements.",
      safetyNote:
        "Do not automate farm equipment without manual override, dry-run protection, and a safe failure mode."
    }
  },
  cold_chain: {
    temperatureProbe: {
      name: "Cold-chain temperature probe",
      purpose: "Measures fridge, freezer, chiller, or storage-room temperature where stock is at risk.",
      buyingGuidance:
        "Look for food-safe probes, calibration support, battery life, alert latency, and range through cold-room walls.",
      safetyNote: "Use food-safe mounting and avoid any install that interrupts refrigeration power or airflow."
    },
    doorSensor: {
      name: "Door-open sensor",
      purpose: "Adds context when temperature drift is caused by doors being open too long.",
      buyingGuidance:
        "Choose magnetic or contact sensors with suitable battery life, cold tolerance, and dashboard integration.",
      safetyNote: ""
    },
    gateway: {
      name: "Cold-room gateway",
      purpose: "Relays probe and door readings to cloud storage, local dashboard, or alerting service.",
      buyingGuidance:
        "Check whether Wi-Fi reaches the cold unit; otherwise compare LoRaWAN or wired gateways.",
      safetyNote: ""
    },
    dashboard: {
      name: "Temperature compliance dashboard",
      purpose: "Shows live temperature, door events, alert acknowledgements, and exportable history.",
      buyingGuidance:
        "Prioritize exportable logs, threshold history, and user acknowledgement for stock or compliance conversations.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Escalation alert channel",
      purpose: "Sends urgent alerts when temperature, door-open, or probe-health thresholds are exceeded.",
      buyingGuidance:
        "Use SMS, push, WhatsApp, or voice escalation when stock loss needs fast response.",
      safetyNote: ""
    }
  },
  security: {
    doorSensor: {
      name: "Door or gate contact sensor",
      purpose: "Detects entry events without needing cameras or invasive monitoring.",
      buyingGuidance:
        "Compare battery life, tamper detection, range, mounting options, and whether the sensor reports open and closed state.",
      safetyNote: "Avoid surveillance or access control that violates privacy, consent, or local rules."
    },
    motionSensor: {
      name: "Motion or presence sensor",
      purpose: "Adds context when movement happens in a restricted or after-hours area.",
      buyingGuidance:
        "Use PIR for simple motion, mmWave for presence, and choose placement that avoids false alarms.",
      safetyNote: "Tell affected people what is monitored and avoid collecting more personal data than needed."
    },
    gateway: {
      name: "Local site gateway",
      purpose: "Combines access events locally and forwards only useful state to the dashboard.",
      buyingGuidance:
        "Prefer a gateway that can buffer events during internet outages and support secure authentication.",
      safetyNote: ""
    },
    dashboard: {
      name: "Access event dashboard",
      purpose: "Shows event timeline, zone status, escalation state, and privacy-friendly audit notes.",
      buyingGuidance:
        "Choose a dashboard that supports event history, user roles, and exportable incident notes.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Responsible-person alert channel",
      purpose: "Notifies the right person when an access event needs review.",
      buyingGuidance:
        "Use push, SMS, WhatsApp, Teams, Slack, or email based on who must respond and how quickly.",
      safetyNote: ""
    },
    lockInterface: {
      name: "Optional lock or alarm interface",
      purpose: "Connects to locks or alarms only after the access workflow is proven.",
      buyingGuidance:
        "Use certified access-control hardware and verify fail-safe behavior, manual override, and legal requirements.",
      safetyNote: "Locks and alarms should be specified and installed by qualified professionals."
    }
  },
  air_quality: {
    iaqSensor: {
      name: "Indoor air quality sensor",
      purpose:
        "Measures CO2, temperature, humidity, and optional VOC or PM2.5 readings for occupied spaces.",
      buyingGuidance:
        "Search for IAQ sensors with CO2 plus humidity/temperature, optional VOC or PM2.5, visible display, calibration guidance, and Wi-Fi, LoRaWAN, BACnet, MQTT, or API support.",
      safetyNote:
        "Low-cost IAQ sensors are useful for guidance and trends, but do not replace statutory health, safety, or compliance testing."
    },
    co2Display: {
      name: "CO2 and comfort display",
      purpose:
        "Shows occupants and facility staff when ventilation, humidity, or comfort needs attention.",
      buyingGuidance:
        "Compare display readability, traffic-light thresholds, wall mounting, power source, and whether data can be exported.",
      safetyNote: "Place displays where they inform action without causing alarm or exposing unnecessary occupancy data."
    },
    gateway: {
      name: "Wi-Fi or LoRaWAN IAQ gateway",
      purpose: "Moves IAQ readings from rooms into the dashboard and alert workflow.",
      buyingGuidance:
        "Use Wi-Fi for powered indoor sensors, LoRaWAN for long corridors or campuses, and verify signal coverage before buying many devices.",
      safetyNote: ""
    },
    rulesEngine: {
      name: "Ventilation recommendation rules",
      purpose:
        "Turns CO2, humidity, VOC, PM2.5, occupancy context, and time windows into suggested actions.",
      buyingGuidance:
        "Start with Node-RED, Home Assistant, ThingsBoard, Grafana alerts, or a vendor rules engine before custom software.",
      safetyNote:
        "Keep HVAC control advisory-only until facilities staff confirm thresholds, equipment limits, and manual override."
    },
    dashboard: {
      name: "IAQ comfort dashboard",
      purpose:
        "Shows CO2 trend, humidity band, particulate/VOC status, room comparison, device health, and recommended actions.",
      buyingGuidance:
        "Prioritize dashboards that show current state, historical trend, alert log, room labels, calibration notes, and exportable data.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Ventilation prompt channel",
      purpose:
        "Sends prompts when rooms need ventilation, filtration, humidity correction, or sensor review.",
      buyingGuidance:
        "Use wall displays for shared areas and push, email, Teams, Slack, or WhatsApp alerts for responsible staff.",
      safetyNote: ""
    },
    hvacInterface: {
      name: "Optional HVAC advisory interface",
      purpose:
        "Connects the monitoring plan to facilities workflows or HVAC controls after advisory rules are trusted.",
      buyingGuidance:
        "For commercial buildings, verify BACnet, Modbus, API, BMS, or contractor-supported integration before promising automation.",
      safetyNote:
        "HVAC automation should be reviewed by a qualified facilities or HVAC professional before control is enabled."
    }
  },
  industrial: {
    vibrationSensor: {
      name: "Vibration or condition sensor",
      purpose: "Measures machine vibration, heat, or runtime patterns that can indicate developing faults.",
      buyingGuidance:
        "Compare mounting method, sample rate, battery life, IP rating, temperature range, and vibration analytics support.",
      safetyNote: "Mount sensors without exposing cables or staff to moving machinery."
    },
    runtimeSensor: {
      name: "Runtime or current sensor",
      purpose: "Tracks whether critical assets are operating normally without directly controlling them.",
      buyingGuidance:
        "Use non-invasive current sensing, PLC data, or digital status signals depending on the asset and safety boundary.",
      safetyNote: "Industrial electrical work and PLC changes should be handled by qualified personnel."
    },
    gateway: {
      name: "Industrial edge gateway",
      purpose: "Collects asset readings, filters events locally, and forwards useful telemetry to the dashboard.",
      buyingGuidance:
        "Compare Ethernet, Modbus, OPC UA, MQTT, cellular failover, rugged enclosure, and local buffering support.",
      safetyNote: ""
    },
    dashboard: {
      name: "Maintenance operations dashboard",
      purpose: "Shows asset health, anomaly trend, maintenance queue, and device connectivity.",
      buyingGuidance:
        "Look for dashboards that can group assets, show trends, export reports, and integrate with maintenance workflows.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Technician alert channel",
      purpose: "Routes warnings to maintenance staff before downtime grows.",
      buyingGuidance:
        "Use SMS, Teams, Slack, email, or CMMS integration depending on how maintenance work is assigned.",
      safetyNote: ""
    }
  },
  generic: {
    sensor: {
      name: "Primary IoT sensor",
      purpose: "Measures the physical condition that matters for the user's operational decision.",
      buyingGuidance:
        "Choose a sensor around the signal, environment, range, accuracy, power, protocol, and dashboard integration.",
      safetyNote: "Keep the first pilot monitoring-only unless the control risk is clearly reviewed."
    },
    gateway: {
      name: "IoT gateway",
      purpose: "Collects sensor readings and sends useful state to the dashboard or workflow.",
      buyingGuidance:
        "Compare Wi-Fi, Ethernet, LoRaWAN, cellular, MQTT, API support, and local buffering.",
      safetyNote: ""
    },
    rulesEngine: {
      name: "Rules and alert engine",
      purpose: "Turns readings into thresholds, anomalies, alerts, and next actions.",
      buyingGuidance:
        "Start with Node-RED, FlowFuse-managed Node-RED, Home Assistant, ThingsBoard, Grafana, or vendor rules.",
      safetyNote: ""
    },
    dashboard: {
      name: "Operations dashboard",
      purpose: "Shows live state, trends, alert history, device health, and response notes.",
      buyingGuidance:
        "Choose a dashboard that supports the user's data source, alerting needs, roles, and exports.",
      safetyNote: ""
    },
    notificationChannel: {
      name: "Alert channel",
      purpose: "Notifies the right person when the monitored condition needs action.",
      buyingGuidance:
        "Use push notifications, SMS, WhatsApp, email, Teams, Slack, or webhook workflows.",
      safetyNote: ""
    }
  }
} satisfies Record<string, Record<string, ComponentItem>>;

export const supplierCategories = [
  "Local electronics supplier",
  "Electrical wholesaler",
  "Maker-focused shops such as Adafruit or SparkFun",
  "Component distributors such as Digi-Key or Mouser",
  "General marketplaces for certified smart devices"
];
