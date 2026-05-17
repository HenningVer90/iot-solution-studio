"use client";

import { useEffect, useState } from "react";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type BuilderToolsPanelProps = {
  builderPlanName: string;
  canUseBuilderTools: boolean;
  generatedTime: string | null;
  recommended?: SolutionOption;
  savedProjectCount: number;
  solution: SolutionResponse;
  onExportProposal: () => void;
  onOpenDashboard: () => void;
  onOpenLearningPath: () => void;
  onSaveProject: () => void;
  onUpgradeRequest: () => void;
};

type BuilderProgress = {
  completed: Record<string, boolean>;
  note: string;
};

type BuilderCheckpoint = {
  id: string;
  title: string;
  detail: string;
};

const builderProgressStoragePrefix = "iot-solution-studio.builder-tools.v1";

function parseBuilderProgress(rawValue: string | null): BuilderProgress {
  if (!rawValue) {
    return { completed: {}, note: "" };
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<BuilderProgress>;

    return {
      completed:
        parsed.completed && typeof parsed.completed === "object"
          ? parsed.completed
          : {},
      note: typeof parsed.note === "string" ? parsed.note : ""
    };
  } catch {
    return { completed: {}, note: "" };
  }
}

function buildCheckpoints(
  solution: SolutionResponse,
  recommended?: SolutionOption
): BuilderCheckpoint[] {
  const buildSteps = recommended?.buildSteps.slice(0, 4) || [];
  const componentNames =
    recommended?.coreComponents.map((component) => component.name).slice(0, 4) || [];

  return [
    {
      id: "project-brief",
      title: "Confirm the project brief",
      detail: solution.problemSummary
    },
    {
      id: "component-review",
      title: "Review the beginner-safe hardware stack",
      detail:
        componentNames.length > 0
          ? `Understand why the first build uses ${componentNames.join(", ")}.`
          : "Confirm the first sensor, gateway, dashboard, and alert channel."
    },
    ...buildSteps.map((step, index) => ({
      id: `build-step-${index + 1}`,
      title: `Checkpoint ${index + 1}: ${step}`,
      detail:
        index === 0
          ? "This should be safe, reversible, and clear before any hardware spend."
          : "Mark this done only after the assumption has been checked or written down."
    })),
    {
      id: "risk-review",
      title: "Review the safety and installation risks",
      detail:
        solution.risks.slice(0, 2).join(" ") ||
        "Confirm what must stay manual, advisory, or professionally installed."
    },
    {
      id: "proposal-ready",
      title: "Prepare the proposal export",
      detail:
        "When the checkpoints are clear, export the PDF proposal or save the project history."
    }
  ].slice(0, 8);
}

export function BuilderToolsPanel({
  builderPlanName,
  canUseBuilderTools,
  generatedTime,
  recommended,
  savedProjectCount,
  solution,
  onExportProposal,
  onOpenDashboard,
  onOpenLearningPath,
  onSaveProject,
  onUpgradeRequest
}: BuilderToolsPanelProps) {
  const storageKey = `${builderProgressStoragePrefix}:${solution.generatedAt}:${solution.recommendedPathId}`;
  const checkpoints = buildCheckpoints(solution, recommended);
  const [progress, setProgress] = useState<BuilderProgress>({
    completed: {},
    note: ""
  });
  const [hasLoadedProgress, setHasLoadedProgress] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProgress(parseBuilderProgress(localStorage.getItem(storageKey)));
      setHasLoadedProgress(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (!hasLoadedProgress || !canUseBuilderTools) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(progress));
  }, [canUseBuilderTools, hasLoadedProgress, progress, storageKey]);

  function toggleCheckpoint(checkpointId: string) {
    if (!canUseBuilderTools) {
      onUpgradeRequest();
      return;
    }

    setProgress((current) => ({
      ...current,
      completed: {
        ...current.completed,
        [checkpointId]: !current.completed[checkpointId]
      }
    }));
  }

  function updateNote(note: string) {
    if (!canUseBuilderTools) {
      onUpgradeRequest();
      return;
    }

    setProgress((current) => ({
      ...current,
      note
    }));
  }

  const completedCount = checkpoints.filter(
    (checkpoint) => progress.completed[checkpoint.id]
  ).length;
  const completionPercent =
    checkpoints.length > 0
      ? Math.round((completedCount / checkpoints.length) * 100)
      : 0;

  return (
    <section
      className={`builderToolsPanel ${canUseBuilderTools ? "unlocked" : "locked"}`}
      id="builder-tools"
      aria-label={`${builderPlanName} tools`}
    >
      <div className="builderToolsHeader">
        <div>
          <p className="sectionKicker">{builderPlanName}</p>
          <h2>
            {canUseBuilderTools
              ? "Builder tools are unlocked for this project."
              : "This is what paid Builder users get next."}
          </h2>
          <p>
            A guided build workspace for turning the blueprint into safe
            checkpoints, saved history, dashboard setup, and proposal output.
          </p>
        </div>
        <div className="builderPlanBadge">
          <span>{canUseBuilderTools ? "Unlocked" : "Locked preview"}</span>
          <strong>{generatedTime || "Generated draft"}</strong>
        </div>
      </div>

      <div className="builderToolsStats">
        <article>
          <span>{completionPercent}%</span>
          <strong>Checkpoint completion</strong>
          <div className="builderProgressTrack" aria-label={`${completionPercent}% complete`}>
            <i style={{ width: `${completionPercent}%` }} />
          </div>
        </article>
        <article>
          <span>{completedCount}/{checkpoints.length}</span>
          <strong>Build checkpoints</strong>
          <p>Clear milestones before hardware spend or automation.</p>
        </article>
        <article>
          <span>{savedProjectCount}</span>
          <strong>Saved projects</strong>
          <p>{canUseBuilderTools ? "History is active." : "More history unlocks here."}</p>
        </article>
        <article>
          <span>{canUseBuilderTools ? "PDF" : "Preview"}</span>
          <strong>Proposal export</strong>
          <p>{canUseBuilderTools ? "Browser save-as-PDF ready." : "Upgrade moment."}</p>
        </article>
      </div>

      <div className="builderCommandBar" aria-label="Builder actions">
        <button
          className="primary"
          type="button"
          onClick={canUseBuilderTools ? onSaveProject : onUpgradeRequest}
        >
          {canUseBuilderTools ? "Save to project history" : `Unlock ${builderPlanName}`}
        </button>
        <button type="button" onClick={canUseBuilderTools ? onOpenLearningPath : onUpgradeRequest}>
          Open guided build
        </button>
        <button type="button" onClick={canUseBuilderTools ? onOpenDashboard : onUpgradeRequest}>
          Set up dashboard
        </button>
        <button type="button" onClick={canUseBuilderTools ? onExportProposal : onUpgradeRequest}>
          Export PDF proposal
        </button>
      </div>

      <div className="builderToolsGrid">
        <article className="builderChecklistCard">
          <div className="builderCardHeader">
            <span>Clear completion checkpoints</span>
            <strong>{recommended?.title || "Recommended build"}</strong>
          </div>
          <div className="builderCheckpointList">
            {checkpoints.map((checkpoint) => (
              <label key={checkpoint.id}>
                <input
                  checked={Boolean(progress.completed[checkpoint.id])}
                  disabled={!canUseBuilderTools}
                  type="checkbox"
                  onChange={() => toggleCheckpoint(checkpoint.id)}
                />
                <span>
                  <strong>{checkpoint.title}</strong>
                  <small>{checkpoint.detail}</small>
                </span>
              </label>
            ))}
          </div>
        </article>

        <div className="builderSideStack">
          <article className="builderGuardrailCard">
            <span>Beginner-safe guided build</span>
            <h3>Keep the first version observable before it becomes automatic.</h3>
            <ul>
              <li>Start with measurement, dashboard state, and human review.</li>
              <li>Use alert-only rules before any actuator or equipment control.</li>
              <li>Escalate certified, mains, HVAC, plumbing, or machinery work to qualified people.</li>
            </ul>
          </article>

          <label className="builderNoteCard">
            Build notes and next action
            <textarea
              disabled={!canUseBuilderTools}
              rows={6}
              value={progress.note}
              onChange={(event) => updateNote(event.target.value)}
              placeholder={
                canUseBuilderTools
                  ? "Example: Confirm sensor placement in meeting room, then export proposal for facilities review."
                  : `Unlock ${builderPlanName} to save notes against this project.`
              }
            />
          </label>
        </div>
      </div>
    </section>
  );
}
