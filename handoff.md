# Codex Handoff

## Project Goal And Current Request
- Goal: Build IoT Solution Studio, a SaaS/learning platform where users describe any practical IoT use case and get domain-specific solution options, components, learning path, simulation, dashboard preview, proposal preview, saved projects, and configuration workspace.
- Current request: Continue refining after the IAQ domain bug fix by visually testing the generated IAQ UI and removing any remaining energy/current-clamp/kWh/circuit-monitoring leakage from the visible experience.
- Product stance: This is not an energy-only builder. Energy is one supported domain; the app must handle air quality, water, agriculture, cold chain, access/security, industrial assets, and generic telemetry.

## Repo / Workspace
- Workspace path: `C:\Users\Verma\OneDrive\Documentos\New project`
- Branch: `main`
- Remote: `origin https://github.com/HenningVer90/iot-solution-studio.git`
- Local app URL: `http://localhost:3000/`
- Scripts: `npm.cmd run dev`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`

## Important Files
- `src/components/SolutionWorkspace.tsx`: Main landing/app shell, intake form, auth, pricing/free usage, smart input detection, guide library, generation flow, saved project UI, and result rendering.
- `src/app/api/solutions/route.ts`: Validates requests, calls OpenAI, rejects mismatched AI domains, aligns recommendation to skill/budget, and falls back to deterministic local generation.
- `src/lib/fallbackEngine.ts`: Deterministic local blueprint generator. Now domain-first with profiles for energy, water, agriculture, cold chain, security/access, air quality, industrial assets, and generic telemetry.
- `src/lib/iotUseCases.ts`: Use-case classifier and downstream dashboard/simulation profiles. Now has stronger keyword scoring and request-vs-output mismatch detection.
- `src/lib/catalog.ts`: Component catalog. Now includes domain-specific hardware/service components, especially IAQ sensors, CO2 displays, ventilation rules, IAQ dashboards, gateways, and HVAC advisory interface.
- `src/lib/prompts.ts`: OpenAI instructions. Now explicitly says not to assume energy and to keep all outputs domain-specific.
- `src/components/LearningPathPanel.tsx`, `SimulationPanel.tsx`, `TelemetryDashboard.tsx`, `CostSavingsDashboard.tsx`, `ProposalExportPanel.tsx`, `VisualizationPanel.tsx`, `ThreeDScenePanel.tsx`: Downstream panels that consume generated solution/profile data.
- `src/components/DeviceConfigurator.tsx`: Drag/drop configuration workspace with Node-RED export/embed direction and FlowFuse handoff positioning.
- `src/lib/authStore.ts`, `src/lib/projectStore.ts`, `src/lib/supabaseStore.ts`, `supabase/schema.sql`: Auth/project persistence, local fallback, and Supabase-backed production storage.
- `docs/cloud-deployment.md`, `docs/iot-builder-embed.md`, `docs/hardware-sourcing.md`, `docs/milesight-setup.md`: Deployment and product notes.

## Decisions Already Made
- Vercel + Supabase is the current cloud path; local JSON fallback remains for development.
- Founder account `vermaas.henning@gmail.com` has unlimited/free buildout access and admin user-management surfaces.
- New users get 3 free blueprints and 4 free learning previews.
- Pricing remains Rand-first for South Africa with international/USD support.
- Node-RED is the working automation builder; FlowFuse is positioned as the later management/handoff layer.
- Direct Node-RED deployment must use a merge/managed-tab strategy, never blind overwrite of existing flows.
- The app should avoid client-visible internal monetization strategy copy.
- IAQ/ventilation should use CO2, humidity, temperature, VOC/PM2.5, room placement, ventilation prompts, comfort dashboards, and advisory HVAC handoff, not current clamps/kWh unless the user asks for energy.

## Changes Implemented In Latest Turn
- Visually tested the exact office air-quality/ventilation prompt through the local UI with Playwright.
- Found one remaining visible energy leak outside the generated IAQ blueprint: the always-visible configuration palette showed the Milesight current-transformer card with "circuit monitoring" copy after an IAQ result.
- Updated `src/components/DeviceConfigurator.tsx` so the device palette stays broad before generation, then filters to the generated blueprint's relevant devices after a solution exists.
- Confirmed the IAQ page no longer shows `current clamp`, `kWh`, `circuit monitoring`, `energy waste`, or `load being monitored` after generation.

## Previous Domain-Fix Changes
- Rebuilt `src/lib/fallbackEngine.ts` into a domain-first generator with separate blueprint templates, visualizations, courses, risks, questions, and components for multiple IoT use cases.
- Added IAQ-specific fallback output: `Portable IAQ Visibility Pilot`, `IAQ And Ventilation Guidance Pilot`, `HVAC Advisory Integration Stack`, `Build An Indoor Air Quality IoT Monitor`, and `Recommended IAQ And Ventilation Monitoring Setup`.
- Expanded `src/lib/catalog.ts` with domain-specific component catalogs, including IAQ sensor, CO2/comfort display, IAQ gateway, ventilation recommendation rules, IAQ comfort dashboard, ventilation prompt channel, and HVAC advisory interface.
- Strengthened `src/lib/iotUseCases.ts` classification so office + air quality + ventilation + humidity resolves to `air_quality`, and added `solutionMismatchesRequestedUseCase` to catch energy-biased AI outputs for non-energy requests.
- Updated `src/app/api/solutions/route.ts` so AI output is discarded if it mismatches the requested domain, and recommendations now align to both skill level and budget.
- Updated `src/lib/prompts.ts` so OpenAI is instructed to detect the domain first and never emit energy/current-clamp/kWh content for IAQ unless explicitly requested.
- Updated landing/default content in `SolutionWorkspace.tsx` and metadata/package description so the product no longer introduces itself as energy-first.

## Current Git Status / Uncommitted Changes
- Before final commit for this turn, modified files are expected: `handoff.md` and `src/components/DeviceConfigurator.tsx`.
- No unrelated user changes were observed.
- After final commit/push for this turn, `git status --short --branch` should be clean on `main...origin/main`.

## Commands Run And Results
- `git fetch origin main`: fetched successfully; local `main` matched `origin/main`.
- `git show origin/main:handoff.md`: confirmed the GitHub-tracked handoff matched local.
- Playwright UI audit against `http://localhost:3000/` with the exact air-quality prompt initially failed because the configurator palette exposed "circuit monitoring" copy from the energy current-transformer card.
- After patching the configurator palette, the same Playwright UI audit passed with no forbidden IAQ terms visible.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with Next.js 16.2.6/Turbopack.
- API smoke test against `http://localhost:3000/api/solutions` with the exact air-quality prompt returned:
  - recommended: `Portable IAQ Visibility Pilot`
  - budget: `low`
  - course: `Build An Indoor Air Quality IoT Monitor`
  - visualization: `Recommended IAQ And Ventilation Monitoring Setup`
  - components: `Indoor air quality sensor`, `CO2 and comfort display`, `Ventilation prompt channel`
- Web research used official IAQ sources: EPA notes CO2 can inform ventilation but must be interpreted carefully; EPA low-cost monitor guidance covers PM/CO2/temperature/humidity limitations; Milesight IAQ products monitor CO2, humidity, temperature, PM, TVOC, occupancy, and related signals.

## Tests / Known Issues
- Passing: typecheck, lint, production build, API smoke for IAQ fallback, and Playwright UI audit for the exact IAQ prompt.
- Visually generated IAQ blueprint now keeps the recommended card, learning path, component architecture, technical map, simulation, value dashboard, telemetry dashboard, proposal preview, buying list/components, and configuration palette free of the forbidden energy terms checked in this turn.
- Existing docs still contain older energy-first marketing/product notes in some files; runtime UI and generator are fixed first. Consider cleaning docs next.
- Payment integration is still UI-gated only; no real checkout.
- Node-RED direct deployment is not implemented; current flow export is copy/import style.
- Hosted Node-RED for SaaS still needs an environment/provider decision and iframe validation.

## Open Questions / Risks
- Should low-budget IAQ recommend the simplest visible display path, or should the app still recommend the richer IAQ dashboard path and clearly label it as a higher-budget upgrade?
- How broad should the deterministic domain templates become before relying more heavily on OpenAI generation?
- Should old energy-first docs be rewritten now to avoid future agent drift?
- When implementing live Node-RED deploy, protect existing flows with backup, preview, and managed-tab merge semantics.

## Exact Next Steps For The Next Assistant
- First update this `handoff.md` after the next user prompt.
- Run `git status --short --branch` and confirm the current turn was committed/pushed.
- Consider cleaning older energy-first docs and marketing copy so future work does not drift back to energy-only assumptions.
- Consider adding a committed regression test for domain-specific visible output once the project has a test runner policy.
- Before finalizing future changes, run `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, update this handoff, commit, and push.
