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

const sampleBlueprints = [
  {
    title: "Cold-room temperature monitoring.",
    problem: "Temperature rises after midnight and stock risk is only noticed in the morning.",
    summary:
      "The first blueprint would compare a simple alerting build, a dashboard-led monitoring build, and a more resilient setup with backup connectivity.",
    components: [
      "Temperature and humidity sensor inside the cold room",
      "Door-open sensor for after-hours events",
      "LTE-M or LoRaWAN gateway depending on coverage",
      "Alert rule for temperature rise and long door-open periods",
      "Dashboard view for daily high, low, and incident history"
    ],
    learningPath: [
      "Understand sensor placement and calibration basics",
      "Choose connectivity based on site coverage and power",
      "Map data flow from sensor to alert to dashboard",
      "Create a Node-RED starter flow for escalation logic"
    ],
    outcome:
      "A consultant can use this as a discovery starter, while a learner gets a clear project path with sensor, connectivity, alert, and dashboard decisions explained."
  },
  {
    title: "Tank-level monitoring for farms and facilities.",
    problem: "A water tank runs low without warning and staff only react after pumps or operations are affected.",
    summary:
      "The first blueprint would compare ultrasonic level sensing, pressure-based measurement, and a rugged outdoor setup with low-power connectivity.",
    components: [
      "Ultrasonic or pressure level sensor matched to tank type",
      "Battery or solar-powered controller for outdoor sites",
      "LoRaWAN, Sigfox, or LTE-M connection based on coverage",
      "Low-level and abnormal-drop alerts for operations staff",
      "Dashboard trend for refill cycles and pump run patterns"
    ],
    learningPath: [
      "Understand level-sensing tradeoffs and mounting constraints",
      "Choose enclosure, power, and connectivity for outdoor reliability",
      "Map alert thresholds to operational response steps",
      "Create a Node-RED flow for low-level and rapid-drop escalation"
    ],
    outcome:
      "A farm, facility, or installer can discuss sensor placement, connectivity, alerts, and maintenance before buying equipment."
  }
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
          <a href="#sample">Sample</a>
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

      <section className="companySampleBlueprint" id="sample" aria-labelledby="sample-heading">
        <div className="companySampleHeader">
          <span>Sample Blueprints</span>
          <h2 id="sample-heading">Concrete examples for real monitoring problems.</h2>
          <p>
            These are the kinds of practical outputs a buyer, consultant, or
            learner should understand before hardware is purchased or an
            installer is briefed.
          </p>
        </div>
        {sampleBlueprints.map((blueprint) => (
          <div className="companyBlueprintGrid" key={blueprint.title}>
            <article className="companyBlueprintLead">
              <span>Problem</span>
              <h3>{blueprint.problem}</h3>
              <p>{blueprint.summary}</p>
              <Link className="companyInlineLink" href="/#top">
                Generate a similar plan
              </Link>
            </article>
            <article className="companyBlueprintCard">
              <span>Component Shortlist</span>
              <strong>{blueprint.title}</strong>
              <ul>
                {blueprint.components.map((component) => (
                  <li key={component}>{component}</li>
                ))}
              </ul>
            </article>
            <article className="companyBlueprintCard">
              <span>Learning Path</span>
              <ul>
                {blueprint.learningPath.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </article>
            <article className="companyBlueprintCard companyBlueprintOutcome">
              <span>Handoff</span>
              <strong>Client-ready first discussion</strong>
              <p>{blueprint.outcome}</p>
            </article>
          </div>
        ))}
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
