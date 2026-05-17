"use client";

import { useMemo, useState } from "react";
import {
  getUseCaseProfile,
  type IoTUseCase
} from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type ProposalExportPanelProps = {
  builderPlanName: string;
  canExportProposal: boolean;
  generatedTime: string | null;
  recommended?: SolutionOption;
  solution: SolutionResponse;
  onBrandingRequest: () => void;
  onExportRequest: () => void;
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

function listText(items: string[], limit = 4) {
  return items.slice(0, limit).map((item) => `- ${item}`).join("\n");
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

  const proposalText = useMemo(() => {
    if (!pilot) {
      return "";
    }

    return [
      `IoT Solution Proposal Preview: ${pilot.title}`,
      `Generated: ${generatedTime || "Not timestamped"}`,
      "",
      "Problem",
      solution.problemSummary,
      "",
      "Recommended Pilot",
      pilot.summary,
      "",
      "Why This Is Valuable",
      valueStatements[useCase.id],
      "",
      "Core Components",
      listText(pilot.coreComponents.map((component) => component.name)),
      "",
      "First Build Steps",
      listText(pilot.buildSteps),
      "",
      "Risks To Respect",
      listText(solution.risks, 3)
    ].join("\n");
  }, [generatedTime, pilot, solution.problemSummary, solution.risks, useCase.id]);

  async function copyExecutiveSummary() {
    try {
      await navigator.clipboard.writeText(proposalText);
      setCopyStatus("Executive summary copied. Free users can still share the rough story.");
    } catch {
      setCopyStatus("Copy was blocked by the browser. The preview text is still visible below.");
    }
  }

  if (!pilot) {
    return null;
  }

  const componentPreview = pilot.coreComponents.slice(0, 4);
  const dataFlowPreview = pilot.dataFlow.slice(0, 4);
  const buildSteps = pilot.buildSteps.slice(0, 5);
  const risks = solution.risks.slice(0, 3);
  const questions = solution.nextQuestions.slice(0, 3);

  return (
    <section className="proposalPanel" id="proposal-export">
      <div className="proposalHeader">
        <div>
          <p className="sectionKicker">Proposal export</p>
          <h2>Turn the blueprint into something a buyer can say yes to.</h2>
          <p>
            {canExportProposal
              ? "Builder users can export the proposal story as a browser PDF and keep it with the saved project history."
              : "Free users can preview the client-ready story. Exporting the PDF is a Builder upgrade moment."}
          </p>
        </div>
        <span>{useCase.label}</span>
      </div>

      <div className="proposalActions" aria-label="Proposal actions">
        <button className="primary" type="button" onClick={onExportRequest}>
          {canExportProposal ? "Export PDF now" : `Export PDF (${builderPlanName})`}
        </button>
        <button type="button" onClick={() => void copyExecutiveSummary()}>
          Copy executive summary
        </button>
        <button type="button" onClick={onBrandingRequest}>
          Add branding (Consultant)
        </button>
      </div>

      {copyStatus ? (
        <p className="proposalStatus" role="status" aria-live="polite">
          {copyStatus}
        </p>
      ) : null}

      <article className="proposalPreview" aria-label="Proposal preview">
        <div className="proposalCover">
          <div>
            <span>Client proposal preview</span>
            <h3>{pilot.title}</h3>
            <p>{solution.problemSummary}</p>
          </div>
          <div className="proposalBadgeStack">
            <span>{generatedTime || "Generated draft"}</span>
            <span>{pilot.complexity} build</span>
            <span>{pilot.estimatedBudget} budget</span>
          </div>
        </div>

        <div className="proposalExecutive">
          <section>
            <h4>Executive recommendation</h4>
            <p>{pilot.summary}</p>
            <strong>{valueStatements[useCase.id]}</strong>
          </section>
          <section>
            <h4>Best-fit buyer</h4>
            <p>{pilot.bestFor}</p>
            <strong>
              This is positioned as a first pilot, not a risky full automation
              rollout.
            </strong>
          </section>
        </div>

        <div className="proposalScopeGrid">
          <section>
            <h4>Hardware and services</h4>
            <ul>
              {componentPreview.map((component) => (
                <li key={component.name}>
                  <strong>{component.name}</strong>
                  <span>{component.purpose}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4>Data flow</h4>
            <ol>
              {dataFlowPreview.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section>
            <h4>Learning included</h4>
            <ul>
              {solution.course.modules.slice(0, 3).map((module) => (
                <li key={module.title}>
                  <strong>{module.title}</strong>
                  <span>{module.outcome}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="proposalTimeline">
          <h4>Implementation path</h4>
          <ol>
            {buildSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="proposalLockedGrid">
          <article>
            <span>{canExportProposal ? "Builder export active" : "Paid export includes"}</span>
            <strong>PDF-ready proposal package</strong>
            <p>
              Cover page, recommendation, system scope, component table, savings
              story, risks, and next-step checklist.
            </p>
          </article>
          <article>
            <span>Consultant upgrade includes</span>
            <strong>Branding and client handoff</strong>
            <p>
              Logo, client name, consultant details, supplier notes, and a more
              polished installer-facing version.
            </p>
          </article>
        </div>

        <div className="proposalRiskGrid">
          <section>
            <h4>Risks to disclose</h4>
            <ul>
              {risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          </section>
          <section>
            <h4>Discovery questions</h4>
            <ul>
              {questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </section>
        </div>
      </article>
    </section>
  );
}
