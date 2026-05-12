# Conceptual Flow

## User Flow

```mermaid
flowchart TD
    A["User describes an energy-usage problem"] --> B["App collects context: environment, budget, skill level, constraints"]
    B --> C["Backend validates and structures the request"]
    C --> D["GPT solution engine or fallback engine"]
    D --> E["Generate multiple IoT solution options"]
    E --> F["Choose recommended option"]
    F --> G["Create component list and buying guidance"]
    F --> H["Create learning path and build steps"]
    F --> I["Create visualization specification"]
    G --> J["Frontend renders solution cards"]
    H --> J
    I --> K["Frontend renders visual representation"]
    J --> L["User compares options and decides next step"]
    K --> L
```

## MVP Conceptual Sequence

1. The user describes a problem, for example: "My shop lights and fridges are using too much electricity after hours."
2. The app asks for enough context to shape a useful answer.
3. The backend creates a structured prompt for the solution engine.
4. The solution engine returns a typed response with options, components, buying guidance, risks, and learning outcomes.
5. The backend normalizes the response.
6. The frontend shows the recommended path first.
7. A diagram is rendered from the same structured solution, so the visualization always matches the answer.

## Why The Visualization Happens After The Answer

The visual representation should be generated from the selected solution, not separately from the original problem. This keeps the diagram aligned with the proposed hardware, data flow, and user environment.

For the MVP, the visualization is representational rather than photorealistic:

- Devices appear as labeled nodes.
- Data movement appears as arrows.
- The physical environment is implied through zones.
- The user can understand "what connects to what" before buying parts.

## Example Energy-Usage Scenario

Input:

> I want to reduce wasted electricity in a small retail store. Lights are sometimes left on overnight, and I want alerts when energy usage stays high after closing.

Output:

- Option 1: Smart plugs plus energy monitoring clamps.
- Option 2: Smart distribution board monitor plus occupancy sensors.
- Option 3: Professional building energy gateway.
- Recommended path: Option 2, because it balances cost, insight, and automation.
- Visualization: Store floor, lighting circuit, energy monitor, occupancy sensor, gateway, cloud dashboard, phone alerts.
