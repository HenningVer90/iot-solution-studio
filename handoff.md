# Codex Handoff

## Project Goal And Current Request
- Goal: Build IoT Solution Studio, a SaaS/learning platform where users describe any practical IoT use case and receive domain-specific blueprints, components, learning path, simulation, dashboard preview, proposal export, saved projects, and a configuration workspace.
- Current request: Fix production login/signup failure showing "Login is temporarily unavailable. Please check the production Supabase configuration."
- Product stance: This is not an energy-only builder. Energy is one domain; the app must handle air quality, water, agriculture, cold chain, access/security, industrial assets, and generic telemetry.
- Strategic direction: Treat Node-RED as a beginner/prototype export path, not the center of the SaaS. The next product layer should be a platform-agnostic deployment package/runtime spec that can export to Node-RED/FlowFuse for builders, ThingsBoard-style IoT operations for SMB/consultants, and cloud IoT targets such as AWS IoT or Azure IoT Operations for larger clients.
- Human-centered direction: The product should put people and outcomes at center stage: safer choices, local reality, understandable dashboards, and handoffs that help users explain decisions to clients, installers, managers, and teammates.

## Repo / Workspace
- Workspace path: `C:\Users\Verma\OneDrive\Documentos\New project`
- Branch: `main`
- Remote: `origin https://github.com/HenningVer90/iot-solution-studio.git`
- Local app URL: `http://localhost:3000/`
- Scripts: `npm.cmd run dev`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`

## Important Files
- `src/components/SolutionWorkspace.tsx`: Main app shell, intake, auth, pricing/free usage, paid-plan gating, checkout routing, smart inputs, guide library, generation flow, saved projects, and result rendering.
- `src/app/api/paystack/checkout/route.ts`: New Paystack server checkout initializer for Builder/Consultant transactions.
- `src/components/DeviceConfigurator.tsx`: Drag/drop configuration workspace, Node-RED import package generation, Node-RED/FlowFuse handoff UI.
- `src/components/BuilderToolsPanel.tsx`: Paid Builder workspace with guided checkpoints, notes, dashboard setup, and export actions.
- `src/components/ConsultantToolsPanel.tsx`: Paid Consultant workspace with branding, supplier handoff, multi-client packaging, and ROI/discovery framing.
- `src/components/ProposalExportPanel.tsx`: Client proposal preview/export area.
- `src/app/globals.css`: Global visual system, paid panels, Node-RED import package styling, responsive rules, and print styles.
- `.env.example`: Required cloud/runtime environment variable names.
- `docs/monetization.md`: Pricing/paywall notes and Paystack setup.
- `docs/iot-builder-embed.md`: Node-RED/FlowFuse embed and handoff decision notes.
- `src/app/api/solutions/route.ts`, `src/lib/fallbackEngine.ts`, `src/lib/iotUseCases.ts`, `src/lib/catalog.ts`: Domain-first blueprint generation and fallback engine.
- `src/lib/authStore.ts`, `src/lib/projectStore.ts`, `src/lib/supabaseStore.ts`, `supabase/schema.sql`: Auth/project persistence with Supabase plus local development fallback.

## Decisions Already Made
- Vercel + Supabase is the current cloud path; local JSON fallback remains for development.
- Founder account `vermaas.henning@gmail.com` has unlimited/free buildout access and admin user-management surfaces.
- Founder should not be forced through Paystack. Use a non-founder/free account or incognito/new account to test client payment flow.
- Auth plans are `free`, `builder`, and `consultant`.
- New free users get 3 free blueprints and 4 free learning previews.
- Builder/Consultant/founder users bypass free blueprint counters and paid feature gates.
- Pricing remains Rand-first for South Africa with international/USD display support.
- Current South African entry prices: Beginner Builder is R99/month; Consultant is R149/month. Intermediate/advanced Builder prices remain R299/R449 unless the user asks to flatten or simplify them.
- Paystack is the MVP payment provider. Hosted Builder payment page remains a fallback, but the app now supports server-side Paystack transaction initialization.
- Hosted Consultant Paystack fallback is now `https://paystack.shop/pay/15itc9a4eg`; it can still be overridden with `NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL`.
- Paystack test mode cannot be bypassed in app code. Paystack business/page/plan must be live before real payments work.
- Vercel environment variable changes apply only to new deployments; after adding/changing variables, redeploy Production.
- Paystack test keys start with `sk_test_` / `pk_test_`; real payments require Paystack business activation and Live Mode keys/page.
- If hosted Paystack shop pages are used as fallbacks, those Paystack pages must be updated in Paystack to match the app prices. Server-side Paystack checkout uses the amounts in `src/app/api/paystack/checkout/route.ts`.
- Node-RED is the working automation builder; FlowFuse is the later managed operations/handoff layer.
- Node-RED should remain the "prototype bench" and learning/export path. The paid product should sell implementation-ready IoT deployment packages: device registry, telemetry schema, MQTT topics, rules/alerts, dashboards, safety gates, commissioning checklist, supplier handoff, ROI assumptions, and platform export targets.
- FlowFuse should be positioned as managed Node-RED operations for teams that want to keep Node-RED, not as the only professional destination.
- ThingsBoard is a strong next candidate for consultant/SMB IoT operations because it maps naturally to devices, telemetry, dashboards, tenants/customers, and rule chains.
- AWS IoT / Azure IoT Operations should be treated as advanced enterprise/cloud deployment targets, not the first paid MVP.
- Direct Node-RED deployment must use preview/backup/merge semantics, never blind overwrite of live flows.
- If no hosted Node-RED URL is configured, the app should still open local Node-RED at `http://localhost:1880/` as a practical fallback for development/testing.
- `/api/solutions` must attempt OpenAI first. The fallback engine should only run if OpenAI is unavailable, invalid, too slow, returns no usable JSON, or returns a domain-mismatched answer.
- Supabase server persistence must support both legacy JWT-style service role keys (`eyJ...`) and newer secret keys (`sb_secret_...`). Newer secret keys should be sent as the `apikey` header only; legacy JWT service-role keys may also be sent as `Authorization: Bearer ...`.
- IAQ/ventilation must use CO2, humidity, temperature, VOC/PM2.5, room placement, ventilation prompts, comfort dashboards, and advisory HVAC handoff, not energy telemetry unless the user asks for energy.
- In South Africa, "geyser" usually means an electric water heater. If the user mentions geyser/water heater plus current, cost-to-run, load, tariff, schedule, remote start/stop, relay/contactor, Deep Sea, or DSE controller, classify it as energy/load monitoring and safe control, not water leak/tank/flow.

## Changes Implemented
- Added `src/app/api/paystack/checkout/route.ts`.
- Paystack checkout route accepts `planId`, `skillLevel`, and `pricingMarket`; uses logged-in user email; computes Builder/Consultant amount; supports optional Paystack plan codes; calls `https://api.paystack.co/transaction/initialize`; returns `authorizationUrl`.
- `SolutionWorkspace.tsx` now tries backend Paystack initialization first for Builder and Consultant.
- Builder still falls back to the existing hosted Paystack URL: `https://paystack.shop/pay/mjlgivb7ym` or `NEXT_PUBLIC_PAYSTACK_BUILDER_URL`.
- Consultant now shows `Pay with Paystack` instead of `Unlock consultant tools`. It redirects when either `PAYSTACK_SECRET_KEY` is configured or `NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL` is set.
- If Consultant payment is not configured, the prompt now says exactly what is missing instead of a vague "checkout is being prepared."
- Upgrade prompts can now carry `actionPlanId` so prompt buttons can initiate server checkout, not only static public URLs.
- `DeviceConfigurator.tsx` now reveals a visible Node-RED import package after generating a flow.
- Node-RED import package includes copy, download, and open-Node-RED actions, plus a read-only JSON textarea so clipboard/popup failures no longer make the action feel dead.
- `.env.example` now documents Paystack variables: `PAYSTACK_SECRET_KEY`, currencies, public fallback URLs, app URL, and optional plan codes.
- `docs/monetization.md` now documents Paystack checkout setup and notes webhook auto-activation is still pending.
- `docs/iot-builder-embed.md` now documents the visible Node-RED import package fallback behavior.
- Latest update set `defaultConsultantPaymentUrl` in `src/components/SolutionWorkspace.tsx` to `https://paystack.shop/pay/15itc9a4eg` and documented it in `docs/monetization.md`.
- Latest Node-RED button update: `openNodeRedWorkspace()` now opens `NEXT_PUBLIC_NODE_RED_EDITOR_URL` / `NEXT_PUBLIC_NODE_RED_URL` when configured, otherwise opens local `http://localhost:1880/`; if popups are blocked, it navigates the current tab to Node-RED.
- Latest Node-RED copy/import status copy now explains the local fallback and hosted URL option.
- Latest build brief update: `Copy build brief` now always shows a visible `Build brief ready` panel with editable fallback actions instead of only relying on clipboard/status text.
- The build brief panel includes `Copy brief`, `Download .txt`, and a read-only textarea. If no devices are placed, it shows a starter brief explaining that devices or the starter kit are needed.
- Latest Node-RED import panel update: the orange `Open Node-RED` control is now a real anchor link to `nodeRedWorkspaceUrl` instead of a scripted button, while retaining status copy.
- Latest PDF/report update: `ProposalExportPanel.tsx` was rebuilt into a full client report surface with populated sections for cover, headline metrics, executive recommendation, compared solution options, generated architecture, component table, telemetry/dashboard preview, financial projection, Node-RED starter flow/code, implementation roadmap, learning modules, risks/assumptions, discovery questions, and next action.
- Latest PDF/report update: `SolutionWorkspace.tsx` now adds `body.isPrintingProposal` before opening the print dialog and removes it after printing, so print CSS can isolate only the report.
- Latest PDF/report update: `globals.css` now has a report-only print layout with A4 margins, color preservation, print-safe grids, and hidden non-report app sections to avoid blank pages caused by printing the whole app shell.
- Latest testing update: spawned background tester agent `Beauvoir` to independently run checks and inspect report/runtime risks in read-only mode.
- Latest geyser fix: `src/lib/iotUseCases.ts` now detects geyser/water-heater current/cost/remote-control phrasing as energy and prevents water scoring from winning in that context.
- Latest geyser fix: `src/lib/prompts.ts` now instructs the AI that SA geyser/water-heater current, cost, tariff, remote start/stop, relay/contactor, Deep Sea, or DSE controller prompts are electrical load-monitoring/safe-control projects, and that live switching needs rated hardware plus a qualified electrician.
- Latest geyser fix: `src/lib/fallbackEngine.ts` now includes a dedicated geyser energy fallback blueprint with measure-first cost monitoring, Deep Sea controller interface verification, optional certified contactor path, geyser cost dashboard, Node-RED/report-friendly data flow, learning path, risks, and discovery questions.
- Latest geyser fix: `src/components/SolutionWorkspace.tsx` smart inputs now recognize geyser/current/cost/remote start-stop terms and suggest energy/circuit/tariff/safe-control fields instead of generic or water fields.
- Latest testing update: second tester agent `Raman` completed the geyser use-case journey across free tier, Builder tier, and Consultant tier. API/report generation now produces geyser/current/cost/Deep Sea/contactor content, but shared UI panels still feel generic-energy in places.
- Latest strategy update: Node-RED should be de-emphasized in the top-level product narrative. The next implementation should introduce a `Deployment Package` / `Runtime Spec` layer with multiple export targets instead of a Node-RED-first workflow.
- Latest pricing update: `src/components/SolutionWorkspace.tsx` now displays Beginner Builder at R99/month and Consultant at R149/month for South Africa; `src/app/api/paystack/checkout/route.ts` now initializes Paystack checkout at R99 for beginner Builder and R149 for Consultant; `src/components/ConsultantToolsPanel.tsx` and `docs/monetization.md` copy were updated to match.
- Latest human-centered UX update: `src/components/SolutionWorkspace.tsx` now adds a `Humanity` nav link and a `Put humanity at center stage` landing section with human-outcome cards for safer choices, everyday confidence, local reality, and human handoff. `src/app/globals.css` now styles the new responsive section.
- Latest OpenAI reliability update: `src/lib/openaiClient.ts` now uses a longer configurable timeout, bounded max output tokens, `store: false`, GPT-5 text verbosity, and model-safe reasoning effort. It maps unsupported `minimal` effort to `none` and defaults to `none` for faster interactive generation.
- Latest OpenAI reliability update: `src/lib/schemas.ts` now caps generated arrays and `src/lib/prompts.ts` asks for exactly 2 concise options so the OpenAI path can complete before fallback.
- Latest OpenAI reliability update: `src/app/api/solutions/route.ts` keeps OpenAI first and sets `maxDuration = 90`; fallback still runs second on errors, timeouts, or domain mismatch.
- Latest env update: `.env.example` now documents `OPENAI_REQUEST_TIMEOUT_MS`, `OPENAI_MAX_OUTPUT_TOKENS`, `OPENAI_REASONING_EFFORT`, and `OPENAI_TEXT_VERBOSITY`.
- Latest auth fix: `src/lib/supabaseStore.ts` now builds Supabase REST headers based on key type. It always sends `apikey`; it only sends `Authorization: Bearer ...` for legacy JWT-style keys that start with `eyJ`. This avoids production failures when `SUPABASE_SERVICE_ROLE_KEY` is a modern `sb_secret_...` key.
- Latest auth docs update: `docs/cloud-deployment.md` now explains that `SUPABASE_SERVICE_ROLE_KEY` may be either a legacy service-role JWT or modern `sb_secret_...` server secret, and that it must remain server-only.

## Current Git Status / Notable Uncommitted Changes
- Current local changes observed before this handoff update:
  - `.gitignore` modified to ignore `.tools/`; left unstaged because it predates this turn.
  - `KidTracer/` untracked; left unstaged because it appears unrelated to IoT Solution Studio.
  - `handoff.md` updated for the current auth/Supabase fix.
- Untracked unrelated docs observed and left untouched:
  - `docs/second-wave-marketing-leads-2026-05-18.csv`
  - `docs/second-wave-outreach-email-2026-05-18.md`

## Commands Run And Results
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with Next.js 16.2.6/Turbopack.
- `npm.cmd run dev`: started successfully on `http://localhost:3000`.
- Browser flow check at `http://localhost:3000/#pricing`: Consultant card button text is now `Pay with Paystack`; with no `PAYSTACK_SECRET_KEY` in local env, it shows the correct setup prompt instead of the old vague prompt.
- Browser flow check at `http://localhost:3000/#configurations`: Load starter kit -> Import into Node-RED creates a visible import package with JSON length about 8.6 KB and no console errors.
- `Invoke-WebRequest` POST to `/api/paystack/checkout` without `PAYSTACK_SECRET_KEY`: returned expected HTTP `503` JSON explaining Paystack checkout is not enabled yet.
- Browser screenshot capture through the Browser plugin timed out on this machine, but DOM/state checks and console checks succeeded.
- Latest Consultant fallback URL update: `npm.cmd run typecheck` passed; source check confirmed the URL appears in `SolutionWorkspace`, `docs/monetization.md`, and this handoff.
- Latest Node-RED button update: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed.
- Browser plugin partially loaded the configuration page on existing `localhost:3000`; direct interaction testing became unreliable after a failed `localhost:3001` navigation and CDP timeouts. Source checks confirmed the fallback URL/open behavior is present.
- Latest build brief update: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed.
- Production server validation on `http://localhost:3010/#configurations` loaded the page and found the `Copy build brief` button, but Browser plugin coordinate/locator interaction remained unreliable for off-screen controls. Source and build verification confirmed the panel/render path.
- Latest Node-RED import panel link update: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed. Source check confirmed the orange import-panel control renders as `<a href={nodeRedWorkspaceUrl} target="_blank">`.
- Latest support answer should explain that the orange prompt likely means the user is viewing an older Vercel deployment or stale local dev server; after commit `9537414`, the Consultant default fallback URL should prevent that prompt unless server checkout fails with no fallback URL available.
- Latest PDF/report update: `npm.cmd run typecheck` passed.
- Latest PDF/report update: `npm.cmd run lint` initially failed because React Compiler rejected manual `useMemo` dependencies in `ProposalExportPanel.tsx`; `useMemo` was removed and lint then passed.
- Latest PDF/report update: `npm.cmd run build` passed with Next.js 16.2.6/Turbopack.
- Browser plugin attempted to load `http://localhost:3000/#studio`; page loaded and reported `hasReport: false` before generation. Browser interaction/screenshot commands then timed out on the local tab, so visual PDF validation was not completed in this turn.
- Latest testing update: `npm.cmd run typecheck` passed.
- Latest testing update: `npm.cmd run lint` passed.
- Latest testing update: `npm.cmd run build` passed with Next.js 16.2.6/Turbopack.
- Latest testing update: Browser plugin smoke test loaded `http://localhost:3000/`; page title matched, hero/studio content rendered, no framework overlay was detected, DOM snapshot length was about 24K characters, and console error/warn logs were empty.
- Latest testing update: Browser click interaction on `form.problemPanel button[type='submit']` timed out again through CDP, so full browser interaction proof remains blocked by Browser plugin reliability.
- Latest testing update: direct POST to `http://localhost:3000/api/solutions` for the air-quality/ventilation office problem returned fallback blueprint `Portable IAQ Visibility Pilot`, course `Build An Indoor Air Quality IoT Monitor`, IAQ/CO2/humidity components, `HasEnergyTerms=false`, and `HasAirQualityTerms=true`.
- Latest geyser fix: before patching, direct POST for the geyser/Deep Sea/current/cost/remote start-stop prompt returned generic fallback `Simple Sensor Pilot`, `Build A Practical IoT Telemetry Pilot`, and `Recommended IoT Telemetry Setup`.
- Latest geyser fix: after patching, direct POST for the exact prompt returned fallback `Measure-First Geyser Cost Monitor`, summary about measuring amps/kWh/Rand cost before remote control, components `Geyser circuit current and energy meter`, `Wi-Fi IoT gateway or microcontroller`, `Geyser cost and runtime dashboard`, `Phone alert and approval channel`, course `Build A Geyser Energy And Control Monitor`, visualization `Recommended Geyser Energy Monitoring Setup`, `HasWaterLeakTerms=false`, and `HasGeyserEnergyTerms=true`.
- Latest geyser fix: `npm.cmd run typecheck` passed.
- Latest geyser fix: `npm.cmd run lint` passed.
- Latest geyser fix: `npm.cmd run build` passed with Next.js 16.2.6/Turbopack.
- Latest strategy research: reviewed official platform directions for ThingsBoard rule engine/IoT operations, AWS IoT Core, Azure IoT Operations, and FlowFuse/Node-RED positioning to inform the recommendation that Node-RED becomes one export target rather than the product center.
- Latest pricing update checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed after changing South African Beginner Builder to R99/month and Consultant to R149/month.
- Latest human-centered section smoke check: production server on `http://localhost:3020/` returned `200`; rendered HTML contained `Put humanity at center stage.`, `href="#humanity"`, and `Build around a human outcome`.
- Latest OpenAI verification: `.env.local` has `OPENAI_API_KEY` and `OPENAI_MODEL` configured; values were not printed.
- Latest OpenAI verification: initial `/api/solutions` smoke test returned fallback because the old 12-second OpenAI timeout aborted the request.
- Latest OpenAI verification: direct tiny Responses API call using the configured model/key succeeded and returned `{"kind":"smoke","ok":true}`, proving credentials/model access work.
- Latest OpenAI verification: after tightening the OpenAI contract, production `/api/solutions` smoke test on `http://localhost:3027/api/solutions` returned `source: "ai"` for the office IAQ prompt, with `OptionCount: 2`, air-quality terms present, and no energy-only mismatch.
- Latest verification checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed after the human-centered UX and OpenAI reliability changes.
- Latest auth investigation: local `.env.local` does not have `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, or `AUTH_SECRET`, so the production Supabase connection could not be live-tested locally.
- Latest auth investigation: the failing message comes from the auth API catch block when the user store throws during login/signup. The likely production root cause is a Supabase REST request failure caused by sending a modern `sb_secret_...` key in the `Authorization: Bearer ...` header.
- Latest auth fix checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed after the Supabase header compatibility fix.

## Tests / Known Issues
- Passing: typecheck, lint, production build, Paystack missing-config API behavior, Consultant CTA label/prompt behavior, Node-RED import package DOM/state behavior.
- Consultant can now fall back to `https://paystack.shop/pay/15itc9a4eg` when server-side Paystack initialization is not configured. `PAYSTACK_SECRET_KEY` is still preferred for account-linked checkout.
- The user shared a Test Secret Key in a screenshot. Do not repeat the key. For live keys, remind the user never to paste screenshots/keys into chat; store them only in Vercel env vars.
- Automatic plan activation after Paystack payment is not implemented yet. A verified Paystack webhook is still needed to set `authUser.plan = "builder"` or `authUser.plan = "consultant"`.
- Paystack recurring subscription behavior needs real plan codes if using monthly recurring billing: `PAYSTACK_BEGINNER_BUILDER_PLAN_CODE`, `PAYSTACK_BUILDER_PLAN_CODE`, `PAYSTACK_PRO_BUILDER_PLAN_CODE`, `PAYSTACK_CONSULTANT_PLAN_CODE`.
- PDF export is still browser print/save-as-PDF, not a generated server-side branded PDF. It now prints a dedicated client report surface rather than the whole app shell.
- The report content is generated from the current blueprint data. It includes Node-RED starter logic and financial projection assumptions, but the exact Node-RED JSON from the separate drag/drop configuration canvas is not yet embedded into the PDF.
- Background tester agent `Beauvoir` completed earlier read-only checks: typecheck/lint/build passed, report surface exists, but browser screenshot/PDF visual validation was unreliable because Browser plugin screenshot commands timed out.
- Background tester agent `Raman` completed free/Builder/Consultant use-case testing. Free tier generation/counter worked for the geyser prompt; Builder guide/report actions worked; Consultant supplier handoff worked; payment activation was not tested.
- Known issue from `Raman` P1: Geyser classification is fixed at API/report level, but shared UI panels still show generic energy concepts such as occupancy/after-hours waste in learning/dashboard/finance areas. Relevant areas: `LearningPathPanel.tsx`, `CostSavingsDashboard.tsx`, `TelemetryDashboard.tsx`, `ProposalExportPanel.tsx`, and `iotUseCases.ts`.
- Known issue from `Raman` P2: React hydration mismatch on load, likely because `DeviceConfigurator` reads `localStorage` during initial client render while SSR renders empty placements.
- OpenAI now works locally for the tested IAQ use case, but the full AI response is deliberately capped at 2 concise options to keep the first-line AI path responsive. If the product needs 3-4 richer AI options later, use streaming/background generation or a faster configured model instead of making the request unbounded again.
- Production auth still needs a Vercel redeploy after the Supabase header fix. If auth still fails after redeploy, next checks are Vercel env vars (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`), rerunning `supabase/schema.sql`, and confirming `app_users` / `saved_projects` exist in Supabase.
- Builder and Consultant workspace state mostly persists in `localStorage`, not yet Supabase.
- Node-RED direct deployment is not implemented; current flow export is copy/download/import style.
- Hosted Node-RED for SaaS still needs an environment/provider decision and iframe validation. Local fallback opens `http://localhost:1880/`, which only works if Node-RED is running on the user's machine.
- Build brief copy still depends on browser clipboard permission for direct copying, but the visible textarea/download fallback prevents the action from appearing dead.
- If the orange Node-RED link opens `http://localhost:1880/` and the browser says it cannot connect, the problem is that Node-RED is not running locally or a hosted URL has not been configured.

## Open Questions / Risks
- Should the next payment sprint prioritize Paystack webhooks and automatic plan activation before adding more paid UX?
- Should users be required to create/sign in to an account before Paystack checkout so payment can reliably attach to a workspace?
- Should Builder checklist progress, Consultant branding, and supplier handoff notes sync to Supabase saved projects?
- Should PDF export eventually move from browser print to a server-generated PDF with exact pagination, page numbers, branding, and downloadable file storage?
- Should the paid Consultant tier embed the exact current configuration canvas Node-RED JSON in the report when available, instead of report-level starter code only?
- Should hosted Node-RED be per-user, per-project, or one shared managed workspace with strict auth/isolation?
- Should geyser/water-heater projects get their own first-class `IoTUseCase` type rather than using the energy profile with a dedicated fallback blueprint?
- Should the next-level platform export target after Node-RED be ThingsBoard first, or should the app first build a neutral deployment spec and keep platform exports as separate adapters?
- Should Consultant tier include platform-specific deployment packs as the main unlock: Node-RED/FlowFuse pack, ThingsBoard pack, AWS IoT pack, Azure IoT Operations pack?

## Exact Next Steps For The Next Assistant
- Update `handoff.md` after the next user prompt.
- Run `git status --short --branch` and confirm current branch/state.
- Do not stage unrelated `.gitignore`, `KidTracer/`, or second-wave docs unless the user explicitly asks.
- If the user asks whether OpenAI is working, the latest confirmed result is `source: "ai"` from `/api/solutions` on the office IAQ test after the reliability patch.
- If the user asks about the auth fix, verify the latest deployment includes the Supabase header compatibility commit, then test signup/login on the deployed URL.
- First fix the tester-reported product quality issues: make geyser panels truly geyser-specific and fix the `DeviceConfigurator` hydration mismatch.
- Then implement a `Deployment Package` / `Runtime Spec` model that captures device registry, telemetry schema, topics, rule intents, dashboard cards, safety constraints, commissioning checklist, cost assumptions, supplier list, and export target metadata.
- Add a new paid-facing `Deployment Package` section that presents export choices as cards: `Prototype in Node-RED`, `Manage with FlowFuse`, `Deploy to ThingsBoard`, `Scale on AWS IoT`, and `Industrial edge / Azure IoT Operations`.
- Make Node-RED copy/import one adapter fed by the shared runtime spec, not the canonical source of truth.
- If the user wants Consultant Paystack working immediately, redeploy after this fallback URL commit. Add `PAYSTACK_SECRET_KEY` later for account-linked checkout and webhook activation.
- If the user wants the Node-RED button to open a true SaaS-hosted editor for every client, configure `NEXT_PUBLIC_NODE_RED_EDITOR_URL` to a hosted Node-RED workspace URL and redeploy. Otherwise the button opens local Node-RED at `http://localhost:1880/`.
- If orange prompt persists after redeploy, add `NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL=https://paystack.shop/pay/15itc9a4eg` in Vercel Project Settings -> Environment Variables for Production and Preview, then redeploy.
- If recurring subscriptions are required, create/confirm Paystack plan codes for Builder tiers and Consultant, then add the corresponding env vars.
- Implement Paystack webhook verification next: verify signature, verify transaction/plan/customer email, then update the user's `plan` in Supabase/local store.
- Add a post-payment success screen/state for `?payment=paystack&plan=...`.
- Persist Builder and Consultant workspace state to Supabase saved projects.
- Manually test the new report export in the browser print dialog and confirm page count, color, section population, and no blank pages.
- If exact pagination is still not good enough, implement server-side/report-generation PDF export with a library or rendering service.
- Before finalizing future code changes, run `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, update this handoff, commit, and push.
