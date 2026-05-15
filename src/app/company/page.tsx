import type { Metadata } from "next";
import Link from "next/link";
import { CompanyContactForm } from "@/components/CompanyContactForm";

const useCases = [
  {
    title: "Small business monitoring",
    body: "Plan fridge, tank, water leak, energy, and air-quality monitoring before buying sensors or dashboards."
  },
  {
    title: "Consultant discovery",
    body: "Turn a first client conversation into solution options, risks, learning gaps, and proposal-ready next steps."
  },
  {
    title: "IoT education",
    body: "Use real operating problems as learning paths, so students understand the system they are planning to build."
  }
];

const workflow = [
  "Describe the operating problem in plain language.",
  "Add site context such as budget, region, constraints, and skill level.",
  "Compare practical IoT solution paths with tradeoffs and assumptions.",
  "Review suggested component categories, build steps, and learning outcomes.",
  "Use the blueprint to discuss, prototype, or hand off the project."
];

const signals = [
  "Blueprint first",
  "Learning path included",
  "Node-RED handoff",
  "Consultant ready"
];

export const metadata: Metadata = {
  title: "IoT Solution Studio | Company",
  description:
    "IoT Solution Studio helps teams turn real-world monitoring problems into practical IoT blueprints, learning paths, component guidance, and Node-RED handoffs."
};

export default function CompanyPage() {
  return (
    <main className="companyPage">
      <nav className="companyNav" aria-label="Company navigation">
        <Link className="companyBrand" href="/company">
          <span>IoT</span>
          Solution Studio
        </Link>
        <div className="companyNavLinks">
          <a href="#who">Who it helps</a>
          <a href="#workflow">Workflow</a>
          <a href="#learning">Learning</a>
          <a href="#contact">Contact</a>
        </div>
        <Link className="companyNavCta" href="/#studio">
          Open Studio
        </Link>
      </nav>

      <section className="companyHero" aria-label="IoT Solution Studio company page">
        <div className="companyHeroCopy">
          <h1>Turn any monitoring problem into a practical IoT build plan.</h1>
          <p>
            IoT Solution Studio helps small teams, consultants, makers, and
            training providers generate blueprints, component guidance, learning
            paths, and Node-RED handoffs before money is spent on hardware.
          </p>
          <div className="companyHeroActions">
            <Link className="primaryCta" href="/#studio">
              Generate My IoT Blueprint
            </Link>
            <a className="secondaryCta" href="#workflow">
              See The Workflow
            </a>
          </div>
          <div className="companySignalRow" aria-label="Product strengths">
            {signals.map((signal) => (
              <span key={signal}>{signal}</span>
            ))}
          </div>
        </div>
        <div className="companyHeroVisual" aria-hidden="true">
          <div className="companyHeroFrame">
            <div className="companyHeroPanel companyHeroPanelMain">
              <span>Problem</span>
              <strong>Cold room temperature rises after midnight</strong>
            </div>
            <div className="companyHeroPath">
              <i />
              <i />
              <i />
            </div>
            <div className="companyHeroPanel">
              <span>Blueprint</span>
              <strong>Sensors, gateway, alerts, dashboard</strong>
            </div>
            <div className="companyHeroPanel">
              <span>Learning</span>
              <strong>Build path matched to skill level</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="companyProofBand" aria-label="Company focus">
        <strong>Planning layer for early IoT decisions</strong>
        <p>
          The product sits before deployment: it helps buyers and builders
          understand the project, compare options, and prepare a safer first
          conversation with installers, suppliers, or internal stakeholders.
        </p>
      </section>

      <section className="companySection" id="who" aria-labelledby="who-heading">
        <div className="companySectionIntro">
          <span>Who It Helps</span>
          <h2 id="who-heading">Built for people who know the problem, not the system.</h2>
          <p>
            Many IoT projects stall before the first prototype because the team
            is unsure which parts, connectivity choices, dashboards, or skills
            are needed. IoT Solution Studio turns that uncertainty into a
            structured first plan.
          </p>
        </div>
        <div className="companyUseCaseGrid">
          {useCases.map((useCase) => (
            <article key={useCase.title}>
              <h3>{useCase.title}</h3>
              <p>{useCase.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="companySplitSection" id="workflow" aria-labelledby="workflow-heading">
        <div>
          <span>Workflow</span>
          <h2 id="workflow-heading">From messy request to shareable blueprint.</h2>
          <p>
            Use one guided flow to align the practical work: site context,
            solution options, components, risks, build steps, learning outcomes,
            and a handoff path.
          </p>
          <Link className="companyInlineLink" href="/#top">
            Start with a real problem
          </Link>
        </div>
        <ol className="companyWorkflowList">
          {workflow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="companyLearningBand" id="learning" aria-labelledby="learning-heading">
        <div className="companyLearningCopy">
          <span>Learning Path</span>
          <h2 id="learning-heading">Education is built into the plan.</h2>
          <p>
            Each generated blueprint can become a guided learning path, helping
            beginners and client teams understand why a sensor, gateway, alert,
            dashboard, or Node-RED flow belongs in the system.
          </p>
        </div>
        <div className="companyLearningGrid">
          <article>
            <strong>Understand</strong>
            <p>Translate IoT terms into the project context.</p>
          </article>
          <article>
            <strong>Prototype</strong>
            <p>Move through a practical build sequence without overbuying.</p>
          </article>
          <article>
            <strong>Explain</strong>
            <p>Prepare a cleaner handoff for stakeholders, clients, or learners.</p>
          </article>
        </div>
      </section>

      <section className="companyTrustSection" aria-label="Trust and safety">
        <div>
          <h2>Honest about where the product fits.</h2>
          <p>
            IoT Solution Studio is a planning and learning tool. It helps with
            early decisions, project discovery, education, and proposal
            preparation. Installations involving mains electricity, safety, or
            compliance still need qualified local review.
          </p>
        </div>
        <div className="companyTrustCard">
          <span>Best Next Step</span>
          <strong>Use it before you buy parts, brief an installer, or pitch an IoT project.</strong>
        </div>
      </section>

      <section className="companyFinalCta" id="contact" aria-label="Contact IoT Solution Studio">
        <div className="companyContactCopy">
          <span>Contact</span>
          <h2>Bring one monitoring problem. Leave with a plan.</h2>
          <p>
            Share your details and the IoT problem you are exploring. The form
            sends your request directly to IoT Solution Studio so you can follow
            up on demos, early access, client projects, or training use cases.
          </p>
          <div className="companyHeroActions">
            <Link className="secondaryCta" href="/#studio">
              Open Studio Instead
            </Link>
          </div>
        </div>
        <CompanyContactForm />
      </section>
    </main>
  );
}
