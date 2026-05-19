"use client";

import { useState } from "react";
import {
  getUseCaseProfile,
  type IoTUseCase
} from "@/lib/iotUseCases";
import type { ComponentItem, SolutionOption, SolutionResponse } from "@/types/solution";

type ProposalExportPanelProps = {
  builderPlanName: string;
  canExportProposal: boolean;
  generatedTime: string | null;
  recommended?: SolutionOption;
  solution: SolutionResponse;
  onBrandingRequest: () => void;
  onExportRequest: () => void;
};

type FinancialProfile = {
  exposureLabel: string;
  addressableLabel: string;
  defaultExposure: number;
  defaultAddressable: number;
  captureRate: number;
  basePilotCost: number;
  valueCopy: string;
};

const valueStatements: Record<IoTUseCase, string> = {
  energy:
    "Reduce avoidable consumption by turning after-hours usage into visible alerts, decision rules, and a measurable savings conversation.",
  water:
    "Catch leaks, abnormal flow, and tank-level risks earlier so water loss and damage are easier to prevent.",
  agriculture:
    "Protect growing conditions by surfacing moisture, climate, and care signals before they become crop or resource losses.",
  cold_chain:
    "Protect stock and compliance by watching temperature drift, door-open patterns, and escalation windows.",
  security:
    "Improve site awareness without jumping straight to invasive systems by mapping access events, escalation, and privacy limits.",
  air_quality:
    "Make indoor comfort visible by turning CO2, humidity, particulate, and ventilation signals into practical prompts.",
  industrial:
    "Reduce maintenance surprises by monitoring assets, anomaly patterns, and response workflows before downtime grows.",
  generic:
    "Turn an operational problem into monitored signals, alerts, and a buildable IoT pilot that can be discussed with stakeholders."
};

const financialProfiles: Record<IoTUseCase, FinancialProfile> = {
  energy: {
    exposureLabel: "Monthly energy spend under observation",
    addressableLabel: "Avoidable after-hours or mismatch exposure",
    defaultExposure: 9000,
    defaultAddressable: 18,
    captureRate: 0.46,
    basePilotCost: 9500,
    valueCopy:
      "The money story is based on avoidable usage that alerts, schedule rules, or safe automation could influence."
  },
  water: {
    exposureLabel: "Monthly water loss or damage exposure",
    addressableLabel: "Leak, abnormal-flow, or tank-risk exposure",
    defaultExposure: 7500,
    defaultAddressable: 24,
    captureRate: 0.5,
    basePilotCost: 10500,
    valueCopy:
      "The projection focuses on earlier detection, fewer surprise callouts, and less preventable water loss."
  },
  agriculture: {
    exposureLabel: "Monthly crop or resource exposure",
    addressableLabel: "Avoidable growing-condition risk",
    defaultExposure: 16000,
    defaultAddressable: 20,
    captureRate: 0.42,
    basePilotCost: 13000,
    valueCopy:
      "The projection estimates value from earlier moisture, climate, and care interventions."
  },
  cold_chain: {
    exposureLabel: "Monthly stock-at-risk exposure",
    addressableLabel: "Avoidable temperature or door-event risk",
    defaultExposure: 22000,
    defaultAddressable: 16,
    captureRate: 0.52,
    basePilotCost: 11500,
    valueCopy:
      "The projection estimates value from faster temperature response and cleaner escalation records."
  },
  security: {
    exposureLabel: "Monthly incident or admin exposure",
    addressableLabel: "Avoidable access-review exposure",
    defaultExposure: 10000,
    defaultAddressable: 12,
    captureRate: 0.44,
    basePilotCost: 12000,
    valueCopy:
      "The projection values faster review, less manual checking, and clearer escalation rather than guaranteed loss reduction."
  },
  air_quality: {
    exposureLabel: "Monthly comfort or remediation exposure",
    addressableLabel: "Avoidable indoor-condition exposure",
    defaultExposure: 8500,
    defaultAddressable: 10,
    captureRate: 0.4,
    basePilotCost: 8500,
    valueCopy:
      "The projection estimates value from fewer comfort complaints, earlier ventilation prompts, and less repeated manual checking."
  },
  industrial: {
    exposureLabel: "Monthly downtime or maintenance exposure",
    addressableLabel: "Avoidable asset-risk exposure",
    defaultExposure: 28000,
    defaultAddressable: 15,
    captureRate: 0.48,
    basePilotCost: 18000,
    valueCopy:
      "The projection estimates value from earlier anomaly detection before downtime, callouts, or quality issues grow."
  },
  generic: {
    exposureLabel: "Monthly operational exposure",
    addressableLabel: "Avoidable waste or risk",
    defaultExposure: 12000,
    defaultAddressable: 15,
    captureRate: 0.45,
    basePilotCost: 10000,
    valueCopy:
      "The projection is a first-pass planning model. It should be validated with real site data."
  }
};

function listText(items: string[], limit = 6) {
  return items.slice(0, limit).map((item) => `- ${item}`).join("\n");
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0
  }).format(value);
}

function formatMonths(value: number) {
  if (!Number.isFinite(value)) {
    return "n/a";
  }

  if (value < 1) {
    return "<1 month";
  }

  return `${value.toFixed(1)} months`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildProjection(useCaseId: IoTUseCase, pilot: SolutionOption) {
  const profile = financialProfiles[useCaseId];
  const componentCount = pilot.coreComponents.length;
  const flowCount = pilot.dataFlow.length;
  const pilotCost = profile.basePilotCost + componentCount * 650 + flowCount * 350;
  const addressableMonthlyValue =
    profile.defaultExposure * (profile.defaultAddressable / 100);
  const monthlyImpact = addressableMonthlyValue * profile.captureRate;
  const annualImpact = monthlyImpact * 12;
  const yearOneNet = annualImpact - pilotCost;
  const paybackMonths = monthlyImpact > 0 ? pilotCost / monthlyImpact : Infinity;
  const confidence = clamp(
    Math.round(42 + componentCount * 4 + flowCount * 3 + profile.captureRate * 30),
    48,
    92
  );

  return {
    ...profile,
    pilotCost,
    addressableMonthlyValue,
    monthlyImpact,
    annualImpact,
    yearOneNet,
    paybackMonths,
    confidence
  };
}

function compactComponentNames(components: ComponentItem[]) {
  return components
    .slice(0, 4)
    .map((component) => component.name)
    .join(", ");
}

function buildNodeRedFunctionSnippet(
  solution: SolutionResponse,
  pilot: SolutionOption,
  useCaseLabel: string,
  primaryControlLabel: string,
  primaryDefaultValue: number
) {
  const safeProblem = solution.problemSummary.replaceAll('"', "'");
  const attentionThreshold = Math.round(primaryDefaultValue * 1.15);
  const advisoryComponent =
    pilot.coreComponents.find((component) =>
      /dashboard|alert|notification|display|report/i.test(component.name)
    ) || pilot.coreComponents.at(-1);

  return [
    "// Node-RED Function node: normalize telemetry and create an advisory event",
    `const threshold = ${attentionThreshold};`,
    "const reading = Number(msg.payload?.reading ?? msg.payload?.value ?? 0);",
    "",
    "msg.topic = \"iot-studio/advisory\";",
    "msg.payload = {",
    `  problem: \"${safeProblem}\",`,
    `  useCase: \"${useCaseLabel}\",`,
    `  signal: \"${primaryControlLabel}\",`,
    "  reading,",
    "  status: reading >= threshold ? \"attention\" : \"normal\",",
    "  recommendedAction: reading >= threshold",
    `    ? \"Review ${advisoryComponent?.name || "the dashboard"} and follow the agreed response rule.\"`,
    "    : \"Keep monitoring and build a baseline.\",",
    "  generatedBy: \"IoT Solution Studio\"",
    "};",
    "",
    "return msg;"
  ].join("\n");
}

function buildNodeRedFlowOutline(useCaseId: IoTUseCase, pilot: SolutionOption) {
  const firstSensor =
    pilot.coreComponents.find((component) =>
      /sensor|probe|meter|clamp|monitor|camera|gateway/i.test(component.name)
    ) || pilot.coreComponents[0];

  return [
    {
      label: "1. Inject / device input",
      copy: `${firstSensor?.name || "Telemetry input"} publishes a safe simulated payload first, then can be replaced with MQTT, HTTP, LoRaWAN, or vendor nodes.`
    },
    {
      label: "2. Normalize payload",
      copy: `A Function node turns raw ${useCaseId.replace("_", " ")} readings into one consistent message format.`
    },
    {
      label: "3. Rule and threshold",
      copy: "A Switch or Function node decides whether the signal is normal, needs attention, or should escalate."
    },
    {
      label: "4. Dashboard and audit",
      copy: "Dashboard, debug, and history nodes show the live state and keep evidence for later review."
    },
    {
      label: "5. Alert handoff",
      copy: "Email, WhatsApp, Teams, webhook, or ticket nodes can be added after the advisory rule is accepted."
    }
  ];
}

export function ProposalExportPanel({
  builderPlanName,
  canExportProposal,
  generatedTime,
  recommended,
  solution,
  onBrandingRequest,
  onExportRequest
}: ProposalExportPanelProps) {
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const pilot = recommended || solution.options[0];
  const useCase = getUseCaseProfile(solution, pilot);
  const projection = buildProjection(useCase.id, pilot);
  const nodeRedOutline = buildNodeRedFlowOutline(useCase.id, pilot);
  const primaryControl = useCase.controls[0];
  const nodeRedSnippet = buildNodeRedFunctionSnippet(
    solution,
    pilot,
    useCase.label,
    primaryControl.label,
    primaryControl.defaultValue
  );

  const proposalText = [
    `IoT Solution Client Report: ${pilot.title}`,
    `Generated: ${generatedTime || "Draft"}`,
    `Use case: ${useCase.label}`,
    "",
    "Problem",
    solution.problemSummary,
    "",
    "Executive Recommendation",
    pilot.summary,
    valueStatements[useCase.id],
    "",
    "Compared Options",
    ...solution.options.map(
      (option) => `- ${option.title}: ${option.summary} Best for: ${option.bestFor}`
    ),
    "",
    "Core Components",
    ...pilot.coreComponents.map(
      (component) =>
        `- ${component.name}: ${component.purpose} Buying guidance: ${component.buyingGuidance} Safety note: ${component.safetyNote}`
    ),
    "",
    "Data Flow",
    listText(pilot.dataFlow, 10),
    "",
    "Financial Projection",
    `Monthly exposure: ${formatCurrency(projection.defaultExposure)}`,
    `Addressable exposure: ${projection.defaultAddressable}%`,
    `Estimated monthly impact: ${formatCurrency(projection.monthlyImpact)}`,
    `Estimated annual impact: ${formatCurrency(projection.annualImpact)}`,
    `Pilot estimate: ${formatCurrency(projection.pilotCost)}`,
    `Simple payback: ${formatMonths(projection.paybackMonths)}`,
    "",
    "Node-RED Starter Code",
    nodeRedSnippet,
    "",
    "Build Steps",
    listText(pilot.buildSteps, 10),
    "",
    "Risks",
    listText(solution.risks, 8),
    "",
    "Discovery Questions",
    listText(solution.nextQuestions, 8)
  ].join("\n");

  async function copyExecutiveSummary() {
    try {
      await navigator.clipboard.writeText(proposalText);
      setCopyStatus("Client report content copied.");
    } catch {
      setCopyStatus("Copy was blocked by the browser. The report content is visible below.");
    }
  }

  if (!pilot) {
    return null;
  }

  const architectureNodes = [
    {
      label: "Site problem",
      value: solution.problemSummary,
      tone: "gold"
    },
    {
      label: "Sense",
      value: compactComponentNames(pilot.coreComponents) || "Sensors and inputs",
      tone: "mint"
    },
    {
      label: "Edge logic",
      value: pilot.dataFlow[1] || "Normalize and prepare telemetry close to the site",
      tone: "blue"
    },
    {
      label: "Cloud and rules",
      value: pilot.dataFlow[2] || "Store readings, compare thresholds, and trigger workflows",
      tone: "amber"
    },
    {
      label: "Dashboard and action",
      value: pilot.dataFlow.at(-1) || "Show operators what changed and what to do next",
      tone: "coral"
    }
  ];

  const telemetryRows = useCase.dashboardRows.slice(0, 4);
  const learningModules = solution.course.modules.slice(0, 5);

  return (
    <section className="proposalPanel" id="proposal-export">
      <div className="proposalHeader">
        <div>
          <p className="sectionKicker">Proposal export</p>
          <h2>Turn the blueprint into a client-ready PDF report.</h2>
          <p>
            {canExportProposal
              ? "Builder users can export a populated, color report with recommendation, architecture, Node-RED starter code, financial projection, risks, and next steps."
              : "Free users can preview the report. Exporting the PDF is a Builder upgrade moment."}
          </p>
        </div>
        <span>{useCase.label}</span>
      </div>

      <div className="proposalActions noPrint" aria-label="Proposal actions">
        <button className="primary" type="button" onClick={onExportRequest}>
          {canExportProposal ? "Export full PDF report" : `Export PDF (${builderPlanName})`}
        </button>
        <button type="button" onClick={() => void copyExecutiveSummary()}>
          Copy report text
        </button>
        <button type="button" onClick={onBrandingRequest}>
          Add branding (Consultant)
        </button>
      </div>

      {copyStatus ? (
        <p className="proposalStatus noPrint" role="status" aria-live="polite">
          {copyStatus}
        </p>
      ) : null}

      <article className="proposalPreview clientReportPrintSurface" aria-label="Client PDF report preview">
        <section className="clientReportHero clientReportPage">
          <div>
            <span>Client IoT solution report</span>
            <h3>{pilot.title}</h3>
            <p>{solution.problemSummary}</p>
          </div>
          <aside>
            <span>{generatedTime || "Generated draft"}</span>
            <span>{useCase.label}</span>
            <span>{pilot.complexity} build</span>
            <span>{pilot.estimatedBudget} budget</span>
          </aside>
        </section>

        <section className="reportMetricBand clientReportPage" aria-label="Proposal headline metrics">
          <article>
            <span>{pilot.coreComponents.length}</span>
            <strong>Core components</strong>
          </article>
          <article>
            <span>{pilot.dataFlow.length}</span>
            <strong>Data-flow steps</strong>
          </article>
          <article>
            <span>{formatCurrency(projection.pilotCost)}</span>
            <strong>Pilot estimate</strong>
          </article>
          <article>
            <span>{formatMonths(projection.paybackMonths)}</span>
            <strong>Simple payback model</strong>
          </article>
        </section>

        <section className="reportTwoColumn clientReportPage">
          <article className="reportCard reportCardAccent">
            <span>Executive recommendation</span>
            <h4>{pilot.summary}</h4>
            <p>{valueStatements[useCase.id]}</p>
          </article>
          <article className="reportCard">
            <span>Best-fit buyer</span>
            <h4>{pilot.bestFor}</h4>
            <p>
              Start as a measured pilot. Keep the first release advisory unless
              a qualified installer has approved control, safety, and fallback
              behavior.
            </p>
          </article>
        </section>

        <section className="reportSection clientReportPage">
          <div className="reportSectionHeader">
            <span>Compared paths</span>
            <h4>Solution options considered</h4>
          </div>
          <div className="reportOptionGrid">
            {solution.options.map((option) => (
              <article
                className={option.id === solution.recommendedPathId ? "isRecommended" : ""}
                key={option.id}
              >
                <span>{option.id === solution.recommendedPathId ? "Recommended" : option.complexity}</span>
                <strong>{option.title}</strong>
                <p>{option.summary}</p>
                <small>{option.bestFor}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="reportSection clientReportPage">
          <div className="reportSectionHeader">
            <span>Generated architecture</span>
            <h4>How the IoT system fits together</h4>
            <p>
              A clear component map keeps sensors, edge logic, rules, and the
              client dashboard separated, so the buyer can see what each layer does.
            </p>
          </div>
          <div className="reportArchitecture">
            {architectureNodes.map((node, index) => (
              <article className={`reportArchitectureNode tone-${node.tone}`} key={node.label}>
                <small>{String(index + 1).padStart(2, "0")}</small>
                <span>{node.label}</span>
                <strong>{node.value}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="reportSection clientReportPage">
          <div className="reportSectionHeader">
            <span>Bill of components</span>
            <h4>Hardware, services, buying notes, and safety notes</h4>
          </div>
          <div className="reportComponentTable" role="table" aria-label="Component guidance">
            <div role="row">
              <span role="columnheader">Component</span>
              <span role="columnheader">Purpose</span>
              <span role="columnheader">Buying guidance</span>
              <span role="columnheader">Safety note</span>
            </div>
            {pilot.coreComponents.map((component) => (
              <div role="row" key={component.name}>
                <strong role="cell">{component.name}</strong>
                <span role="cell">{component.purpose}</span>
                <span role="cell">{component.buyingGuidance}</span>
                <span role="cell">{component.safetyNote}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="reportTwoColumn clientReportPage">
          <article className="reportCard">
            <span>Telemetry dashboard preview</span>
            <h4>{useCase.label} operating signals</h4>
            <div className="reportTelemetryRows">
              {telemetryRows.map((row) => (
                <div key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                  <small>{row.status}</small>
                  <i style={{ width: `${row.level}%` }} />
                </div>
              ))}
            </div>
          </article>
          <article className="reportCard reportFinancialCard">
            <span>Financial projection</span>
            <h4>{formatCurrency(projection.monthlyImpact)} estimated monthly impact</h4>
            <p>{projection.valueCopy}</p>
            <dl>
              <div>
                <dt>{projection.exposureLabel}</dt>
                <dd>{formatCurrency(projection.defaultExposure)}</dd>
              </div>
              <div>
                <dt>{projection.addressableLabel}</dt>
                <dd>{projection.defaultAddressable}%</dd>
              </div>
              <div>
                <dt>Annual gross impact</dt>
                <dd>{formatCurrency(projection.annualImpact)}</dd>
              </div>
              <div>
                <dt>Year-one net after pilot</dt>
                <dd>{formatCurrency(projection.yearOneNet)}</dd>
              </div>
              <div>
                <dt>Planning confidence</dt>
                <dd>{projection.confidence}%</dd>
              </div>
            </dl>
            <small>
              Discovery model only. Validate with real bills, incident history,
              stock values, maintenance records, or site baselines before quoting ROI.
            </small>
          </article>
        </section>

        <section className="reportSection clientReportPage">
          <div className="reportSectionHeader">
            <span>Node-RED starter flow</span>
            <h4>Automation handoff the technical team can import and extend</h4>
            <p>
              This report includes the working logic shape, not just a pretty
              diagram. The starter should simulate first, then be connected to
              real MQTT, HTTP, LoRaWAN, vendor API, dashboard, and alert nodes.
            </p>
          </div>
          <div className="nodeRedReportGrid">
            <div className="nodeRedFlowSteps">
              {nodeRedOutline.map((step) => (
                <article key={step.label}>
                  <strong>{step.label}</strong>
                  <p>{step.copy}</p>
                </article>
              ))}
            </div>
            <pre aria-label="Node-RED starter function code">{nodeRedSnippet}</pre>
          </div>
        </section>

        <section className="reportTwoColumn clientReportPage">
          <article className="reportCard">
            <span>Implementation path</span>
            <h4>Build sequence</h4>
            <ol className="reportTimeline">
              {pilot.buildSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
          <article className="reportCard">
            <span>Learning path</span>
            <h4>{solution.course.title}</h4>
            <p>{solution.course.promise}</p>
            <div className="reportLearningList">
              {learningModules.map((module) => (
                <section key={module.title}>
                  <strong>{module.title}</strong>
                  <span>{module.outcome}</span>
                </section>
              ))}
            </div>
          </article>
        </section>

        <section className="reportTwoColumn clientReportPage">
          <article className="reportCard reportRiskCard">
            <span>Risks and assumptions</span>
            <h4>What must be checked before purchase or installation</h4>
            <ul>
              {[...solution.assumptions, ...solution.risks].slice(0, 10).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article className="reportCard reportQuestionCard">
            <span>Client discovery</span>
            <h4>Questions to answer next</h4>
            <ul>
              {solution.nextQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </article>
        </section>

        <section className="reportSection clientReportPage reportClose">
          <span>Recommended next move</span>
          <h4>Approve a safe pilot scope before buying parts.</h4>
          <p>
            Confirm the site zones, choose the first sensors, create the
            Node-RED simulated flow, and review the dashboard thresholds with
            the client. Only then should supplier pricing, installer work, or
            live automation be committed.
          </p>
        </section>
      </article>
    </section>
  );
}
