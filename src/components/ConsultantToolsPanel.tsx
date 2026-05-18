"use client";

import { useEffect, useMemo, useState } from "react";
import { getUseCaseProfile } from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type ConsultantToolsPanelProps = {
  canUseConsultantTools: boolean;
  generatedTime: string | null;
  recommended?: SolutionOption;
  savedProjectCount: number;
  solution: SolutionResponse;
  onOpenConfigurator: () => void;
  onOpenProposal: () => void;
  onSaveProject: () => void;
  onUpgradeRequest: () => void;
};

type ConsultantProfile = {
  clientName: string;
  consultantName: string;
  companyName: string;
  contactLine: string;
};

const consultantStoragePrefix = "iot-solution-studio.consultant-tools.v1";

const emptyConsultantProfile: ConsultantProfile = {
  clientName: "",
  consultantName: "",
  companyName: "",
  contactLine: ""
};

function parseProfile(rawValue: string | null): ConsultantProfile {
  if (!rawValue) {
    return emptyConsultantProfile;
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<ConsultantProfile>;

    return {
      clientName: typeof parsed.clientName === "string" ? parsed.clientName : "",
      consultantName:
        typeof parsed.consultantName === "string" ? parsed.consultantName : "",
      companyName: typeof parsed.companyName === "string" ? parsed.companyName : "",
      contactLine: typeof parsed.contactLine === "string" ? parsed.contactLine : ""
    };
  } catch {
    return emptyConsultantProfile;
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0
  }).format(value);
}

function createSupplierRows(option?: SolutionOption) {
  return (option?.coreComponents || []).slice(0, 6).map((component, index) => ({
    id: `${component.name}-${index}`,
    item: component.name,
    role: component.purpose,
    buyingGuidance: component.buyingGuidance,
    safetyNote: component.safetyNote,
    workPackage:
      index === 0
        ? "Confirm fit and certification"
        : index === 1
          ? "Quote device and install materials"
          : "Add to supplier comparison"
  }));
}

export function ConsultantToolsPanel({
  canUseConsultantTools,
  generatedTime,
  recommended,
  savedProjectCount,
  solution,
  onOpenConfigurator,
  onOpenProposal,
  onSaveProject,
  onUpgradeRequest
}: ConsultantToolsPanelProps) {
  const pilot = recommended || solution.options[0];
  const useCase = getUseCaseProfile(solution, pilot);
  const storageKey = `${consultantStoragePrefix}:${solution.generatedAt}:${solution.recommendedPathId}`;
  const supplierRows = useMemo(() => createSupplierRows(pilot), [pilot]);
  const [profile, setProfile] = useState<ConsultantProfile>(emptyConsultantProfile);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProfile(parseProfile(localStorage.getItem(storageKey)));
      setHasLoadedProfile(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (!hasLoadedProfile || !canUseConsultantTools) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(profile));
  }, [canUseConsultantTools, hasLoadedProfile, profile, storageKey]);

  if (!pilot) {
    return null;
  }

  function updateProfile(key: keyof ConsultantProfile, value: string) {
    if (!canUseConsultantTools) {
      onUpgradeRequest();
      return;
    }

    setProfile((current) => ({
      ...current,
      [key]: value
    }));
  }

  async function copyClientHandoff() {
    if (!canUseConsultantTools) {
      onUpgradeRequest();
      return;
    }

    const handoffText = [
      `Client handoff: ${profile.clientName || "Client name pending"}`,
      `Consultant: ${profile.companyName || profile.consultantName || "Consultant details pending"}`,
      `Generated: ${generatedTime || "Generated draft"}`,
      "",
      `Recommended pilot: ${pilot.title}`,
      pilot.summary,
      "",
      "Supplier work packages",
      ...supplierRows.map(
        (row) =>
          `- ${row.item}: ${row.workPackage}. ${row.buyingGuidance} Safety: ${row.safetyNote}`
      ),
      "",
      "Client risks to disclose",
      ...solution.risks.slice(0, 4).map((risk) => `- ${risk}`),
      "",
      "Next client questions",
      ...solution.nextQuestions.slice(0, 4).map((question) => `- ${question}`)
    ].join("\n");

    try {
      await navigator.clipboard.writeText(handoffText);
      setCopyStatus("Client handoff copied with supplier notes and risk language.");
    } catch {
      setCopyStatus("Copy was blocked. The handoff details are still visible below.");
    }
  }

  const brandingFieldsCompleted = Object.values(profile).filter(Boolean).length;
  const componentCount = pilot.coreComponents.length;
  const workflowCount = pilot.dataFlow.length;
  const riskCount = solution.risks.length;
  const readiness = Math.min(
    96,
    44 + componentCount * 5 + workflowCount * 4 + brandingFieldsCompleted * 7
  );
  const estimatedPilotFloor = 6500 + componentCount * 1700 + workflowCount * 850;
  const estimatedPilotCeiling = estimatedPilotFloor + riskCount * 1600 + 9500;
  const workPackageCount = supplierRows.length + Math.min(4, solution.risks.length);

  return (
    <section
      className={`consultantToolsPanel ${canUseConsultantTools ? "unlocked" : "locked"}`}
      id="consultant-tools"
      aria-label="Consultant tools"
    >
      <div className="consultantHero">
        <div>
          <p className="sectionKicker">Consultant workspace</p>
          <h2>
            {canUseConsultantTools
              ? "R999 Consultant tools are unlocked."
              : "This is what the R999 Consultant plan unlocks."}
          </h2>
          <p>
            Package the blueprint for client work: branded proposal details,
            supplier-ready buying notes, multiple client project files, and a
            stronger ROI/dashboard review.
          </p>
        </div>
        <div className="consultantSeal">
          <span>{canUseConsultantTools ? "Unlocked" : "Locked preview"}</span>
          <strong>{useCase.label}</strong>
          <small>{generatedTime || "Generated draft"}</small>
        </div>
      </div>

      <div className="consultantStats">
        <article>
          <span>{readiness}%</span>
          <strong>Client package readiness</strong>
          <p>Branding, scope, buying notes, and risks combined.</p>
        </article>
        <article>
          <span>{savedProjectCount}</span>
          <strong>Client project files</strong>
          <p>Use saved history to manage multiple client opportunities.</p>
        </article>
        <article>
          <span>{workPackageCount}</span>
          <strong>Handoff work packages</strong>
          <p>Components, risk checks, and installer notes.</p>
        </article>
        <article>
          <span>{formatCurrency(estimatedPilotFloor)}</span>
          <strong>Discovery quote floor</strong>
          <p>Rough scope anchor before supplier pricing is confirmed.</p>
        </article>
      </div>

      <div className="consultantActionBar" aria-label="Consultant actions">
        <button
          className="primary"
          type="button"
          onClick={canUseConsultantTools ? onSaveProject : onUpgradeRequest}
        >
          {canUseConsultantTools ? "Save client project" : "Unlock Consultant"}
        </button>
        <button type="button" onClick={canUseConsultantTools ? onOpenProposal : onUpgradeRequest}>
          Open branded proposal
        </button>
        <button
          type="button"
          onClick={
            canUseConsultantTools
              ? () => void copyClientHandoff()
              : onUpgradeRequest
          }
        >
          Copy supplier handoff
        </button>
        <button type="button" onClick={canUseConsultantTools ? onOpenConfigurator : onUpgradeRequest}>
          Open configuration workspace
        </button>
      </div>

      {copyStatus ? (
        <p className="consultantStatus" role="status" aria-live="polite">
          {copyStatus}
        </p>
      ) : null}

      <div className="consultantGrid">
        <article className="consultantBrandCard">
          <div>
            <span>Client-ready branded exports</span>
            <h3>Brand the proposal before it leaves the studio.</h3>
          </div>
          <div className="consultantFormGrid">
            <label>
              Client name
              <input
                disabled={!canUseConsultantTools}
                value={profile.clientName}
                onChange={(event) => updateProfile("clientName", event.target.value)}
                placeholder="Example: Acme Facilities"
              />
            </label>
            <label>
              Consultant name
              <input
                disabled={!canUseConsultantTools}
                value={profile.consultantName}
                onChange={(event) =>
                  updateProfile("consultantName", event.target.value)
                }
                placeholder="Example: Henning Vermaas"
              />
            </label>
            <label>
              Company
              <input
                disabled={!canUseConsultantTools}
                value={profile.companyName}
                onChange={(event) => updateProfile("companyName", event.target.value)}
                placeholder="Example: IoT Advisory Studio"
              />
            </label>
            <label>
              Contact line
              <input
                disabled={!canUseConsultantTools}
                value={profile.contactLine}
                onChange={(event) => updateProfile("contactLine", event.target.value)}
                placeholder="Email, phone, or website"
              />
            </label>
          </div>
        </article>

        <article className="consultantRoiCard">
          <span>Advanced dashboard and ROI views</span>
          <h3>Give the buyer a commercial frame, not only a component list.</h3>
          <div className="consultantRoiRange">
            <strong>{formatCurrency(estimatedPilotFloor)}</strong>
            <i />
            <strong>{formatCurrency(estimatedPilotCeiling)}</strong>
          </div>
          <p>
            Use this as a discovery-range conversation. Final pricing still
            depends on suppliers, site constraints, installation work, and
            dashboard complexity.
          </p>
        </article>
      </div>

      <article className="consultantSupplierCard">
        <div className="consultantCardHeader">
          <div>
            <span>Supplier and buying-list handoff</span>
            <h3>Turn components into quoteable work packages.</h3>
          </div>
          <strong>{supplierRows.length} supplier lines</strong>
        </div>
        <div className="supplierHandoffTable">
          {supplierRows.map((row) => (
            <section key={row.id}>
              <div>
                <strong>{row.item}</strong>
                <span>{row.workPackage}</span>
              </div>
              <p>{row.role}</p>
              <small>{row.buyingGuidance}</small>
            </section>
          ))}
        </div>
      </article>
    </section>
  );
}
