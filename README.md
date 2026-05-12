# IoT Solution Studio

IoT Solution Studio is a full-stack starter project for a GPT-driven product that helps people turn real-world problems into practical IoT solution plans.

The first MVP focuses on energy usage: a user describes an energy problem, and the app returns several IoT implementation options, suggested components, buying guidance, build steps, learning outcomes, and a representational visual simulation of the completed setup.

## What This Project Includes

- A frontend problem-solving workspace built with Next.js and TypeScript.
- A backend API route that can call the OpenAI API when credentials are available.
- A deterministic fallback engine so the app still works before AI credentials are configured.
- A generated visualization model rendered as an SVG-style solution diagram.
- Product, architecture, API, backlog, monetization, and learning-plan docs.

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env.local
```

3. Add your OpenAI credentials to `.env.local` if you want AI-generated answers. Without credentials, the app uses the local fallback solution engine.

4. Start the development server:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Environment Variables

```bash
OPENAI_API_KEY=
OPENAI_MODEL=
```

`OPENAI_MODEL` should be set to a model available to your OpenAI account. If either value is missing, the backend uses the fallback engine.

## MVP User Journey

1. The user enters an IoT problem, such as reducing energy waste in a home, store, workshop, farm, or office.
2. The backend transforms the problem into structured solution options.
3. The user receives multiple approaches, including components, where to buy them, build steps, pros, cons, risks, and a mini-course outline.
4. The frontend renders a visual representation of the recommended solution.

## Project Docs

- [Product Brief](docs/product-brief.md)
- [Conceptual Flow](docs/conceptual-flow.md)
- [Architecture](docs/architecture.md)
- [API Contract](docs/api-contract.md)
- [MVP Backlog](docs/mvp-backlog.md)
- [Monetization Plan](docs/monetization.md)
- [Learning Plan](docs/learning-plan.md)

## Suggested Next Build Step

After installing dependencies, run the app locally and test the fallback flow. The next product milestone should be connecting real OpenAI credentials, then saving generated projects to a database.
