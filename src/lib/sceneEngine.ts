import type {
  VisualizationNode,
  VisualizationNodeType,
  VisualizationSpec
} from "@/types/solution";

export type ScenePoint = {
  x: number;
  y: number;
};

export type SceneDevice = {
  id: string;
  label: string;
  type: VisualizationNodeType;
  logicalX: number;
  logicalY: number;
  point: ScenePoint;
  color: string;
  external: boolean;
};

export type SceneLink = {
  id: string;
  label: string;
  from: SceneDevice;
  to: SceneDevice;
  path: string;
  elevated: boolean;
};

export type SceneZone = {
  id: string;
  label: string;
  points: string;
  center: ScenePoint;
};

export type SceneModel = {
  floorTop: string;
  floorEdge: string;
  gridLines: Array<{ id: string; from: ScenePoint; to: ScenePoint }>;
  wallLines: Array<{ id: string; from: ScenePoint; to: ScenePoint }>;
  zones: SceneZone[];
  devices: SceneDevice[];
  links: SceneLink[];
};

const colors: Record<VisualizationNodeType, string> = {
  environment: "#e6bd68",
  sensor: "#73d9b1",
  controller: "#7fa7f7",
  network: "#b9c4d2",
  cloud: "#9bd8ed",
  user: "#f3a49a",
  actuator: "#f4c17f"
};

const externalTypes = new Set<VisualizationNodeType>(["cloud", "user"]);

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function project(u: number, v: number, z = 0): ScenePoint {
  return {
    x: 500 + (u - v) * 360,
    y: 116 + (u + v) * 150 - z
  };
}

function pointString(point: ScenePoint) {
  return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
}

function polygon(points: ScenePoint[]) {
  return points.map(pointString).join(" ");
}

function buildGridLines() {
  const lines: SceneModel["gridLines"] = [];

  for (let i = 1; i < 6; i += 1) {
    lines.push({
      id: `u-${i}`,
      from: project(i / 6, 0),
      to: project(i / 6, 1)
    });
    lines.push({
      id: `v-${i}`,
      from: project(0, i / 6),
      to: project(1, i / 6)
    });
  }

  return lines;
}

const typePriority: Record<VisualizationNodeType, number> = {
  environment: 0,
  sensor: 1,
  controller: 2,
  network: 3,
  actuator: 4,
  cloud: 5,
  user: 6
};

const floorSlots: Record<
  Exclude<VisualizationNodeType, "cloud" | "user">,
  Array<{ u: number; v: number; z?: number }>
> = {
  environment: [
    { u: 0.3, v: 0.27, z: 6 },
    { u: 0.68, v: 0.28, z: 6 },
    { u: 0.32, v: 0.64, z: 6 },
    { u: 0.68, v: 0.64, z: 6 }
  ],
  sensor: [
    { u: 0.22, v: 0.35, z: 38 },
    { u: 0.34, v: 0.2, z: 38 },
    { u: 0.3, v: 0.66, z: 38 },
    { u: 0.5, v: 0.38, z: 38 },
    { u: 0.46, v: 0.72, z: 38 }
  ],
  controller: [
    { u: 0.48, v: 0.5, z: 44 },
    { u: 0.42, v: 0.28, z: 44 },
    { u: 0.58, v: 0.64, z: 44 }
  ],
  network: [
    { u: 0.66, v: 0.22, z: 62 },
    { u: 0.72, v: 0.48, z: 62 },
    { u: 0.62, v: 0.7, z: 62 }
  ],
  actuator: [
    { u: 0.78, v: 0.36, z: 42 },
    { u: 0.72, v: 0.68, z: 42 },
    { u: 0.56, v: 0.24, z: 42 }
  ]
};

const externalSlots: Record<"cloud" | "user", ScenePoint[]> = {
  cloud: [
    { x: 800, y: 134 },
    { x: 860, y: 188 },
    { x: 822, y: 246 }
  ],
  user: [
    { x: 830, y: 312 },
    { x: 766, y: 376 },
    { x: 888, y: 386 }
  ]
};

const zoneSlots = [
  { u: 0.16, v: 0.2, width: 0.32, depth: 0.2 },
  { u: 0.54, v: 0.2, width: 0.3, depth: 0.2 },
  { u: 0.2, v: 0.58, width: 0.28, depth: 0.2 },
  { u: 0.56, v: 0.58, width: 0.28, depth: 0.2 }
];

function shortenLabel(label: string, maxLength: number) {
  if (label.length <= maxLength) {
    return label;
  }

  return `${label.slice(0, maxLength - 3).trim()}...`;
}

function orderedNodes(nodes: VisualizationNode[]) {
  return nodes
    .map((node, index) => ({ index, node }))
    .sort((a, b) => {
      const priorityDelta = typePriority[a.node.type] - typePriority[b.node.type];

      return priorityDelta || a.index - b.index;
    })
    .map(({ node }) => node);
}

function slotForNode(
  node: VisualizationNode,
  typeCounts: Map<VisualizationNodeType, number>
) {
  const currentTypeCount = typeCounts.get(node.type) || 0;
  typeCounts.set(node.type, currentTypeCount + 1);

  if (node.type === "cloud" || node.type === "user") {
    const slots = externalSlots[node.type];
    const point = slots[currentTypeCount % slots.length];

    return {
      logicalX: 1.08,
      logicalY: 0.22 + currentTypeCount * 0.16,
      point
    };
  }

  const slots = floorSlots[node.type];
  const base = slots[currentTypeCount % slots.length];
  const wrapOffset = Math.floor(currentTypeCount / slots.length) * 0.04;
  const logicalX = clamp(base.u + wrapOffset, 0.12, 0.88);
  const logicalY = clamp(base.v + wrapOffset, 0.12, 0.88);

  return {
    logicalX,
    logicalY,
    point: project(logicalX, logicalY, base.z ?? 38)
  };
}

function zoneFor(node: VisualizationNode, index: number): SceneZone {
  const slot = zoneSlots[index % zoneSlots.length];
  const corners = [
    project(slot.u, slot.v, 2),
    project(slot.u + slot.width, slot.v, 2),
    project(slot.u + slot.width, slot.v + slot.depth, 2),
    project(slot.u, slot.v + slot.depth, 2)
  ];

  return {
    id: node.id,
    label: shortenLabel(node.label, 22),
    points: polygon(corners),
    center: project(slot.u + slot.width / 2, slot.v + slot.depth / 2, 6)
  };
}

export function buildSceneModel(visualization: VisualizationSpec): SceneModel {
  const floorCorners = [project(0, 0), project(1, 0), project(1, 1), project(0, 1)];
  const edgeCorners = [
    floorCorners[3],
    floorCorners[2],
    { x: floorCorners[2].x, y: floorCorners[2].y + 42 },
    { x: floorCorners[3].x, y: floorCorners[3].y + 42 }
  ];

  const typeCounts = new Map<VisualizationNodeType, number>();
  const devices = orderedNodes(visualization.nodes).map((node): SceneDevice => {
    const external = externalTypes.has(node.type);
    const slot = slotForNode(node, typeCounts);

    return {
      id: node.id,
      label: node.label,
      type: node.type,
      logicalX: slot.logicalX,
      logicalY: slot.logicalY,
      point: slot.point,
      color: colors[node.type],
      external
    };
  });

  const devicesById = new Map(devices.map((device) => [device.id, device]));
  const links = visualization.links.flatMap((link, index): SceneLink[] => {
    const from = devicesById.get(link.from);
    const to = devicesById.get(link.to);

    if (!from || !to) {
      return [];
    }

    const elevated = from.external || to.external || /wifi|cloud|alert|phone/i.test(link.label);
    const midX = (from.point.x + to.point.x) / 2;
    const midY = (from.point.y + to.point.y) / 2 - (elevated ? 74 : 18);

    return [
      {
        id: `${link.from}-${link.to}-${index}`,
        label: link.label,
        from,
        to,
        elevated,
        path: `M ${from.point.x.toFixed(1)} ${from.point.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${to.point.x.toFixed(1)} ${to.point.y.toFixed(1)}`
      }
    ];
  });

  const environmentNodes = visualization.nodes
    .filter((node) => node.type === "environment")
    .slice(0, 4);

  return {
    floorTop: polygon(floorCorners),
    floorEdge: polygon(edgeCorners),
    gridLines: buildGridLines(),
    wallLines: [
      { id: "front-wall", from: project(0.05, 0.94, 14), to: project(0.95, 0.94, 14) },
      { id: "left-wall", from: project(0.05, 0.05, 14), to: project(0.05, 0.94, 14) },
      { id: "back-wall", from: project(0.05, 0.05, 14), to: project(0.95, 0.05, 14) },
      { id: "right-wall", from: project(0.95, 0.05, 14), to: project(0.95, 0.94, 14) }
    ],
    zones:
      environmentNodes.length > 0
        ? environmentNodes.map(zoneFor)
        : [
            {
              id: "site-zone",
              label: "IoT site",
              points: polygon([project(0.18, 0.2, 2), project(0.54, 0.2, 2), project(0.54, 0.42, 2), project(0.18, 0.42, 2)]),
              center: project(0.36, 0.31, 6)
            }
          ],
    devices,
    links
  };
}
