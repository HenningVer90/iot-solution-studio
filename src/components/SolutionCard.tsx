import type { SolutionOption } from "@/types/solution";

type SolutionCardProps = {
  option: SolutionOption;
  recommended: boolean;
};

export function SolutionCard({ option, recommended }: SolutionCardProps) {
  const componentCount = option.coreComponents.length;
  const dataFlowStepCount = option.dataFlow.length;
  const buildStepCount = option.buildSteps.length;

  return (
    <article className={recommended ? "solutionCard recommended" : "solutionCard"}>
      {recommended ? <span className="recommendationPill">Recommended first build</span> : null}
      <div className="cardTopline">
        <span>{option.estimatedBudget} budget</span>
        <span>{option.complexity}</span>
      </div>
      <h3>{option.title}</h3>
      <p>{option.summary}</p>
      <strong>Best for: {option.bestFor}</strong>

      <details className="cardSection" open>
        <summary>
          <h4>Core components</h4>
          <span>{componentCount} item{componentCount === 1 ? "" : "s"}</span>
        </summary>
        <ul>
          {option.coreComponents.map((component) => (
            <li key={component.name}>
              <span>{component.name}</span>
              <small>{component.purpose}</small>
              <em>{component.buyingGuidance}</em>
              {component.safetyNote ? <b>{component.safetyNote}</b> : null}
            </li>
          ))}
        </ul>
      </details>

      <details className="cardSection compact">
        <summary>
          <h4>Data flow</h4>
          <span>{dataFlowStepCount} step{dataFlowStepCount === 1 ? "" : "s"}</span>
        </summary>
        <ol>
          {option.dataFlow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>

      <details className="cardSection compact">
        <summary>
          <h4>Build steps</h4>
          <span>{buildStepCount} step{buildStepCount === 1 ? "" : "s"}</span>
        </summary>
        <ol>
          {option.buildSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>

      <div className="splitList">
        <div>
          <h4>Pros</h4>
          <ul>
            {option.pros.map((pro) => (
              <li key={pro}>{pro}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Tradeoffs</h4>
          <ul>
            {option.cons.map((con) => (
              <li key={con}>{con}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="learningStrip">
        <h4>Learning outcomes</h4>
        <div>
          {option.learningOutcomes.map((outcome) => (
            <span key={outcome}>{outcome}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
