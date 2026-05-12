"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import {
  getUseCaseProfile,
  type IoTUseCase
} from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type CostSavingsDashboardProps = {
  solution: SolutionResponse;
  recommended?: SolutionOption;
};

type SavingsInputs = {
  monthlyExposure: number;
  addressableWaste: number;
  responseReadiness: number;
  automationCoverage: number;
  pilotCost: number;
};

type SavingsProfile = {
  exposureLabel: string;
  addressableLabel: string;
  defaultExposure: number;
  defaultAddressable: number;
  defaultPilotCost: number;
  copy: string;
};

const savingsProfiles: Record<IoTUseCase, SavingsProfile> = {
  energy: {
    exposureLabel: "Monthly energy spend being watched",
    addressableLabel: "Avoidable after-hours waste",
    defaultExposure: 9000,
    defaultAddressable: 18,
    defaultPilotCost: 9500,
    copy:
      "Estimate how much wasted usage the system could catch before it becomes another utility bill surprise."
  },
  water: {
    exposureLabel: "Monthly water loss or damage exposure",
    addressableLabel: "Leak or abnormal-flow exposure",
    defaultExposure: 7500,
    defaultAddressable: 24,
    defaultPilotCost: 10500,
    copy:
      "Model the value of earlier leak, pump, tank, or abnormal-flow detection before damage escalates."
  },
  agriculture: {
    exposureLabel: "Monthly crop or resource exposure",
    addressableLabel: "Avoidable growing-condition risk",
    defaultExposure: 16000,
    defaultAddressable: 20,
    defaultPilotCost: 13000,
    copy:
      "Estimate how monitoring could protect water, inputs, and crop condition by surfacing issues earlier."
  },
  cold_chain: {
    exposureLabel: "Monthly stock-at-risk exposure",
    addressableLabel: "Temperature-loss risk",
    defaultExposure: 22000,
    defaultAddressable: 16,
    defaultPilotCost: 11500,
    copy:
      "Play with temperature response assumptions to see how fast alerts can protect stock and compliance."
  },
  security: {
    exposureLabel: "Monthly incident or admin exposure",
    addressableLabel: "Avoidable access risk",
    defaultExposure: 10000,
    defaultAddressable: 12,
    defaultPilotCost: 12000,
    copy:
      "Estimate the value of faster event review, escalation, and fewer manual checks."
  },
  air_quality: {
    exposureLabel: "Monthly comfort or remediation exposure",
    addressableLabel: "Avoidable indoor-condition risk",
    defaultExposure: 8500,
    defaultAddressable: 10,
    defaultPilotCost: 8500,
    copy:
      "Model how better visibility could reduce comfort complaints, remediation work, and repeated checks."
  },
  industrial: {
    exposureLabel: "Monthly downtime or maintenance exposure",
    addressableLabel: "Avoidable asset-risk exposure",
    defaultExposure: 28000,
    defaultAddressable: 15,
    defaultPilotCost: 18000,
    copy:
      "Estimate the value of earlier anomaly detection before downtime, callouts, or quality issues grow."
  },
  generic: {
    exposureLabel: "Monthly operational exposure",
    addressableLabel: "Avoidable waste or risk",
    defaultExposure: 12000,
    defaultAddressable: 15,
    defaultPilotCost: 10000,
    copy:
      "Explore a first-pass savings model for the recommended IoT pilot."
  }
};

const scenarios = [
  {
    label: "Careful",
    values: { addressableWaste: 10, responseReadiness: 35, automationCoverage: 15 }
  },
  {
    label: "Likely",
    values: { addressableWaste: 18, responseReadiness: 55, automationCoverage: 35 }
  },
  {
    label: "Ambitious",
    values: { addressableWaste: 28, responseReadiness: 78, automationCoverage: 62 }
  }
];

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

export function CostSavingsDashboard({
  solution,
  recommended
}: CostSavingsDashboardProps) {
  const useCase = getUseCaseProfile(solution, recommended);
  const savingsProfile = savingsProfiles[useCase.id];
  const componentBoost = recommended?.coreComponents.length || 4;
  const dataFlowBoost = recommended?.dataFlow.length || 3;
  const [inputs, setInputs] = useState<SavingsInputs>(() => ({
    monthlyExposure: savingsProfile.defaultExposure,
    addressableWaste: savingsProfile.defaultAddressable,
    responseReadiness: 55,
    automationCoverage: 35,
    pilotCost: savingsProfile.defaultPilotCost + componentBoost * 650
  }));

  function updateInput(key: keyof SavingsInputs, value: number) {
    setInputs((current) => ({
      ...current,
      [key]: value
    }));
  }

  const addressableMonthlyValue =
    inputs.monthlyExposure * (inputs.addressableWaste / 100);
  const captureRate = clamp(
    (inputs.responseReadiness * 0.58 + inputs.automationCoverage * 0.42) / 100,
    0,
    0.92
  );
  const monthlySavings = addressableMonthlyValue * captureRate;
  const annualSavings = monthlySavings * 12;
  const yearOneNet = annualSavings - inputs.pilotCost;
  const paybackMonths = monthlySavings > 0 ? inputs.pilotCost / monthlySavings : Infinity;
  const confidence = clamp(
    Math.round(
      34 +
        componentBoost * 3 +
        dataFlowBoost * 4 +
        inputs.responseReadiness * 0.2 +
        inputs.automationCoverage * 0.16
    ),
    35,
    95
  );
  const barMax = Math.max(inputs.monthlyExposure, annualSavings, inputs.pilotCost, 1);
  const monthlyPercent = (monthlySavings / inputs.monthlyExposure) * 100;

  return (
    <section className="costSavingsPanel">
      <div className="savingsHeader">
        <div>
          <p className="sectionKicker">Cost savings playground</p>
          <h2>Let users test the money story.</h2>
          <p>
            {savingsProfile.copy} This is prototype math for discovery, not a
            financial guarantee.
          </p>
        </div>
        <span>{useCase.label}</span>
      </div>

      <div className="savingsGrid">
        <div className="savingsControls">
          <div className="savingsScenarioButtons" aria-label="Savings scenarios">
            {scenarios.map((scenario) => (
              <button
                key={scenario.label}
                type="button"
                onClick={() =>
                  setInputs((current) => ({ ...current, ...scenario.values }))
                }
              >
                {scenario.label}
              </button>
            ))}
          </div>

          <label>
            {savingsProfile.exposureLabel}: {formatCurrency(inputs.monthlyExposure)}
            <input
              type="range"
              min="1000"
              max="100000"
              step="500"
              value={inputs.monthlyExposure}
              onChange={(event) =>
                updateInput("monthlyExposure", Number(event.target.value))
              }
            />
          </label>

          <label>
            {savingsProfile.addressableLabel}: {inputs.addressableWaste}%
            <input
              type="range"
              min="2"
              max="45"
              value={inputs.addressableWaste}
              onChange={(event) =>
                updateInput("addressableWaste", Number(event.target.value))
              }
            />
          </label>

          <label>
            Alert response readiness: {inputs.responseReadiness}%
            <input
              type="range"
              min="0"
              max="100"
              value={inputs.responseReadiness}
              onChange={(event) =>
                updateInput("responseReadiness", Number(event.target.value))
              }
            />
          </label>

          <label>
            Automation coverage: {inputs.automationCoverage}%
            <input
              type="range"
              min="0"
              max="100"
              value={inputs.automationCoverage}
              onChange={(event) =>
                updateInput("automationCoverage", Number(event.target.value))
              }
            />
          </label>

          <label>
            Pilot setup cost: {formatCurrency(inputs.pilotCost)}
            <input
              type="range"
              min="1000"
              max="120000"
              step="500"
              value={inputs.pilotCost}
              onChange={(event) =>
                updateInput("pilotCost", Number(event.target.value))
              }
            />
          </label>
        </div>

        <div className="savingsDashboard" aria-live="polite">
          <article className="savingsHero">
            <span>{formatCurrency(monthlySavings)}</span>
            <strong>Estimated monthly savings</strong>
            <p>
              About {Math.round(monthlyPercent)}% of the monthly exposure is being
              captured by alerts and automation in this scenario.
            </p>
          </article>

          <div className="savingsMetricGrid">
            <article>
              <span>{formatCurrency(annualSavings)}</span>
              <strong>Annual gross savings</strong>
            </article>
            <article>
              <span>{formatCurrency(yearOneNet)}</span>
              <strong>Year-one net after pilot</strong>
            </article>
            <article>
              <span>{formatMonths(paybackMonths)}</span>
              <strong>Simple payback</strong>
            </article>
            <article>
              <span>{confidence}%</span>
              <strong>Planning confidence</strong>
            </article>
          </div>

          <div className="savingsBars">
            {[
              ["Monthly exposure", inputs.monthlyExposure],
              ["Addressable value", addressableMonthlyValue],
              ["Monthly savings", monthlySavings],
              ["Pilot cost", inputs.pilotCost]
            ].map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <b>{formatCurrency(Number(value))}</b>
                <i
                  style={
                    {
                      "--saving-width": `${Math.max(
                        5,
                        (Number(value) / barMax) * 100
                      )}%`
                    } as CSSProperties
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
