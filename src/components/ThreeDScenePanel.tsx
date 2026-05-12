import { buildSceneModel } from "@/lib/sceneEngine";
import type { VisualizationNodeType, VisualizationSpec } from "@/types/solution";

type ThreeDScenePanelProps = {
  visualization: VisualizationSpec;
};

const nodeTypeLabels: Record<VisualizationNodeType, string> = {
  environment: "Zone",
  sensor: "Sensor",
  controller: "Controller",
  network: "Gateway",
  cloud: "Cloud",
  user: "User",
  actuator: "Actuator"
};

function getShape(type: VisualizationNodeType) {
  if (type === "sensor") {
    return "sensor";
  }

  if (type === "network") {
    return "gateway";
  }

  if (type === "actuator") {
    return "actuator";
  }

  if (type === "cloud" || type === "user") {
    return "external";
  }

  return "box";
}

export function ThreeDScenePanel({ visualization }: ThreeDScenePanelProps) {
  const scene = buildSceneModel(visualization);
  const visibleDevices = scene.devices
    .filter((device) => device.type !== "environment")
    .slice(0, 12);
  const summary = scene.links
    .map((link) => `${link.from.label} to ${link.to.label}: ${link.label}`)
    .join(". ");

  return (
    <section className="scene3dPanel" aria-labelledby="scene3d-title">
      <div className="scene3dHeader">
        <div>
          <p className="sectionKicker">Generated 3D site model</p>
          <h2 id="scene3d-title">{visualization.title}</h2>
          <p>
            A generated deployment model of the proposed IoT solution: site zones
            sit on the floor plan, devices are numbered in place, and the readable
            legend keeps labels from crowding the model.
          </p>
        </div>
        <span>Scene engine</span>
      </div>

      <svg
        className="scene3dSvg"
        viewBox="0 0 1000 620"
        role="img"
        aria-labelledby="scene3d-title scene3d-desc"
      >
        <desc id="scene3d-desc">
          {visualization.caption} Connections: {summary}
        </desc>
        <defs>
          <linearGradient id="scene3d-bg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#10252e" />
            <stop offset="55%" stopColor="#0f5d50" />
            <stop offset="100%" stopColor="#17323c" />
          </linearGradient>
          <linearGradient id="scene3d-floor" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#fff7e7" />
            <stop offset="100%" stopColor="#ccddd5" />
          </linearGradient>
          <linearGradient id="scene3d-edge" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#654532" />
            <stop offset="100%" stopColor="#24383f" />
          </linearGradient>
          <filter id="scene3d-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="20" stdDeviation="18" floodOpacity="0.28" />
          </filter>
          <filter id="scene3d-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect className="scene3dBackdrop" x="0" y="0" width="1000" height="620" rx="28" />
        <g filter="url(#scene3d-shadow)">
          <polygon className="scene3dFloorEdge" points={scene.floorEdge} />
          <polygon className="scene3dFloorTop" points={scene.floorTop} />
        </g>

        {scene.gridLines.map((line) => (
          <line
            className="scene3dGridLine"
            key={line.id}
            x1={line.from.x}
            x2={line.to.x}
            y1={line.from.y}
            y2={line.to.y}
          />
        ))}

        {scene.zones.map((zone) => (
          <g key={zone.id}>
            <polygon className="scene3dZoneSvg" points={zone.points} />
            <text className="scene3dZoneLabel" x={zone.center.x} y={zone.center.y}>
              {zone.label}
            </text>
          </g>
        ))}

        {scene.wallLines.map((line) => (
          <line
            className="scene3dWallLine"
            key={line.id}
            x1={line.from.x}
            x2={line.to.x}
            y1={line.from.y}
            y2={line.to.y}
          />
        ))}

        {scene.links.map((link) => (
          <path
            className={link.elevated ? "scene3dPath elevated" : "scene3dPath"}
            d={link.path}
            key={link.id}
          />
        ))}

        {visibleDevices.map((device, index) => {
          const shape = getShape(device.type);

          return (
            <g className={`scene3dDevice ${shape}`} key={device.id}>
              {shape === "sensor" ? (
                <>
                  <ellipse
                    className="scene3dDeviceShadow"
                    cx={device.point.x}
                    cy={device.point.y + 18}
                    rx="26"
                    ry="10"
                  />
                  <circle
                    cx={device.point.x}
                    cy={device.point.y}
                    fill={device.color}
                    filter="url(#scene3d-glow)"
                    r="24"
                  />
                  <circle className="scene3dDeviceHighlight" cx={device.point.x - 6} cy={device.point.y - 7} r="5" />
                </>
              ) : (
                <>
                  <ellipse
                    className="scene3dDeviceShadow"
                    cx={device.point.x}
                    cy={device.point.y + 24}
                    rx="36"
                    ry="12"
                  />
                  <rect
                    className="scene3dDeviceBlock"
                    fill={device.color}
                    height={shape === "external" ? 64 : 56}
                    rx="14"
                    width={shape === "gateway" ? 80 : 98}
                    x={device.point.x - (shape === "gateway" ? 40 : 49)}
                    y={device.point.y - 38}
                  />
                  <rect
                    className="scene3dDeviceHighlight"
                    height="10"
                    rx="5"
                    width="44"
                    x={device.point.x - 32}
                    y={device.point.y - 28}
                  />
                  {shape === "gateway" ? (
                    <>
                      <path className="scene3dSignalArc" d={`M ${device.point.x - 28} ${device.point.y - 46} Q ${device.point.x} ${device.point.y - 76} ${device.point.x + 28} ${device.point.y - 46}`} />
                      <path className="scene3dSignalArc wide" d={`M ${device.point.x - 42} ${device.point.y - 40} Q ${device.point.x} ${device.point.y - 92} ${device.point.x + 42} ${device.point.y - 40}`} />
                    </>
                  ) : null}
                </>
              )}
              <circle
                className="scene3dDeviceBadge"
                cx={device.point.x}
                cy={shape === "sensor" ? device.point.y : device.point.y - 8}
                r="14"
              />
              <text
                className="scene3dDeviceNumber"
                dominantBaseline="middle"
                x={device.point.x}
                y={shape === "sensor" ? device.point.y + 1 : device.point.y - 7}
              >
                {index + 1}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="scene3dLegend" aria-label="3D model device legend">
        {visibleDevices.map((device, index) => (
          <article className="scene3dLegendCard" key={`${device.id}-legend`}>
            <span
              className="scene3dLegendNumber"
              style={{ backgroundColor: device.color }}
            >
              {index + 1}
            </span>
            <div>
              <small>{nodeTypeLabels[device.type]}</small>
              <strong>{device.label}</strong>
            </div>
          </article>
        ))}
      </div>

      <p className="scene3dDescription">{visualization.caption}</p>
    </section>
  );
}
