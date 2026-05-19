# IoT Builder Embed Recommendation

## Decision

Use Node-RED as the embedded working automation builder, then use FlowFuse as the managed operations layer once the Node-RED flow is proven.

Why:

- Node-RED is built for wiring hardware devices, APIs, MQTT, rules, dashboards, and online services with a browser-based flow editor.
- FlowFuse adds the production layer around Node-RED: cloud/self-hosted management, remote device management, snapshots/version history, collaboration, RBAC, and edge deployment.
- The IoT Studio configuration canvas should remain the client-friendly planning layer. Node-RED should become the working automation layer. FlowFuse should become the management layer after the user has a working Node-RED flow.

## Comparison

- Node-RED: best first choice for building IoT flows, MQTT wiring, HTTP/API integration, rules, dashboards, and debug views.
- FlowFuse: best follow-on choice for managed Node-RED instances, snapshots, teams, devices, and operations.
- n8n: useful later for SaaS/business automation after telemetry exists, such as tickets, emails, spreadsheets, CRM updates, and AI agent handoffs.
- Flowise: useful for LLM agents, RAG, and AI workflow prototypes, but it is not the primary IoT hardware/telemetry builder.
- FUXA: useful later for SCADA/HMI dashboards and real-time process visualization, especially industrial plant-room style screens.
- CDP Studio: powerful for industrial automation/control, but too heavy for the first SaaS embed and not as beginner-friendly as Node-RED.

## Implementation Notes

- `DeviceConfigurator` now includes an embed panel below the planning canvas.
- `DeviceConfigurator` can copy the current canvas as importable Node-RED JSON and now also reveals a visible import package with copy, download, and open-Node-RED actions. This is the safest first "pull through" step because the user can inspect the generated flow before deploying it.
- Set `NEXT_PUBLIC_NODE_RED_EDITOR_URL` only when there is a safe hosted Node-RED editor URL to show. This value is public, so never put credentials in it.
- Set `NEXT_PUBLIC_FLOWFUSE_EDITOR_URL` only when there is a safe browser URL to show. This value is public, so never put API tokens or credentials in it.
- If Node-RED blocks iframe embedding, keep the panel but open the authenticated builder in a new tab.
- Keep any FlowFuse API token server-only in a future variable such as `FLOWFUSE_API_TOKEN`.
- Future direct deploy can use Node-RED's Admin API after `NODE_RED_ADMIN_URL` and `NODE_RED_ADMIN_TOKEN` are configured server-side. Do not push directly to a live flow without a preview/confirmation step because Node-RED flow deployment can affect running automations.

## Current Flow Export Behavior

- Builds a Node-RED starter tab named `IoT Studio Node-RED starter`.
- Adds a safe `inject` node that simulates telemetry.
- Converts every placed widget into a `function` node containing its layer, signal, role, and installation note.
- Connects the nodes in the same ordered data-flow sequence used by the configuration canvas animation.
- Ends with a `debug` node so the user can inspect the generated stack payload before wiring real MQTT, HTTP, dashboard, or device nodes.
- If clipboard access or popup opening fails, the app still shows the generated JSON so the user can manually import it with Node-RED's Import > Clipboard flow.

## Sources

- Node-RED official about page: https://nodered.org/about/
- Node-RED official home page: https://nodered.org/
- Node-RED user guide: https://nodered.org/docs/user-guide/
- Node-RED Admin API: https://nodered.org/docs/api/admin/
- FlowFuse platform features: https://flowfuse.com/platform/features/
- FlowFuse Device Agent docs: https://flowfuse.com/docs/device-agent/introduction/
- n8n docs: https://docs.n8n.io/
- Flowise docs: https://docs.flowiseai.com/
- FUXA repository/docs: https://github.com/frangoteam/fuxa
