# Monetization Plan

## Product Angle

This product sits between education, consulting, and e-commerce. The user is not only buying information. They are buying clarity: what to build, what to buy, why it works, and how to learn enough to execute.

## Possible Revenue Streams

- Freemium SaaS: free basic solution generation, paid saved projects and exports.
- Paid mini-courses: beginner-friendly guided IoT builds.
- Proposal exports: paid PDF reports for consultants, students, or small businesses.
- Affiliate commerce: component buying lists linked to suppliers.
- Templates: paid packs for common problems like energy monitoring, water leaks, greenhouse monitoring, access control, and cold-chain alerts.
- Consulting lead generation: users can request professional installation or review.

## MVP Pricing Hypothesis

- Free: 3 blueprint generations, 4 learning previews, basic 3D/simulation, cost-savings preview, and 1 saved project.
- Beginner Builder: R99/month in South Africa or US$9/month internationally. This is for guided beginner learning, safe checklists, saved project history, and exports.
- Builder/Operator: R299/month in South Africa or US$19/month internationally. This is for users who want deeper project history, dashboard setup, and full guided build mode.
- Pro Builder: R449/month in South Africa or US$29/month internationally. This can appear when advanced users need deeper simulations and more project depth.
- Consultant: R149/month in South Africa or US$59/month internationally. This is for branded reports, supplier handoff, installer notes, and multiple client workspaces.

## Paywall Timing

- Do not block the first useful answer. The user should see a credible blueprint, simulation, savings story, dashboard preview, and learning path preview before any hard ask.
- Soft gate after the first saved project. The first save helps the product feel useful; more saved projects and history are a natural Builder upgrade.
- Builder gate when the user wants continuity: full learning path, saved dashboard workspace, thresholds, alert rules, telemetry setup, and PDF exports.
- Consultant gate when the user wants professional output: branded proposals, supplier handoff, installer notes, and multiple client/client-site workspaces.

## Paystack Checkout Setup

- Use `PAYSTACK_SECRET_KEY` on the server to initialize Builder and Consultant checkout from the app.
- Keep the existing Builder hosted payment page as a fallback through `NEXT_PUBLIC_PAYSTACK_BUILDER_URL`.
- The current Consultant hosted payment fallback is `https://paystack.shop/pay/15itc9a4eg`; override it with `NEXT_PUBLIC_PAYSTACK_CONSULTANT_URL` if the Paystack page changes.
- If hosted Paystack shop pages are used instead of server-side checkout, update those Paystack pages to match the app prices: Beginner Builder at R99/month and Consultant at R149/month.
- Add Paystack plan codes when recurring subscriptions are created: `PAYSTACK_BEGINNER_BUILDER_PLAN_CODE`, `PAYSTACK_BUILDER_PLAN_CODE`, `PAYSTACK_PRO_BUILDER_PLAN_CODE`, and `PAYSTACK_CONSULTANT_PLAN_CODE`.
- The app currently redirects customers to Paystack and records the reference, but automatic plan activation still needs a verified Paystack webhook.

## Currency Strategy

- Default to Rand for South African users because US$19 can feel expensive for beginners when converted locally.
- Keep USD available for international users, landing pages, and overseas buyers.
- Use localized pricing rather than one global price. The product can still use one payment provider if checkout supports the required currencies.

## Why Energy Usage Is A Good First Niche

- The pain is easy to understand.
- Savings can be financially meaningful.
- The hardware ecosystem already exists.
- The user can start small with monitoring before automation.
- Small businesses may be willing to pay if the recommendation is practical.

## Risks

- Generic AI answers may not feel valuable enough.
- Hardware buying guidance can become outdated.
- Electrical safety advice must be careful and conservative.
- Supplier availability varies by region.

## Risk Controls

- Keep the first product focused on solution planning, not certified engineering.
- Add safety disclaimers for mains electricity and professional installation.
- Avoid promising exact prices until supplier APIs are integrated.
- Make the visualization and structured buying plan the differentiator.
