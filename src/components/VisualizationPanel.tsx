import type {
  VisualizationNode,
  VisualizationNodeType,
  VisualizationSpec
} from "@/types/solution";

type VisualizationPanelProps = {
  visualization: VisualizationSpec;
};

const nodeColors: Record<VisualizationNodeType, string> = {
  environment: "#f5c86d",
  sensor: "#87dfbd",
  controller: "#8fb1ff",
  network: "#b8c7d9",
  cloud: "#9ed9ef",
  user: "#ffad9f",
  actuator: "#ffd39a"
};

type DiagramLaneId = "site" | "sense" | "edge" | "act" | "experience";

const diagramLanes: Array<{ id: DiagramLaneId; label: string; x: number }> = [
  { id: "site", label: "Site", x: 112 },
  { id: "sense", label: "Sense", x: 260 },
  { id: "edge", label: "Edge logic", x: 420 },
  { id: "act", label: "Actuate", x: 580 },
  { id: "experience", label: "Dashboard", x: 742 }
];

const diagramLaneByType: Record<VisualizationNodeType, DiagramLaneId> = {
  environment: "site",
  sensor: "sense",
  controller: "edge",
  network: "edge",
  actuator: "act",
  cloud: "experience",
  user: "experience"
};

function truncateLabel(label: string, maxLength = 28) {
  if (label.length <= maxLength) {
    return label;
  }

  return `${label.slice(0, maxLength - 3).trim()}...`;
}

function splitLabel(label: string) {
  const safeLabel = truncateLabel(label);
  const words = safeLabel.split(" ");

  if (safeLabel.length < 16 || words.length < 2) {
    return [safeLabel];
  }

  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
}

function getLaneY(index: number, total: number) {
  if (total <= 1) {
    return 218;
  }

  const maxGap = 78;
  const top = 92;
  const bottom = 344;
  const gap = Math.min(maxGap, (bottom - top) / (total - 1));
  const usedHeight = gap * (total - 1);
  const start = 218 - usedHeight / 2;

  return start + index * gap;
}

function layoutNodes(nodes: VisualizationNode[]) {
  const laneBuckets = new Map<DiagramLaneId, VisualizationNode[]>(
    diagramLanes.map((lane) => [lane.id, []])
  );

  nodes.forEach((node) => {
    laneBuckets.get(diagramLaneByType[node.type])?.push(node);
  });

  return nodes.map((node) => {
    const laneId = diagramLaneByType[node.type];
    const lane = diagramLanes.find((item) => item.id === laneId) || diagramLanes[0];
    const bucket = laneBuckets.get(laneId) || [];
    const laneIndex = bucket.findIndex((item) => item.id === node.id);

    return {
      ...node,
      x: lane.x,
      y: getLaneY(laneIndex, bucket.length)
    };
  });
}

function renderNode(node: VisualizationNode) {
  const lines = splitLabel(node.label);
  const fill = nodeColors[node.type];

  return (
    <g className="diagramNode" transform={`translate(${node.x} ${node.y})`} key={node.id}>
      <rect x="-68" y="-28" width="136" height="56" rx="8" fill={fill} />
      {lines.map((line, index) => (
        <text
          key={`${line}-${index}`}
          x="0"
          y={lines.length === 1 ? 5 : -2 + index * 16}
          textAnchor="middle"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export function VisualizationPanel({ visualization }: VisualizationPanelProps) {
  const fittedNodes = layoutNodes(visualization.nodes);
  const nodesById = new Map(fittedNodes.map((node) => [node.id, node]));
  const descriptionId = `${visualization.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-diagram-description`;
  const connectionSummary = visualization.links
    .map((link) => {
      const from = nodesById.get(link.from)?.label || link.from;
      const to = nodesById.get(link.to)?.label || link.to;

      return `${from} to ${to}: ${link.label}`;
    })
    .join("; ");

  return (
    <section className="visualPanel">
      <div className="visualHeader">
        <div>
          <p className="sectionKicker">Technical system map</p>
          <h2>{visualization.title}</h2>
        </div>
        <span>Generated from solution</span>
      </div>

      <svg
        viewBox="0 0 900 430"
        role="img"
        aria-labelledby={`${descriptionId}-title ${descriptionId}`}
      >
        <title id={`${descriptionId}-title`}>{visualization.title}</title>
        <desc id={descriptionId}>
          {visualization.caption} Connections: {connectionSummary}
        </desc>
        <defs>
          <pattern id="diagramGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M36 0H0V36" fill="none" stroke="rgba(20,32,38,0.07)" strokeWidth="1" />
          </pattern>
          <marker
            id="arrow"
            markerHeight="10"
            markerWidth="10"
            orient="auto"
            refX="8"
            refY="3"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="#25313b" />
          </marker>
        </defs>

        <rect className="diagramBackdrop" x="20" y="20" width="860" height="390" rx="8" />
        <rect className="diagramGrid" x="20" y="20" width="860" height="390" rx="8" />

        {diagramLanes.map((lane) => (
          <text className="diagramLaneLabel" key={lane.id} x={lane.x} y="58">
            {lane.label}
          </text>
        ))}

        {visualization.links.map((link, index) => {
          const from = nodesById.get(link.from);
          const to = nodesById.get(link.to);

          if (!from || !to) {
            return null;
          }

          const direction = from.x <= to.x ? 1 : -1;
          const bend = Math.max(48, Math.abs(to.x - from.x) / 2);
          const path = [
            `M ${from.x} ${from.y}`,
            `C ${from.x + direction * bend} ${from.y}`,
            `${to.x - direction * bend} ${to.y}`,
            `${to.x} ${to.y}`
          ].join(" ");

          return (
            <g key={`${link.from}-${link.to}-${index}`}>
              <path
                className="diagramLink"
                d={path}
                markerEnd="url(#arrow)"
              />
            </g>
          );
        })}

        {fittedNodes.map(renderNode)}
      </svg>

      <div className="diagramConnectionList" aria-label="System map connections">
        {visualization.links.slice(0, 8).map((link, index) => {
          const from = nodesById.get(link.from)?.label || link.from;
          const to = nodesById.get(link.to)?.label || link.to;

          return (
            <span key={`${link.from}-${link.to}-${index}-summary`}>
              {from} to {to}: {link.label}
            </span>
          );
        })}
      </div>

      <p>{visualization.caption}</p>
    </section>
  );
}
