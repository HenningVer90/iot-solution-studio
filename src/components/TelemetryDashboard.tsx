import { getUseCaseProfile } from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type TelemetryDashboardProps = {
  solution: SolutionResponse;
  recommended?: SolutionOption;
};

function getSourceLabel(source: SolutionResponse["source"]) {
  return source === "ai" ? "AI blueprint" : "Demo blueprint";
}

function getDashboardPromise(label: string) {
  return `After payment, this becomes a working ${label.toLowerCase()} workspace: saved project data, editable thresholds, device setup checklist, alert rules, and a live telemetry view once hardware is connected.`;
}

export function TelemetryDashboard({ solution, recommended }: TelemetryDashboardProps) {
  const profile = getUseCaseProfile(solution, recommended);
  const componentCount = recommended?.coreComponents.length || 0;
  const ruleCount = recommended?.dataFlow.length || 0;
  const rows = profile.dashboardRows;

  return (
    <section className="telemetryPanel">
      <div className="telemetryHeader">
        <div>
          <p className="sectionKicker">Telemetry dashboard</p>
          <h2>{profile.label} dashboard preview.</h2>
          <p>
            This is the free simulated control-room view. Paid users should get
            the saved dashboard workspace behind it: configured metrics, alert
            rules, device setup notes, and a place for live telemetry once
            hardware is connected.
          </p>
        </div>
        <span>{getSourceLabel(solution.source)}</span>
      </div>

      <div className="telemetryGrid">
        <article className="telemetryHeroCard">
          <span>Live system state</span>
          <strong>{recommended?.title || "Recommended solution"}</strong>
          <p>
            The dashboard now adapts to the domain: water systems get flow, leak,
            tank, and pump signals; climate systems get environmental signals;
            access systems get event and privacy signals.
          </p>
        </article>

        <article>
          <span>{componentCount}</span>
          <p>Devices and services in the recommended stack.</p>
        </article>

        <article>
          <span>{ruleCount}</span>
          <p>Data-flow rules ready to become alert or workflow logic.</p>
        </article>
      </div>

      <div className="dashboardPreviewGrid">
        <article className="dashboardChartPanel">
          <h3>{profile.label} trend</h3>
          <div className="sparklineBars" aria-hidden="true">
            {rows.map((row) => (
              <span
                key={row.label}
                style={{ height: `${Math.max(16, row.level)}%` }}
              />
            ))}
          </div>
          <p>Prototype trend view based on the generated blueprint category.</p>
        </article>

        <article className="dashboardEventPanel">
          <h3>Event timeline</h3>
          <ol>
            {rows.slice(0, 3).map((row) => (
              <li key={row.label}>
                <strong>{row.label}</strong>
                <span>{row.status}</span>
              </li>
            ))}
          </ol>
        </article>
      </div>

      <div className="dashboardDeliveryGrid" aria-label="Paid dashboard delivery">
        <article>
          <span>Free now</span>
          <strong>Simulated dashboard preview</strong>
          <p>Shows what the user should monitor before paying or buying hardware.</p>
        </article>
        <article>
          <span>After payment</span>
          <strong>Saved dashboard workspace</strong>
          <p>{getDashboardPromise(profile.label)}</p>
        </article>
        <article>
          <span>After hardware</span>
          <strong>Live telemetry connection</strong>
          <p>
            Connect MQTT, webhook, CSV import, or vendor API data so this view
            becomes a real operational dashboard.
          </p>
        </article>
      </div>

      <div className="telemetryRows">
        {rows.map((row) => (
          <article key={row.label}>
            <div>
              <strong>{row.label}</strong>
              <span>{row.status}</span>
            </div>
            <div className="telemetryBar" aria-label={`${row.label}: ${row.level}%`}>
              <span style={{ width: `${Math.min(100, Math.max(0, row.level))}%` }} />
            </div>
            <b>{row.value}</b>
          </article>
        ))}
      </div>
    </section>
  );
}
