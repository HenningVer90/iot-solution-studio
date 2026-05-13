import { getUseCaseProfile } from "@/lib/iotUseCases";
import type { SolutionOption, SolutionResponse } from "@/types/solution";

type TelemetryDashboardProps = {
  builderPlanName: string;
  onDashboardUpgrade: () => void;
  solution: SolutionResponse;
  recommended?: SolutionOption;
};

function getSourceLabel(source: SolutionResponse["source"]) {
  return source === "ai" ? "AI blueprint" : "Demo blueprint";
}

function getDashboardPromise(label: string) {
  return `After upgrade, this becomes a saved ${label.toLowerCase()} workspace with editable thresholds, alert rules, device setup notes, and a live telemetry view once hardware is connected.`;
}

function getSignalConfidence(rows: Array<{ level: number }>) {
  if (rows.length === 0) {
    return 78;
  }

  const average =
    rows.reduce((total, row) => total + Math.min(100, Math.max(0, row.level)), 0) /
    rows.length;

  return Math.round(Math.min(96, Math.max(72, average + 12)));
}

export function TelemetryDashboard({
  builderPlanName,
  onDashboardUpgrade,
  solution,
  recommended
}: TelemetryDashboardProps) {
  const profile = getUseCaseProfile(solution, recommended);
  const componentCount = recommended?.coreComponents.length || 0;
  const ruleCount = recommended?.dataFlow.length || 0;
  const rows = profile.dashboardRows;
  const confidence = getSignalConfidence(rows);
  const elevatedSignals = rows.filter((row) => row.level >= 70).length;
  const primaryRows = rows.slice(0, 5);

  return (
    <section className="telemetryPanel telemetryPanelPremium" id="dashboard-preview">
      <div className="telemetryHeader telemetryHeaderPremium">
        <div>
          <p className="sectionKicker">Telemetry dashboard</p>
          <h2>{profile.label} command center.</h2>
          <p>
            A high-fidelity preview of the control room this project can become:
            live signals, event context, alert readiness, and a clear path from
            simulated planning to connected hardware.
          </p>
        </div>
        <div className="telemetryStatusStack" aria-label="Dashboard status">
          <span>{getSourceLabel(solution.source)}</span>
          <strong>Digital twin preview</strong>
          <small>Live-ready after device setup</small>
        </div>
      </div>

      <div className="telemetryCockpit">
        <article className="telemetryCockpitHero">
          <div className="cockpitTopline">
            <span>Live system state</span>
            <b>{confidence}% confidence</b>
          </div>
          <h3>{recommended?.title || "Recommended solution"}</h3>
          <p>
            The dashboard adapts to the detected IoT domain so water, energy,
            access, climate, agriculture, safety, and asset-monitoring projects
            each surface the signals that matter.
          </p>

          <div className="cockpitScene" aria-hidden="true">
            <span className="cockpitOrbit orbitOne" />
            <span className="cockpitOrbit orbitTwo" />
            <span className="cockpitFloor" />
            <span className="cockpitPulse pulseOne" />
            <span className="cockpitPulse pulseTwo" />
            <span className="cockpitPulse pulseThree" />
            <span className="cockpitDevice deviceOne" />
            <span className="cockpitDevice deviceTwo" />
            <span className="cockpitDevice deviceThree" />
            <span className="cockpitPath pathOne" />
            <span className="cockpitPath pathTwo" />
          </div>
        </article>

        <div className="telemetryKpiStack" aria-label="Dashboard summary metrics">
          <article>
            <span>{componentCount}</span>
            <strong>Devices mapped</strong>
            <p>Sensors, gateways, controllers, services, and user touchpoints.</p>
          </article>
          <article>
            <span>{ruleCount}</span>
            <strong>Rules drafted</strong>
            <p>Data-flow steps ready to become alerts or workflow logic.</p>
          </article>
          <article>
            <span>{Math.max(1, elevatedSignals)}</span>
            <strong>Signals to watch</strong>
            <p>Priority readings that deserve thresholds before hardware goes live.</p>
          </article>
        </div>
      </div>

      <div className="telemetryCommandGrid">
        <article className="telemetrySignalPanel">
          <div className="dashboardPanelHeader">
            <span>Operational signals</span>
            <strong>{profile.label} trend</strong>
          </div>
          <div className="premiumSignalList">
            {primaryRows.map((row) => (
              <div className="premiumSignalRow" key={row.label}>
                <div>
                  <strong>{row.label}</strong>
                  <span>{row.status}</span>
                </div>
                <div className="premiumSignalTrack" aria-label={`${row.label}: ${row.level}%`}>
                  <span style={{ width: `${Math.min(100, Math.max(0, row.level))}%` }} />
                </div>
                <b>{row.value}</b>
              </div>
            ))}
          </div>
        </article>

        <article className="telemetryEventPanelPremium">
          <div className="dashboardPanelHeader">
            <span>Event stream</span>
            <strong>What changed recently</strong>
          </div>
          <ol>
            {primaryRows.slice(0, 4).map((row, index) => (
              <li key={row.label}>
                <i>{String(index + 1).padStart(2, "0")}</i>
                <div>
                  <strong>{row.label}</strong>
                  <span>{row.status}</span>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="telemetryUnlockPanel">
          <span>Workspace unlock</span>
          <strong>From preview to an actual dashboard</strong>
          <p>{getDashboardPromise(profile.label)}</p>
          <button className="inlineUpgradeButton" type="button" onClick={onDashboardUpgrade}>
            Unlock with {builderPlanName}
          </button>
        </article>
      </div>
    </section>
  );
}
