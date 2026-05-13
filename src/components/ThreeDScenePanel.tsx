import type { CSSProperties } from "react";
import type {
  VisualizationNode,
  VisualizationNodeType,
  VisualizationSpec
} from "@/types/solution";

type ThreeDScenePanelProps = {
  visualization: VisualizationSpec;
};

type ComponentGroup = {
  accent: string;
  id: string;
  items: string[];
  role: string;
  title: string;
};

const fallbackLabels: Record<VisualizationNodeType, string[]> = {
  environment: ["Problem area"],
  sensor: ["Primary sensor"],
  controller: ["Local controller"],
  network: ["Gateway"],
  cloud: ["IoT cloud"],
  user: ["Dashboard user"],
  actuator: ["Safe actuator"]
};

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function labelsFor(
  nodes: VisualizationNode[],
  types: VisualizationNodeType[],
  fallback: string[],
  limit = 3
) {
  const labels = unique(
    nodes
      .filter((node) => types.includes(node.type))
      .map((node) => node.label.trim())
  ).slice(0, limit);

  return labels.length > 0 ? labels : fallback;
}

function buildComponentGroups(visualization: VisualizationSpec): ComponentGroup[] {
  const nodes = visualization.nodes;
  const links = unique(visualization.links.map((link) => link.label.trim())).slice(0, 3);

  return [
    {
      accent: "#73d9b1",
      id: "things",
      role: "Things and sensors",
      title: "Measure the real world",
      items: labelsFor(nodes, ["sensor"], fallbackLabels.sensor)
    },
    {
      accent: "#7fa7f7",
      id: "edge",
      role: "Edge control",
      title: "Read, filter, and decide locally",
      items: labelsFor(nodes, ["controller", "actuator"], [
        ...fallbackLabels.controller,
        ...fallbackLabels.actuator
      ])
    },
    {
      accent: "#b9c4d2",
      id: "connectivity",
      role: "Connectivity",
      title: "Move telemetry securely",
      items: labelsFor(nodes, ["network"], fallbackLabels.network)
    },
    {
      accent: "#9bd8ed",
      id: "cloud",
      role: "Cloud and storage",
      title: "Store events and device state",
      items: labelsFor(nodes, ["cloud"], fallbackLabels.cloud)
    },
    {
      accent: "#f4c17f",
      id: "analytics",
      role: "Rules and analytics",
      title: "Turn readings into insight",
      items: links.length > 0 ? links : ["Alert threshold", "Trend detection", "Rule engine"]
    },
    {
      accent: "#f3a49a",
      id: "interface",
      role: "User interface",
      title: "Show action clearly",
      items: labelsFor(nodes, ["user"], fallbackLabels.user)
    }
  ];
}

export function ThreeDScenePanel({ visualization }: ThreeDScenePanelProps) {
  const groups = buildComponentGroups(visualization);
  const siteContext = labelsFor(
    visualization.nodes,
    ["environment"],
    fallbackLabels.environment,
    4
  );
  const componentCount = visualization.nodes.filter(
    (node) => node.type !== "environment"
  ).length;

  return (
    <section
      className="scene3dPanel scene3dPanelPremium"
      aria-labelledby="scene3d-title"
    >
      <div className="scene3dHeader">
        <div>
          <p className="sectionKicker">Generated IoT component architecture</p>
          <h2 id="scene3d-title">{visualization.title}</h2>
          <p>
            A clearer generated component map: the physical sensors, edge
            controller, connectivity layer, cloud services, analytics rules, and
            dashboard are separated so users can see what each part does.
          </p>
        </div>
        <span>Component map</span>
      </div>

      <div
        className="componentTwinShell"
        role="img"
        aria-label={`${visualization.title}. The IoT architecture flows from sensors to edge control, connectivity, cloud, analytics, and dashboard.`}
      >
        <div className="componentTwinBackdrop" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="componentSiteStrip">
          <div>
            <span>Site context</span>
            <strong>{siteContext.join(" / ")}</strong>
          </div>
          <p>{visualization.caption}</p>
        </div>

        <div className="componentFlowCore">
          {groups.map((group, index) => (
            <article
              className={`componentNode componentNode-${group.id}`}
              key={group.id}
              style={{ "--component-accent": group.accent } as CSSProperties}
            >
              <div className="componentNodeTop">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <i aria-hidden="true" />
              </div>
              <small>{group.role}</small>
              <strong>{group.title}</strong>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="componentDataRibbon">
          <span>Telemetry flow</span>
          <strong>
            Sensors -&gt; edge control -&gt; gateway -&gt; cloud -&gt; analytics
            -&gt; dashboard
          </strong>
        </div>
      </div>

      <div className="scene3dInsightRail componentInsightRail" aria-label="Component map summary">
        <article>
          <span>{componentCount}</span>
          <strong>Solution components</strong>
          <p>Hardware, cloud, and user-facing pieces are now named directly.</p>
        </article>
        <article>
          <span>{visualization.links.length}</span>
          <strong>Data connections</strong>
          <p>The map shows how readings become alerts, rules, and dashboard state.</p>
        </article>
        <article>
          <span>{groups.length}</span>
          <strong>IoT layers</strong>
          <p>Things, edge, network, cloud, analytics, and interface are separated.</p>
        </article>
      </div>
    </section>
  );
}
