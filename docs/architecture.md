# Architecture

## First MVP Architecture

```mermaid
flowchart LR
    UI["Next.js frontend"] --> API["/api/solutions route"]
    API --> Validator["Request validation"]
    Validator --> Engine{"AI credentials available?"}
    Engine -->|Yes| OpenAI["OpenAI Responses API"]
    Engine -->|No| Fallback["Local fallback engine"]
    OpenAI --> Normalizer["Response normalization"]
    Fallback --> Normalizer
    Normalizer --> UI
    UI --> Diagram["Visual representation renderer"]
```

## Frontend

The frontend is responsible for:

- Capturing the user's IoT problem.
- Collecting environment, budget, skill level, region, and constraints.
- Calling the backend solution endpoint.
- Rendering option cards, component lists, risks, mini-course outline, and the generated visualization.

## Backend

The backend is responsible for:

- Validating user input.
- Calling an AI model when credentials are configured.
- Returning fallback output when credentials are missing.
- Keeping the response shape stable for the frontend.
- Avoiding vendor lock-in by separating prompt construction from UI code.

## Solution Engine

The solution engine should return structured data rather than free-form text. This allows the frontend to render:

- Comparisons.
- Buying lists.
- Step-by-step build plans.
- Mini-course modules.
- Visual diagrams.

## Future Architecture

Later versions can add:

- User authentication.
- Saved projects.
- Supplier catalog integrations.
- Affiliate links.
- Checkout handoff.
- Real image generation for conceptual mockups.
- Hardware compatibility checks.
- Region-specific safety and compliance guidance.

## Suggested Future Stack

- Frontend: Next.js.
- Backend: Next.js route handlers initially, then a separate API service if needed.
- Database: PostgreSQL.
- ORM: Prisma or Drizzle.
- Auth: Clerk, Auth.js, or Supabase Auth.
- Payments: Stripe.
- AI: OpenAI API with structured outputs.
- Deployment: Vercel for MVP, then split services when scale requires it.
