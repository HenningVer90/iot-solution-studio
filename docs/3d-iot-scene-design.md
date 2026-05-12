# 3D IoT Scene Design Direction

## Goal

Create a code-native 3D-style IoT model that feels like an annotated smart-home or smart-site floorplan, generated from solution nodes and links. The scene should help users understand where hardware lives, how data moves, and which parts of the solution are physical, digital, or human-operated.

This should build on the existing `VisualizationSpec` shape rather than becoming a separate art asset. The model can start as CSS/SVG/HTML isometric composition and later move to Canvas or WebGL if interaction becomes more demanding.

## Visual Direction

Use a warm technical studio look: architectural model meets product explainer. The scene should feel precise, approachable, and slightly tactile, not photorealistic.

- The base is a thick isometric floor slab with a beveled edge, soft shadow, and subtle grid.
- Zones are translucent raised room plates or wall outlines, not fully enclosed dollhouse rooms.
- Devices are small extruded markers with unique silhouettes by type.
- Labels are anchored callouts with thin leader lines and compact metadata.
- Signal paths use glowing arcs above the slab for wireless links and low-profile cables on the slab for wired links.
- Cloud and user nodes live just outside the floor boundary, connected with elevated arcs to show they are off-site actors.
- Safety, privacy, or installation risk can appear as amber caution chips attached to relevant nodes.

## Scene Anatomy

### Floor Slab

The floor is the visual anchor and should adapt to the environment field.

- `home`: compact slab with 3 to 5 zones such as living area, bedroom, kitchen, garage, or entry.
- `small_business`: deeper rectangular slab with storefront, storage, utility, and checkout zones.
- `farm`: split slab with outdoor field strips, shed, water tank, and gateway mast.
- `workshop`: open floor with workbench, power zone, entrance, and ventilation zone.
- `office`: modular room grid with meeting room, desks, server closet, and entry.
- `other`: neutral slab with generic zones based on node labels.

Recommended styling:

- Floor top: warm off-white or muted sage with subtle grid.
- Floor edge: darker teal-gray bevel to create depth.
- Walls: short translucent rails, 10 to 18 px high in isometric projection.
- Zone fills: low-opacity color washes, only strong enough to support grouping.

### Device Forms

Each `VisualizationNodeType` should map to a recognizable code-native object.

- `environment`: zone plate, room tag, or site boundary marker.
- `sensor`: small cylinder, puck, or wall dot with a glowing top.
- `controller`: compact box with a tiny status LED and cable ports.
- `network`: router/gateway mast with stacked signal rings.
- `cloud`: floating rounded cloud tile outside the slab.
- `user`: phone/dashboard card or human avatar tile outside the slab.
- `actuator`: switch, relay, valve, motor, siren, smart plug, or light module.

Keep silhouettes simple enough to render with CSS boxes, pseudo-elements, inline SVG, or small component primitives.

## Generated Layout Rules

The scene should be generated from nodes and links without manual art direction.

- Normalize `node.x` and `node.y` into floor coordinates, then apply isometric projection.
- Keep physical nodes inside the slab and digital/user nodes outside the slab edge.
- Cluster nodes by environment zone when labels imply rooms or site areas.
- Place controllers near the center of physical devices unless a link suggests a gateway path.
- Draw wired links as slab-level lines with small endpoint plugs.
- Draw wireless links as elevated arcs with a soft glow and dashed pulse.
- Draw cloud/user links as high arcs that leave the slab boundary.
- Avoid crossing labels over devices; prefer four callout lanes around the scene.
- If nodes overlap, nudge lower-priority nodes outward from the densest cluster.

Recommended visual priority:

1. Environment zones and floor context.
2. Sensors, actuators, and controllers.
3. Network path and cloud/user destination.
4. Labels, risk chips, and link captions.

## Color System

Use the existing product palette as the base so the scene belongs to IoT Solution Studio.

- Environment: warm amber or muted sand.
- Sensor: mint green with a small glow.
- Controller: clean blue with darker port detail.
- Network: steel gray with teal signal rings.
- Cloud: pale cyan, lifted and soft.
- User: coral or warm peach.
- Actuator: soft orange with stronger edge detail.
- Risk/caution: amber chip with dark text.
- Active/good status: teal.
- Warning status: amber.
- Error/offline status: muted red.

The 3D scene should avoid saturated rainbow coloring. Color is for type recognition and status; depth comes from light, shadow, bevels, and spacing.

## Label And Callout Style

Labels should make the scene useful without covering the model.

- Use short title labels first, with node type as a small uppercase eyebrow.
- Place details such as "Wi-Fi", "MQTT", "alerts", or "automation" in small chips.
- Link captions should appear only on hover/focus or in a selected state when the scene is dense.
- Callout leader lines should use 1 px strokes with small round endpoints.
- Critical risks can pin to a node as a small caution tag rather than a long paragraph.

Recommended label structure:

```text
SENSOR
Occupancy sensor
Wi-Fi | motion
```

## Motion

Motion should explain state, not decorate the scene.

- On first render, reveal the floor first, then zones, then devices, then links, then labels.
- Use subtle signal pulses on active wireless links.
- On hover/focus, lift the selected device 4 to 8 px and brighten its connected paths.
- In loading state, show a ghost floor grid scanning before nodes appear.
- Respect reduced motion by disabling pulse loops and using instant state changes.

## Recommended UI States

### Empty

Show a muted floor slab with 3 placeholder pins and a message: "Generate a solution to place devices in the model." Keep it calm and instructive.

### Generating

Show a floor grid scan, then placeholder device blocks appearing in sequence. Avoid fake certainty: do not show final labels until the response is available.

### Generated

Show the full model with type-colored devices, primary links, and concise callouts. Default to readable overview, not maximum detail.

### Hover Or Focus

Highlight the selected node, connected links, and direct neighbor nodes. Fade unrelated labels to reduce clutter. Keyboard focus should produce the same result as hover.

### Selected Node

Open a compact side or bottom detail card with purpose, buying guidance, safety note, and connected data flow. The 3D scene should remain visible.

### Link Selected

Show link label, transport assumption, direction, and risk if known. Example: "Sensor to gateway: occupancy event over Wi-Fi."

### Warning

Attach an amber chip to the affected node or link. Use warnings for safety, privacy, installation complexity, weak connectivity, or uncertain assumptions.

### Offline Or Missing Data

Desaturate the node, remove pulse motion, and show a small offline badge. Keep the layout stable so users can compare before and after states.

### Mobile

Use a shallower isometric angle, fewer always-on labels, and a horizontal detail sheet. Prioritize tap targets over visual density.

## Data Extensions To Consider

The current `VisualizationSpec` is enough for a first scene. These optional fields would make the model more semantically rich later:

```ts
type VisualizationNode = {
  id: string;
  label: string;
  type: VisualizationNodeType;
  x: number;
  y: number;
  zone?: string;
  status?: "planned" | "active" | "warning" | "offline";
  iconHint?: "plug" | "camera" | "thermostat" | "valve" | "light" | "phone" | "gateway";
  riskLevel?: "none" | "low" | "medium" | "high";
};

type VisualizationLink = {
  from: string;
  to: string;
  label: string;
  transport?: "wired" | "wifi" | "bluetooth" | "zigbee" | "cellular" | "cloud";
  direction?: "one-way" | "two-way";
  status?: "planned" | "active" | "warning" | "offline";
};
```

These fields should remain optional so fallback responses and existing generated responses do not break.

## Implementation Notes For A Future Component

- Name the component something explicit such as `IoTScene3D` or `IsometricIoTScene`.
- Keep accessibility paired with the visual model by retaining an SVG or text description of all nodes and links.
- Use CSS custom properties for position, color, elevation, and selected state.
- Keep the existing simple diagram available as a fallback or accessibility companion.
- Treat the scene as generated UI, not an uploaded image, so it can respond to user selection and saved project data.
- Avoid requiring WebGL for the MVP; CSS 3D plus SVG overlays is sufficient for the current scope.

## Quality Bar

The finished scene should pass three checks:

- A beginner can identify what is installed where.
- A builder can understand what connects to what.
- A stakeholder can see the solution as a tangible smart environment, not just a flowchart.
