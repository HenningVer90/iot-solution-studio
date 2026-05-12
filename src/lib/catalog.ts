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

export const supplierCategories = [
  "Local electronics supplier",
  "Electrical wholesaler",
  "Maker-focused shops such as Adafruit or SparkFun",
  "Component distributors such as Digi-Key or Mouser",
  "General marketplaces for certified smart devices"
];
