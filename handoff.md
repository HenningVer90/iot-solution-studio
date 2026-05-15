# Codex Handoff

## Project Goal And Current Request
- Goal: Build an IoT Solution Studio SaaS/learning platform where users describe an operational problem, receive AI/demo IoT solution options, see component guidance, learning paths, simulations, savings dashboards, proposal previews, and save projects behind auth/paywall moments.
- Product direction: The SaaS must feel premium and client-facing. Avoid exposing internal monetization strategy copy to customers. IoT scope must cover more than energy/power: water, access, climate, agriculture, safety, assets, etc.
- Current user request: Fix founder/client-facing wording. Founder account should not see language implying payment is needed, and client-facing automation workspace UI must not show Vercel/env-var setup instructions.

## Repo / Workspace
- Workspace path: `C:\Users\Verma\OneDrive\Documentos\New project`
- Branch: `main`
- Remote: `origin https://github.com/HenningVer90/iot-solution-studio.git`
- App URL during development: `http://127.0.0.1:3000/` or `http://localhost:3000/`
- Package manager/scripts: npm via `npm.cmd`; scripts are `dev`, `build`, `lint`, `typecheck`.

## Important Files
- `src/components/SolutionWorkspace.tsx`: Main client app shell, landing page, auth UI, pricing/free usage gates, smart problem detection, guide buttons, blueprint generation flow, saved project actions, and result rendering.
- `src/app/configurations/page.tsx`: Dedicated configuration workspace route that renders only `DeviceConfigurator`.
- `src/components/ThreeDScenePanel.tsx`: First visual output after a blueprint. Currently renders a clear IoT component architecture map with layers for sensors, edge control, connectivity, cloud/storage, analytics/rules, and user interface.
- `src/components/TelemetryDashboard.tsx`: Premium simulated command-center dashboard preview generated from the detected use case.
- `src/components/DeviceConfigurator.tsx`: Manual IoT configuration builder with device palette, drag/drop canvas, starter kit, selected-device inspector, stack-readiness score, rough prototype estimate, and copyable build brief.
- `src/components/LearningPathPanel.tsx`: Guided learning path modules, completion/progress UI, lesson popout behavior.
- `src/components/CostSavingsDashboard.tsx`: Interactive cost/savings playground.
- `src/components/SimulationPanel.tsx`: Playable simulation for solution assumptions/outcomes.
- `src/components/ProposalExportPanel.tsx`: Proposal preview and paid export prompts.
- `src/app/globals.css`: Most visual styling, including landing page, auth, pricing, learning path, premium dashboard, component map, and responsive rules.
- `src/app/api/solutions/route.ts`: Validates solution requests, calls OpenAI when configured, falls back to deterministic local solution generation when needed.
- `src/lib/openaiClient.ts`: Reads `OPENAI_API_KEY` and `OPENAI_MODEL`; returns null when missing so fallback can run.
- `src/lib/fallbackEngine.ts`: Demo/local solution generator.
- `src/lib/iotUseCases.ts`: Use-case profiles used by dashboard, simulation, learning path, savings, and proposal surfaces.
- `src/lib/authStore.ts`: Auth store, password hashing, session cookie creation/validation. Uses Supabase when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` exist; otherwise falls back to local `.data/users.json`.
- `src/app/api/auth/*`: Signup/login/logout/current-user endpoints.
- `src/lib/projectStore.ts`: Saved project store, now owner-aware. Uses Supabase when configured; otherwise falls back to local `.data/saved-projects.json`.
- `src/lib/supabaseStore.ts`: Server-side Supabase REST adapter for `app_users` and `saved_projects`.
- `supabase/schema.sql`: SQL schema to run in Supabase before Vercel deploy.
- `docs/cloud-deployment.md`: Cloud setup steps, env vars, and deployment verification checklist.
- `docs/hardware-sourcing.md`: Recommendation notes for future live hardware sourcing APIs and double-click widget UX.
- `docs/milesight-setup.md`: Step-by-step Milesight product and Development Platform API setup notes.
- `src/app/api/projects/*`: Saved project CRUD endpoints protected by current user.
- `src/lib/projectSchema.ts` and `src/types/project.ts`: Saved project validation/types, including user ownership.
- `docs/*.md`: Product, architecture, monetization, marketing, API, learning, backlog, and visual design notes.

## Decisions Already Made
- Keep pricing in Rand for South African users by default, with USD toggle for international users; beginner builder pricing should be lower than intermediate/advanced.
- Give new users 3 free blueprint generations and 4 free learning previews. Free usage is tracked per anonymous browser and per authenticated user.
- Do not show internal founder strategy sections to clients. Removed public "Monetization timing", "Agent conductor", and related campaign/paywall-map copy.
- Make login/signup enticing, not a systems-capability checklist. Auth should sell saved workspace value.
- Beginner users should see beginner-appropriate upgrade copy, not intermediate plan prompts.
- IoT visuals must not be power-only. Use generated/detected domain context across dashboard, simulation, learning, proposal, and component-map surfaces.
- Replace abstract/unclear 3D floor blobs with a clearer IoT component architecture map inspired by common IoT component diagrams: things/sensors, edge/control, connectivity, cloud, analytics, and UI.
- Keep first visual code-native and data-driven rather than copying external copyrighted imagery.
- Cloud hosting recommendation direction: Vercel is the best temporary free Next.js host for this app, but the current file-backed auth/project stores must be moved to a cloud database first if the deployed app must behave like local.
- Recommended persistence direction: Use Supabase Postgres/free tier first, keeping the existing app API shape if speed matters; consider Supabase Auth later if replacing custom auth is desired.
- Implemented persistence approach: keep custom auth/session cookies for now, but store users and projects in Supabase Postgres via server-side REST calls when Supabase env vars are set. This minimizes frontend/API changes and preserves local fallback.

## Changes Already Implemented
- Added auth UI and API endpoints for signup/login/logout/current user.
- Added file-backed auth/session handling with hashed passwords and signed session cookies.
- Made saved projects user-owned via protected project APIs and owner-aware store functions.
- Fixed new user free blueprint initialization so fresh accounts should start with free usage instead of zero.
- Added/updated pricing, free usage, upgrade prompts, and plan-region logic.
- Removed client-visible internal monetization strategy sections and replaced pricing copy with customer-facing plan language.
- Improved smart input detection with detected context and suggested fields.
- Added richer IoT guides and guide buttons.
- Added learning path modules/progress and improved completion handling.
- Added/updated simulation, savings dashboard, telemetry dashboard, proposal preview, save projects, and post-result actions.
- Rebuilt telemetry dashboard into a premium dark command-center preview with KPIs, signal rows, event stream, cockpit graphic, and workspace unlock.
- Replaced first generated visual with the current IoT component architecture map; old "Generated digital twin model" label is gone.
- Updated docs for architecture, monetization, and marketing collateral.
- Added Supabase-backed cloud persistence for auth/users and saved projects via `src/lib/supabaseStore.ts`.
- Added `supabase/schema.sql`, `docs/cloud-deployment.md`, and expanded `.env.example` with `AUTH_SECRET`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.
- `AUTH_SECRET` is now required in production; local development still falls back to the development-only secret.
- Added explicit Supabase Data API grants for `service_role` in `supabase/schema.sql` and applied them to the live Supabase project.
- Hardened auth/project API routes and frontend response parsing so failed production API calls return useful messages instead of `Unexpected end of JSON input`.
- Added top nav `Configurations` link and a manual drag-and-drop IoT device configuration builder between the guide library and AI studio.
- Upgraded the configuration builder with fullscreen mode, resizable placed widgets, keyboard resize shortcuts, double-click hardware sourcing panels, and static provider estimate cards.
- Added hardware sourcing integration notes recommending Nexar/Octopart first, then Mouser/DigiKey/Farnell/RS paths.
- Added real browser-window launch for the configuration workspace via `window.open`, with same-page fullscreen fallback if popups are blocked.
- Added Milesight product widgets to the device palette: WS303, EM500-UDL, AM103, VS121, CT10x, UG65, UG67, UC300, and UC51x.
- Added local configuration persistence so the workspace window can restore the current canvas from browser storage.
- Updated the top nav `Configurations` link to open `/?configuratorWindow=1#configurations` in a new tab/window so it automatically loads the fullscreen configuration workspace instead of only scrolling to the section.
- Added a dedicated `/configurations` page and changed the top nav to open that route in a new tab. This avoids ambiguity from the home-page anchor and always starts the configurator in workspace mode.
- Replaced fixed canvas layer labels with inferred palette layers, added animated telemetry-flow SVG pulses between placed devices, added a FlowFuse/Node-RED embed recommendation panel, and moved hardware sourcing toward South African supplier-first price discovery.
- Previous FlowFuse refinement: temporarily changed visible configurator copy/buttons to prefer FlowFuse and added FlowFuse migration readiness. This was superseded by the current Node-RED-first handoff decision below.
- Current learning path refinement: changed unclear `Pop out` lesson buttons to `Open guide`, added active-module percent completion, and added per-lesson done/step labels so the user sees progress and button intent.
- Current founder/admin and Node-RED refinement: added `src/lib/accountAccess.ts`, made `vermaas.henning@gmail.com` a founder account with unlimited free usage and upgrade bypasses, added `/api/admin/users` for founder-only user listing/invites/password resets/plan trial assignment, and added a founder-only `Users` admin tab in the UI. Reworked `DeviceConfigurator` so generated blueprints auto-seed the canvas, Node-RED is the embedded working flow editor, FlowFuse is the later handoff/management path, and cloud/interface items show quote-based implementation scope instead of misleading fixed prices.
- Current client/founder wording fix: founder value-strip and pricing-plan CTAs now say `Unlocked`, `Founder access active`, or `Use ... tools` instead of `Upgrade` / `Paid exports` for `vermaas.henning@gmail.com`. The Node-RED placeholder no longer exposes `NEXT_PUBLIC_NODE_RED_EDITOR_URL` or Vercel setup copy; it now says the hosted automation workspace will appear when provisioned.

## Git Status / Notable Uncommitted Changes
- Before the current final commit, `git status --short --branch` showed `main...origin/main` with modified `src/components/DeviceConfigurator.tsx`, `src/components/SolutionWorkspace.tsx`, and this `handoff.md`.
- Git also prints warnings that it cannot access `C:\Users\Verma/.config/git/ignore` due permission denied; status still works.
- This handoff task should end with the founder/client wording fixes and this handoff committed and pushed, leaving `git status --short` clean.

## Commands Run And Results
- `git branch --show-current`: `main`
- `git remote -v`: `origin https://github.com/HenningVer90/iot-solution-studio.git`
- `git log --oneline -5`: only prior commit was `c33e125 Initial IoT Solution Studio`
- `npm.cmd run typecheck`: passed after rerun. One earlier parallel run failed because `next build` was regenerating `.next/types`; rerun alone passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed. Next.js generated static `/` plus API routes.
- Production login fix checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed after the Supabase grant/schema and auth error-handling changes.
- Configuration builder checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed.
- Fullscreen/resizable/hardware sourcing checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed.
- New-window/Milesight checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed.
- IoT builder/data-flow checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` passed after the configurator changes. Started local dev server with hidden `npm.cmd run dev`; `Invoke-WebRequest http://localhost:3000/configurations` returned `200`. Chrome headless screenshots were captured to `%TEMP%\iot-configurations-smoke-3.png` and `%TEMP%\iot-configurations-builder-panel.png`; the first visible viewport shows the empty canvas guidance, no fixed layer rail on the canvas, and layer labels only inside the palette.
- Node-RED pull-through checks: `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed. Started local dev server with hidden `npm.cmd run dev`; `Invoke-WebRequest http://localhost:3000/configurations` returned `200`. Chrome headless screenshot `%TEMP%\iot-configurations-node-red-flow.png` confirmed the `Copy Node-RED flow` action is visible in the configuration workspace header.
- Browser DOM checks confirmed the new component map renders labels: "Generated IoT component architecture", "Things and sensors", "Cloud and storage", "Rules and analytics", "User interface", "Telemetry flow".
- Browser DOM checks confirmed old internal/client-inappropriate labels were removed: "Monetization timing", "Earn the upgrade", "Value before checkout", "Agent conductor", "Inline campaign line".
- Current cloud-hosting planning prompt: checked `git status --short` and repo was clean before updating this handoff. Inspected `src/lib/authStore.ts`, `src/lib/projectStore.ts`, and `src/lib/openaiClient.ts`; confirmed auth/projects are file-backed under `.data` and OpenAI uses `OPENAI_API_KEY` plus `OPENAI_MODEL`.
- Web research used official docs: Vercel Hobby is free for personal/small-scale projects but restricted to non-commercial/personal use; Vercel supports Git integration, environment variables, and zero-config Next.js. Supabase provides hosted Postgres and Next.js integration guidance. Netlify and Render are viable alternatives, but Vercel + Supabase is the recommended temporary path.
- Pushed `main` to GitHub successfully after committing the cloud-hosting handoff update.
- Current Vercel troubleshooting prompt: verified `git status --short` was clean, remote is `https://github.com/HenningVer90/iot-solution-studio.git`, recent commit is `8b328a7`, and `git ls-remote --heads origin main` confirms `main` exists on GitHub. Web research found Vercel's official "Unable to find GitHub repository" guidance: if a repo is missing, configure the Vercel GitHub App permissions and grant access to the repository.
- Current Supabase persistence prompt: implemented Supabase-backed storage while keeping local JSON fallback. Ran `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build`; all passed.
- Current Supabase screen guidance prompt: repo was clean. Read `supabase/schema.sql`; user needs to run that SQL in Supabase SQL Editor, then copy Project URL and service role key from project settings/API into Vercel env vars.
- Current Vercel project-list prompt: repo was clean and `git ls-remote --heads origin main` confirmed `6263ef4` on GitHub. The screenshot is the Vercel project switcher showing existing projects only; `iot-solution-studio` must be imported with Create Project before it appears there.
- Current Vercel import screen prompt: repo was clean. User is on correct Vercel create/import screen; project name `iot-solution-studio`, preset `Next.js`, root directory `./`. Next action is add env vars `OPENAI_API_KEY`, `OPENAI_MODEL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, then deploy.
- Current OpenAI key prompt: repo was clean. Checked `.env.local` with masked output only; `OPENAI_API_KEY` exists, starts `sk-proj...`, length 164. Do not expose key in chat; safe next step is clipboard copy command or user creates a new key at OpenAI dashboard.
- Current OpenAI key follow-up: used Vercel env-var guidance and rechecked repo state. Latest safe instruction is to copy `OPENAI_API_KEY` from `.env.local` directly to the Windows clipboard with PowerShell, then paste into Vercel; never print the key in chat or commit `.env.local`.
- Current Vercel env-var field prompt: user screenshot showed Vercel env var key typed as `OpenAI`. Confirmed app reads `process.env.OPENAI_API_KEY` and `.env.example` lists `OPENAI_API_KEY` plus `OPENAI_MODEL=gpt-5.5`. In Vercel, `Key` must be the exact variable name `OPENAI_API_KEY`; `Value` must be the actual secret key beginning with `sk-`/`sk-proj-`.
- Current Vercel env-var review prompt: user screenshot now shows `OPENAI_API_KEY`, `OPENAI_MODEL=gpt-5.5`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`. These names are correct, but `AUTH_SECRET` is still missing and must be added before production deploy. Also warn the user that the Supabase service role key is highly sensitive; if it was exposed in screenshots/chat, rotate it after setup.
- Current Vercel env-var final check prompt: user screenshot now shows all five required vars: `OPENAI_API_KEY`, `OPENAI_MODEL=gpt-5.5`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `AUTH_SECRET`, all scoped to Production and Preview. Next action is click Deploy, then verify signup/login, blueprint generation, and save project on the Vercel URL. Because `SUPABASE_SERVICE_ROLE_KEY` and `AUTH_SECRET` were visible in screenshot/chat context, recommend rotating them after the first successful deployment test.
- Current deployment success prompt: user screenshot shows Vercel "Congratulations! You just deployed a new project" for IoT Solution Studio. Next instructions should be: click Continue to Dashboard, open/visit the deployment URL, test signup/login, generate a blueprint, save a project, reload, and confirm saved project persists. Remind that the Vercel coding agent plugin panel is optional and can be ignored for now.
- Current production login error prompt: deployed app showed `Unexpected end of JSON input` on login. Used Supabase tools to list projects; actual project ref is `lbeuhjijbhbtkaqnjtgv`, while Vercel screenshot showed typo URL `https://lbeuhjjbhbtkaqnjtgv.supabase.co`. Correct `SUPABASE_URL` is `https://lbeuhjijbhbtkaqnjtgv.supabase.co`. Supabase tables exist but `app_users` has 0 rows, so local accounts will not exist in cloud unless recreated/migrated. Applied live migration `grant_app_tables_to_service_role`, verified service-role grants, patched auth/project APIs and frontend JSON parsing, updated docs, and reran checks.
- Current configurations-builder prompt: implemented `DeviceConfigurator`, added `Configurations` nav link, inserted the builder before the studio, and styled it in `globals.css`. It supports dragging palette devices to a canvas, moving placed devices, loading a balanced starter kit, clearing the canvas, selecting/removing devices, seeing readiness/estimate, and copying a build brief.
- Current deployment-flow explanation prompt: clarify that local code changes only reach Vercel production when committed and pushed to GitHub, unless manually deployed with Vercel CLI/dashboard. Supabase is separate: DB changes can happen immediately if SQL/migrations are run directly against Supabase, regardless of GitHub. Local `npm.cmd run dev` hot reload only affects localhost.
- Current commit-for-redeploy prompt: `git status --short` was clean before updating this handoff. Latest code was already pushed through commit `101d686`; only `handoff.md` was updated for this prompt, then should be committed and pushed.
- Current fullscreen/resizable/hardware prompt: implemented fullscreen toggle for `DeviceConfigurator`, body scroll lock/Escape close, resizable placed widgets via resize grip and +/- keyboard shortcuts, double-click sourcing panel with provider estimate cards, supplier search links, and hardware sourcing docs. Recommended provider path based on official docs: Nexar/Octopart first for multi-distributor supply data, Mouser/DigiKey direct APIs after, Farnell/element14 as additional direct catalog, RS for local/eProcurement context.
- Current new-window/Milesight prompt: changed the configuration action to open a real popup/browser window using `window.open(...?configuratorWindow=1#configurations...)`; if blocked, it falls back to fullscreen in-page. Added Milesight widgets and a Milesight setup doc. Verified against official Milesight docs: Milesight IoT product families include LoRaWAN sensors/gateways/controllers, and the Milesight Development Platform API requires Groups/Applications, authentication info, access token, then API requests/webhooks.
- Current top-nav fullscreen prompt: root cause is `SolutionWorkspace` still had `<a href="#configurations">Configurations</a>`. Patched it to open `/?configuratorWindow=1#configurations` with `target="_blank"` so the nav item itself opens the dedicated fullscreen workspace route/state.
- Current full-screen walkthrough prompt: user still reports the Configuration tab does not open fullscreen. Added dedicated `src/app/configurations/page.tsx`, changed top nav link to `/configurations`, and updated `DeviceConfigurator` to treat `/configurations` as workspace mode. This is more reliable than query-string workspace mode on `/`.
- Current IoT builder/data-flow prompt: removed the fixed canvas layer rail (`Sense`, `Edge`, `Network`, `Cloud`, `Operate`) and moved layer intelligence into the widget palette using inferred device layers. Added animated SVG telemetry pulses between ordered placed widgets, added a FlowFuse/Node-RED builder recommendation and optional `NEXT_PUBLIC_FLOWFUSE_EDITOR_URL` embed slot, changed double-click hardware options to prioritize South African supplier searches (RS South Africa, Communica, Mantech, PiShop) before global distributor comparison, and documented the builder decision in `docs/iot-builder-embed.md`.
- Current git status before final commit: modified `.env.example`, `docs/hardware-sourcing.md`, `docs/milesight-setup.md`, `src/app/globals.css`, `src/components/DeviceConfigurator.tsx`; new `docs/iot-builder-embed.md`; plus this `handoff.md` update.
- Current Node-RED pull-through prompt: user asked whether the configured flow can pull through to Node-RED. Implemented a safe first milestone in `DeviceConfigurator`: `Copy Node-RED flow` converts placed widgets into importable Node-RED JSON with a tab, comment, simulated inject node, one function node per widget containing layer/signal/install metadata, and a debug node. Added future env placeholders `NODE_RED_ADMIN_URL` and `NODE_RED_ADMIN_TOKEN`; direct Admin API/FlowFuse deployment is not yet implemented.
- Current Node-RED preservation question: user asked whether the built construction can pull into Node-RED without replacing existing Node-RED components. Answer: yes, the safe design is append/merge, not replace. The next implementation should fetch existing Node-RED flows, append or update a namespaced `IoT Studio - <project>` tab/subflow with stable IDs and metadata, preserve all unrelated nodes unchanged, show a diff/preview, then deploy only after confirmation. Warn that naive full-flow POSTs can overwrite existing flows if not merged carefully.
- Current Node-RED install troubleshooting prompt: user pasted npm output lines into PowerShell and got parse errors. Installed Node-RED globally with `npm.cmd install -g node-red`; verified the installed shim exists at `C:\Users\Verma\AppData\Roaming\npm\node-red.cmd` and `& 'C:\Users\Verma\AppData\Roaming\npm\node-red.cmd' --version` reports Node-RED v4.1.10. If `node-red` is not recognized in a terminal, use the full shim path or restart PowerShell so PATH refreshes.
- Previous FlowFuse/preferred-builder prompt: patched `DeviceConfigurator`, `LearningPathPanel`, `globals.css`, and `docs/iot-builder-embed.md`; checks passed. This was superseded by the current Node-RED-first implementation.
- Current founder/admin and Node-RED embed prompt: patched account access, auth store, Supabase store, admin API route, admin UI, configurator, docs, env example, and this handoff. `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed. Local smoke checks: `/configurations` contains `Build the working flow in Node-RED first`, `FlowFuse handoff`, and `Hardware estimate only`, and does not contain `Migrate to FlowFuse`; unauthenticated `/api/admin/users` returns `403 {"error":"Admin access required."}`.
- Current no-payment/client-facing prompt: patched `SolutionWorkspace` founder value/pricing labels and `DeviceConfigurator` hosted-workspace placeholder/open messages. `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` all passed. Local smoke check against `/configurations` confirmed the page no longer contains `NEXT_PUBLIC_NODE_RED_EDITOR_URL` or `Node-RED embed slot ready`.

## Tests / Failures / Known Issues
- Passing checks: `typecheck`, `lint`, `build`.
- Browser route/generation DOM checks passed after generating a blueprint.
- Browser screenshot capture timed out with `Timed out running CDP command "Page.captureScreenshot"` while trying to capture the new component map. DOM checks still confirmed the map rendered.
- Browser dev logs may contain stale HMR/module errors from earlier delete/recreate edits and a historical React warning about `useEffect` dependency array size changing. Re-check in a fresh dev session if this matters before release.
- `src/lib/sceneEngine.ts` is currently not imported after replacing the first 3D scene with the component architecture map. It may be removable if no future 3D floor-plan view is needed.
- Auth/project storage now supports Supabase for cloud. Live Supabase project has required tables and service-role grants, but Vercel must be updated to the correct `SUPABASE_URL` and redeployed before production auth can be retested.
- Local `.data/*.json` fallback remains for development when Supabase env vars are absent.
- Payment integration is not implemented; paywall prompts are UI/product gates only.
- Node-RED is now the preferred working automation builder. In development, the app defaults the Node-RED iframe/open action to `http://localhost:1880/`; in production set `NEXT_PUBLIC_NODE_RED_EDITOR_URL` to a hosted Node-RED editor URL. FlowFuse is now positioned as the managed handoff after the Node-RED flow is proven.
- The founder/admin invite flow creates temporary credentials and copies invite text to the clipboard when available. It does not send real emails yet; wire an email provider later if automated invites are required.
- Animated data-flow is visual-only and follows the ordered placed widgets by stage/x-position. It does not yet represent real telemetry values or user-drawn connection lines.
- Node-RED export currently copies importable JSON to the clipboard. Direct push into a running Node-RED instance still needs a server-side deploy endpoint, authentication, preview/confirmation, and merge strategy so existing live flows are not overwritten accidentally.
- For Node-RED integration, the main risk is accidental replacement of existing live flows. Do not implement direct deployment as a blind overwrite; use a merge strategy that only manages the IoT Studio-owned tab/subflow and backs up the current flow set first.

## Open Questions / Risks
- Should the first visual stay as the new component architecture map, or should a true interactive 3D/digital-twin engine return later as a second/paid view?
- Should payment be Stripe, PayFast/Paystack/Yoco for South Africa, or another provider?
- Need user to update Vercel `SUPABASE_URL` to `https://lbeuhjijbhbtkaqnjtgv.supabase.co`, redeploy, then create a fresh cloud account or migrate local `.data/users.json` deliberately.
- Need fresh visual QA on mobile and in the in-app browser after restarting dev server.
- Need decide whether to push the local commit to GitHub and whether the GitHub repo is private.
- Need decide whether to deploy on Vercel Hobby as a prototype only, or use a paid/pro plan before any commercial/paid customer usage.
- If the repo is not visible in Vercel import, user should check correct Vercel team/scope, correct GitHub account, then GitHub Settings > Applications/Installed GitHub Apps > Vercel > Configure > Repository access and add `HenningVer90/iot-solution-studio`.
- If the Vercel project switcher does not show the app, click Create Project; do not look for it in the switcher until it has been imported from GitHub.
- Need avoid exhausting free blueprint counters during QA; reset storage or use a new test user/browser state if needed.
- Manual configurations are currently frontend-only. If users should keep them after payment, next step is to persist configurations with projects in Supabase.
- Need decide where the hosted Node-RED instance will live for SaaS use and whether iframe embedding is allowed. FlowFuse should remain the management layer after the Node-RED build is ready.

## Exact Next Steps For The Next Assistant
- First, update this `handoff.md` after reading the next user prompt, because the user explicitly requested it be updated after every prompt exchange.
- Run `git status --short` and confirm the previous assistant committed all changes.
- If continuing product work, start with visual QA of the new component architecture map at `#scene3d-title` after generating a blueprint.
- If the user wants "next level" visuals again, improve the component map rather than reverting to the abstract floor slab.
- Investigate the stale React `useEffect` dependency warning only if it appears in a fresh browser session.
- Decide with the user whether to implement real payments, production auth/database, or interactive 3D as the next monetizable milestone.
- Next deployment step: guide the user to Vercel Project Settings -> Environment Variables, edit `SUPABASE_URL` to `https://lbeuhjijbhbtkaqnjtgv.supabase.co`, save for Production/Preview, redeploy, then test signup/login/save-project on the Vercel URL.
- Next product step after config builder: connect manual configurations to saved projects and/or let the AI blueprint use the manually assembled device stack as context.
- If continuing the configuration workspace, next implement real connection semantics: let users connect widgets explicitly, persist the graph in Supabase, and use that graph as context for AI blueprints and FlowFuse/Node-RED flow generation.
- If implementing the hosted builder next, deploy or subscribe to a Node-RED instance, set `NEXT_PUBLIC_NODE_RED_EDITOR_URL`, and confirm whether iframe embedding works; if not, keep opening Node-RED in a new tab.
- If implementing direct Node-RED deployment next, add a server-only API route that accepts the canvas graph, converts it to Node-RED flow JSON, authenticates with `NODE_RED_ADMIN_URL`/`NODE_RED_ADMIN_TOKEN`, previews the change, and only deploys after the user confirms.
- Preferred Node-RED deploy behavior: create a new managed tab on first deploy, update only that managed tab on later deploys, keep user-created Node-RED nodes untouched, and offer "export only" as the fallback. FlowFuse migration should happen after the Node-RED flow is validated.
- Before final handoff on future changes, run `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build`.
