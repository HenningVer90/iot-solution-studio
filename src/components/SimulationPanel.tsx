"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { getUseCaseProfile, type SimulationValues } from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type SimulationPanelProps = {
  solution: SolutionResponse;
  recommended?: SolutionOption;
};

export function SimulationPanel({ solution, recommended }: SimulationPanelProps) {
  const profile = getUseCaseProfile(solution, recommended);
  const [values, setValues] = useState<SimulationValues>(() => ({
    primary: profile.controls[0].defaultValue,
    window: profile.controls[1].defaultValue,
    context: profile.controls[2].defaultValue,
    response: profile.controls[3].defaultValue
  }));

  function updateValue(key: keyof SimulationValues, value: number) {
    setValues((current) => ({
      ...current,
      [key]: value
    }));
  }

  const confidence = Math.min(
    96,
    42 + (recommended?.coreComponents.length || 0) * 5 + Math.round(values.response / 3)
  );

  return (
    <section className="simulationPanel">
      <div className="simulationIntro">
        <p className="sectionKicker">Playable simulation</p>
        <h2>{profile.simulationTitle}</h2>
        <p>{profile.simulationCopy}</p>
      </div>

      <div className="simulationGrid">
        <div className="simControls">
          {profile.controls.map((control) => (
            <label key={control.key}>
              {control.label}: {values[control.key]} {control.unit}
              <input
                type="range"
                min={control.min}
                max={control.max}
                value={values[control.key]}
                onChange={(event) =>
                  updateValue(control.key, Number(event.target.value))
                }
              />
            </label>
          ))}
        </div>

        <div className="simOutcome">
          <div className="simDialWrap">
            <div className="simDial" style={{ "--dial": `${confidence}%` } as CSSProperties}>
              <span>{confidence}%</span>
            </div>
            <small>{profile.label} confidence</small>
          </div>
          <div className="simMetricGrid">
            {profile.metrics.map((metric) => {
              const value = metric.getValue(values);
              const formattedValue =
                metric.unit === "%" ? Math.round(value) : Number(value.toFixed(1));

              return (
                <article key={metric.label}>
                  <span>
                    {formattedValue}
                    {metric.unit ? ` ${metric.unit}` : ""}
                  </span>
                  <strong>{metric.label}</strong>
                  <p>{metric.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
