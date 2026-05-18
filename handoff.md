# Codex Handoff

## Project Goal And Current Request
- Goal: Build IoT Solution Studio, a SaaS/learning platform where users describe any practical IoT use case and get domain-specific solution options, components, learning path, simulation, dashboard preview, proposal preview, saved projects, and configuration workspace.
- Current request: User does not yet have a `Beginner Builder` plan in Paystack and needs to understand the order before webhook/integration work.
- Product stance: This is not an energy-only builder. Energy is one supported domain; the app must handle air quality, water, agriculture, cold chain, access/security, industrial assets, and generic telemetry.

## Repo / Workspace
- Workspace path: `C:\Users\Verma\OneDrive\Documentos\New project`
- Branch: `main`
- Remote: `origin https://github.com/HenningVer90/iot-solution-studio.git`
- Local app URL: `http://localhost:3000/`
- Scripts: `npm.cmd run dev`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`

## Important Files
- `src/components/SolutionWorkspace.tsx`: Main landing/app shell, intake form, auth, pricing/free usage, paid-plan gating, smart input detection, guide library, generation flow, saved project UI, and result rendering.
- `src/components/BuilderToolsPanel.tsx`: Paid Builder workspace added in this turn; provides checkpoints, progress, notes, history action, guided build action, dashboard setup action, and proposal export action.
- `src/components/ProposalExportPanel.tsx`: Proposal preview/export area; now shows unlocked export copy/button for Builder users and locked upgrade copy for Free users.
- `src/app/globals.css`: Global visual system and responsive styles; now includes Builder workspace styles and print CSS for proposal PDF export.
- `src/app/api/solutions/route.ts`: Validates requests, calls OpenAI, rejects mismatched AI domains, aligns recommendation to skill/budget, and falls back to deterministic local generation.
- `src/lib/fallbackEngine.ts`: Deterministic local blueprint generator with domain-first templates for energy, water, agriculture, cold chain, security/access, air quality, industrial assets, and generic telemetry.
- `src/lib/iotUseCases.ts`: Use-case classifier and downstream dashboard/simulation profiles with mismatch detection.
- `src/lib/catalog.ts`: Component catalog with domain-specific hardware/service components.
- `src/components/LearningPathPanel.tsx`, `SimulationPanel.tsx`, `TelemetryDashboard.tsx`, `CostSavingsDashboard.tsx`, `VisualizationPanel.tsx`, `ThreeDScenePanel.tsx`: Downstream panels that consume generated solution/profile data.
- `src/components/DeviceConfigurator.tsx`: Drag/drop configuration workspace with Node-RED export/embed direction and FlowFuse handoff positioning.
- `src/lib/authStore.ts`, `src/lib/projectStore.ts`, `src/lib/supabaseStore.ts`, `supabase/schema.sql`: Auth/project persistence, local fallback, and Supabase-backed production storage.
- `docs/cloud-deployment.md`, `docs/iot-builder-embed.md`, `docs/hardware-sourcing.md`, `docs/milesight-setup.md`: Deployment and product notes.

## Decisions Already Made
- Vercel + Supabase is the current cloud path; local JSON fallback remains for development.
- Founder account `vermaas.henning@gmail.com` has unlimited/free buildout access and admin user-management surfaces.
- Founder account should not be forced through Paystack. Founder can test paid tools directly; use a non-founder/free account or incognito/new account to test the client payment path.
- Auth plans are currently `free`, `builder`, and `consultant`; admin trial assignment uses these same plan values.
- New free users get 3 free blueprints and 4 free learning previews.
- Builder/Consultant/founder users should not be blocked by free blueprint counters.
- Pricing remains Rand-first for South Africa with international/USD support.
- Recommended payment path: use Paystack first because it is free to set up, South Africa friendly, supports recurring/subscription billing, and can start with a hosted Payment Page/link before deeper webhook integration. Transaction fees still apply.
- Paystack Builder checkout URL is currently hardcoded as the fallback public hosted link and can be overridden with `NEXT_PUBLIC_PAYSTACK_BUILDER_URL`.
- Paystack test mode cannot be bypassed in app code. The Paystack business must be activated/approved and the page/plan must be available in Live Mode before real card payments work.
- Paystack webhook work should wait until a real `Beginner Builder` recurring plan/page exists. Needed from Paystack: live/test checkout URL, plan code if available, and secret key configured privately in Vercel, not pasted into chat.
- Node-RED is the working automation builder; FlowFuse is positioned as the later management/handoff layer.
- Direct Node-RED deployment must use a merge/managed-tab strategy, never blind overwrite of existing flows.
- The app should avoid client-visible internal monetization strategy copy.
- IAQ/ventilation should use CO2, humidity, temperature, VOC/PM2.5, room placement, ventilation prompts, comfort dashboards, and advisory HVAC handoff, not current clamps/kWh unless the user asks for energy.

## Changes Implemented In Previous Turn
- Added `BuilderToolsPanel` as the paid Builder workspace below the generated recommendation.
- Builder users now get a guided build area with completion percentage, checklist milestones, beginner-safe guardrails, build notes, project-history action, learning-path action, dashboard setup action, and proposal export action.
- Free users see the same Builder area as a locked preview and clicking paid controls opens the Builder upgrade prompt.
- Builder/Consultant/founder access now bypasses free blueprint limits, free learning-preview limits, and the one-project free save cap.
- Builder saved history now uses the existing project save flow with Builder-specific copy.
- Proposal export now unlocks for Builder/Consultant/founder accounts and calls the browser print dialog so users can save the proposal as PDF.
- Added print CSS so printing focuses on the proposal preview instead of the whole landing page.
- Pricing/value-ladder actions now route unlocked Builder users to Builder tools and unlocked Consultant users to proposal/handoff tooling.
- Consultant pricing button now reads as usable tooling for Consultant/founder access instead of still looking like an upgrade.

## Latest Prompt Notes
- User clarified they do not yet have a `Beginner Builder` plan in Paystack for the webhook/integration.
- Guidance: create the Paystack recurring plan/page first, then keep using manual/admin activation while validating payments.
- Suggested Paystack setup: name `Beginner Builder`, amount `R149`, interval `Monthly`, currency `ZAR`, description matching the pricing card, and publish/copy the checkout URL.
- If using the API later, amount may be represented in cents/subunits, so R149 would be `14900`; in the dashboard, enter `R149`.
- Webhook next step should only happen after the plan exists: verify Paystack signature, match the plan/transaction/customer email, then set `authUser.plan = "builder"`.

## Current Git Status / Uncommitted Changes
- Before final commit for the latest prompt, expected changes are:
  - `handoff.md`
- No code changes were needed for this Paystack plan-before-webhook guidance.
- Untracked unrelated docs observed and left untouched: `docs/second-wave-marketing-leads-2026-05-18.csv` and `docs/second-wave-outreach-email-2026-05-18.md`.
- After final commit/push for this turn, `git status --short --branch` should be clean on `main...origin/main`.

## Commands Run And Results
- `npm.cmd run typecheck`: passed after the Paystack integration.
- `npm.cmd run lint`: passed after the Paystack integration.
- `npm.cmd run build`: passed after the Paystack integration with Next.js 16.2.6/Turbopack.
- `npm.cmd run dev`: started successfully on `http://localhost:3000`, then was stopped after smoke testing.
- `Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing`: returned HTTP `200` after starting the dev server.
- API smoke test against `http://localhost:3000/api/solutions` with an office air-quality/ventilation prompt returned:
  - source: `fallback`
  - recommended: `portable-iaq-display`
  - course: `Build An Indoor Air Quality IoT Monitor`
  - visualization: `Recommended IAQ And Ventilation Monitoring Setup`
- `rg` checks confirmed the new paid Builder UI strings exist: `Builder tools are unlocked`, `This is what paid Builder users get next`, `Export PDF now`, `Builder export active`, `Save to project history`, `Use builder tools`, and `Use consultant tools`.
- Browser automation was requested via tool discovery, but a Browser/Chrome automation tool was not exposed in this session. Verification used local HTTP/API/build/source checks instead.
- Latest prompt changed checkout UI code; typecheck, lint, build, homepage smoke, and source checks passed.
- Latest Paystack plan-before-webhook prompt required no code tests; handoff was updated only.

## Tests / Known Issues
- Passing: typecheck, lint, production build, homepage HTTP smoke, previous API smoke for IAQ fallback, and source checks for Builder Paystack checkout UI.
- PDF export is currently browser print/save-as-PDF, not a generated server-side PDF file.
- Payment integration now opens the hosted Paystack payment link for Builder upgrades, but Paystack itself may still show test mode until the Paystack account/page is activated live. A real recurring `Beginner Builder` plan/page still needs to be created before webhook auto-activation can be implemented safely.
- Builder notes/checkpoint progress persist in `localStorage` keyed by generated solution, not yet in Supabase.
- Existing docs still contain older energy-first marketing/product notes in some files; runtime UI and generator are fixed first. Consider cleaning docs next.
- Node-RED direct deployment is not implemented; current flow export is copy/import style.
- Hosted Node-RED for SaaS still needs an environment/provider decision and iframe validation.

## Open Questions / Risks
- Should Builder checklist progress and notes sync to Supabase project history instead of localStorage?
- Should PDF export become a polished server-generated PDF with branding before users start paying?
- Should the checkout layer remain hosted Paystack links for MVP, or should the next sprint implement Paystack API webhooks and automatic plan activation?
- Should low-budget IAQ recommend the simplest visible display path, or should the app still recommend the richer IAQ dashboard path and clearly label it as a higher-budget upgrade?
- When implementing live Node-RED deploy, protect existing flows with backup, preview, and managed-tab merge semantics.

## Exact Next Steps For The Next Assistant
- First update this `handoff.md` after the next user prompt.
- Run `git status --short --branch` and confirm the latest commit/push is present.
- If continuing paid functionality, first create/confirm the Paystack `Beginner Builder` recurring plan/page and set `NEXT_PUBLIC_PAYSTACK_BUILDER_URL` to its checkout URL if it differs from the current hardcoded fallback.
- Then implement Paystack webhook verification so successful R149 subscriptions automatically set `authUser.plan = "builder"`.
- Then persist Builder checklist progress/notes to Supabase saved projects.
- Then improve PDF export from browser print to a branded, generated PDF.
- Before finalizing future changes, run `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, update this handoff, commit, and push.
