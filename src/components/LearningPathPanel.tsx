"use client";

import { useEffect, useState } from "react";
import { getUseCaseProfile } from "@/lib/iotUseCases";
import type { SkillLevel, SolutionOption, SolutionResponse } from "@/types/solution";

type LearningPathPanelProps = {
  solution: SolutionResponse;
  recommended?: SolutionOption;
  skillLevel: SkillLevel;
};

type LearningProgress = {
  completedLessons: Record<string, boolean>;
  reflection: string;
};

type LearningModule = {
  title: string;
  outcome: string;
  lessons: string[];
  projectBrief: string;
  practiceTask: string;
};

type ExpandedLesson = {
  moduleTitle: string;
  lesson: string;
  lessonNumber: number;
} | null;

const learningStoragePrefix = "iot-solution-studio.learning-progress.v1";

function getLearningMode(skillLevel: SkillLevel) {
  if (skillLevel === "advanced") {
    return {
      title: "Architecture mode",
      copy:
        "Focus on protocols, integration boundaries, data contracts, deployment risks, and what would need to be productionized."
    };
  }

  if (skillLevel === "intermediate") {
    return {
      title: "Prototype mode",
      copy:
        "Build confidence by connecting components, testing data flow, and turning alerts into repeatable rules."
    };
  }

  return {
    title: "Guided build mode",
    copy:
      "Start with concepts and safe assumptions before touching hardware, wiring, automations, or live equipment."
  };
}

function getLessonId(moduleIndex: number, lessonIndex: number) {
  return `module-${moduleIndex}-lesson-${lessonIndex}`;
}

function parseLearningProgress(rawValue: string | null): LearningProgress {
  if (!rawValue) {
    return { completedLessons: {}, reflection: "" };
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<LearningProgress>;

    return {
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === "object"
          ? parsed.completedLessons
          : {},
      reflection: typeof parsed.reflection === "string" ? parsed.reflection : ""
    };
  } catch {
    return { completedLessons: {}, reflection: "" };
  }
}

function getNextLesson(
  modules: LearningModule[],
  completedLessons: Record<string, boolean>
) {
  for (const [moduleIndex, courseModule] of modules.entries()) {
    const lessonIndex = courseModule.lessons.findIndex(
      (_lesson, currentLessonIndex) =>
        !completedLessons[getLessonId(moduleIndex, currentLessonIndex)]
    );

    if (lessonIndex >= 0) {
      return {
        moduleTitle: courseModule.title,
        lesson: courseModule.lessons[lessonIndex]
      };
    }
  }

  return null;
}

function listNames(items: string[], fallback: string) {
  if (items.length === 0) {
    return fallback;
  }

  if (items.length === 1) {
    return items[0];
  }

  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function getDomainLesson(useCaseId: string) {
  if (useCaseId === "water") {
    return "Learn how flow, tank level, pump runtime, and leak-confidence signals work together before any shutoff automation is trusted.";
  }

  if (useCaseId === "agriculture") {
    return "Learn how soil moisture, temperature, humidity, and manual override rules affect growing-condition decisions.";
  }

  if (useCaseId === "cold_chain") {
    return "Learn how temperature drift, door-open behavior, probe placement, and escalation timing protect stock.";
  }

  if (useCaseId === "security") {
    return "Learn how door, motion, occupancy, privacy, and escalation signals should be handled without over-collecting personal data.";
  }

  if (useCaseId === "air_quality") {
    return "Learn how CO2, humidity, particulates, ventilation prompts, and comfort thresholds shape a useful indoor-air dashboard.";
  }

  if (useCaseId === "industrial") {
    return "Learn how asset coverage, anomaly scores, maintenance queues, and device health become preventive-maintenance workflows.";
  }

  if (useCaseId === "energy") {
    return "Learn how load, occupancy, after-hours windows, thresholds, and alert response combine to reduce avoidable energy waste.";
  }

  return "Learn how the selected IoT signals, thresholds, alerts, and dashboard views connect to the real operational problem.";
}

function getSiteContextLabel(problemSummary: string) {
  const text = problemSummary.toLowerCase();

  if (text.includes("farm") || text.includes("greenhouse") || text.includes("irrigation")) {
    return "Farm or growing site";
  }

  if (text.includes("home") || text.includes("house")) {
    return "Home setup";
  }

  if (text.includes("shop") || text.includes("store") || text.includes("retail")) {
    return "Store operations";
  }

  if (text.includes("office")) {
    return "Office or facility";
  }

  if (text.includes("workshop") || text.includes("machine")) {
    return "Workshop operations";
  }

  return "Project site";
}

function getProjectSignalLabel(useCaseId: string) {
  if (useCaseId === "water") {
    return "Water movement, level, pump, or leak events";
  }

  if (useCaseId === "agriculture") {
    return "Growing-condition and care signals";
  }

  if (useCaseId === "cold_chain") {
    return "Temperature, door, stock, and escalation signals";
  }

  if (useCaseId === "security") {
    return "Access, movement, privacy, and escalation events";
  }

  if (useCaseId === "air_quality") {
    return "CO2, humidity, particles, and ventilation signals";
  }

  if (useCaseId === "industrial") {
    return "Asset condition, runtime, and maintenance signals";
  }

  if (useCaseId === "energy") {
    return "Energy load, occupancy, threshold, and response signals";
  }

  return "Sensor, alert, dashboard, and response signals";
}

function buildRelevantModules(
  solution: SolutionResponse,
  recommended: SolutionOption | undefined,
  skillLevel: SkillLevel
): LearningModule[] {
  const profile = getUseCaseProfile(solution, recommended);
  const components = recommended?.coreComponents || [];
  const componentNames = components.map((component) => component.name);
  const dataFlow = recommended?.dataFlow || [];
  const buildSteps = recommended?.buildSteps || [];
  const safetyNotes = components
    .map((component) => component.safetyNote)
    .filter(Boolean)
    .slice(0, 3);
  const firstComponent = components[0];
  const primaryComponentList = listNames(componentNames.slice(0, 4), "the proposed sensors, controller, gateway, and dashboard");
  const skillDepth =
    skillLevel === "advanced"
      ? "Add protocol choices, deployment assumptions, and production risks to your notes."
      : skillLevel === "intermediate"
        ? "Create a small prototype checklist and identify what you would test first."
        : "Keep the first build safe, observable, and easy to explain before adding automation.";

  return [
    {
      title: `Understand the ${profile.label.toLowerCase()} problem`,
      outcome: `Explain why this blueprint matters for: ${solution.problemSummary}`,
      lessons: [
        getDomainLesson(profile.id),
        `Restate the user's problem in one sentence and list the assumptions that must be checked: ${solution.assumptions.slice(0, 3).join("; ") || "site context, budget, connectivity, and safety limits"}.`,
        `Identify what success would look like on the dashboard using these telemetry rows: ${profile.dashboardRows.map((row) => row.label).join(", ")}.`,
        skillDepth
      ],
      projectBrief:
        "Before buying hardware, prove that the operational problem is specific enough to monitor and explain.",
      practiceTask:
        "Write a one-paragraph project brief that names the site, the signal being monitored, and the decision the user wants to make."
    },
    {
      title: "Learn the recommended hardware stack",
      outcome: `Understand why ${recommended?.title || "the recommended IoT option"} uses ${primaryComponentList}.`,
      lessons: [
        firstComponent
          ? `Start with ${firstComponent.name}: ${firstComponent.purpose}`
          : "Identify the first sensor, controller, connectivity method, and dashboard service needed for the pilot.",
        `For each component, capture what it measures or controls, where it is installed, and how it is powered.`,
        `Use the buying guidance before purchasing: ${components.map((component) => `${component.name}: ${component.buyingGuidance}`).slice(0, 3).join(" | ") || "prefer reliable, supportable parts before optimizing for price"}.`,
        safetyNotes.length > 0
          ? `Respect these safety notes first: ${safetyNotes.join(" | ")}`
          : "Do not automate shutoff, access, pumps, HVAC, or machinery until manual override and safety review are clear."
      ],
      projectBrief:
        "The user should understand what every major part does before they spend money on it.",
      practiceTask:
        "Create a parts table with columns for component, purpose, placement, power, connectivity, and safety note."
    },
    {
      title: "Trace the data flow",
      outcome: "Follow the signal path from physical condition to dashboard, alert, or action.",
      lessons: [
        `Walk through the data path: ${dataFlow.slice(0, 4).join(" -> ") || "sensor -> controller -> network -> cloud/dashboard -> user alert"}.`,
        "Name the raw signal, the transformed metric, the threshold, and the action the user should take.",
        "Decide which alerts should be instant, which should be daily summaries, and which should stay as dashboard-only trends.",
        "Sketch one failure mode: offline sensor, weak connectivity, false alarm, or delayed human response."
      ],
      projectBrief:
        "The blueprint becomes useful when the user understands how a physical event turns into a decision.",
      practiceTask:
        "Draw a simple signal map from sensor to dashboard and label every handoff."
    },
    {
      title: "Use the simulation and savings dashboard",
      outcome: "Turn the prototype math into a business case the user can believe.",
      lessons: [
        `Adjust the ${profile.simulationTitle.toLowerCase()} controls and explain which assumption changes the result most.`,
        "Compare conservative, likely, and ambitious savings assumptions before promising ROI.",
        "Use the cost-savings playground to estimate payback, then write down what data would be needed to make the estimate trustworthy.",
        "Decide what should stay free as learning value and what should become a paid export or proposal feature."
      ],
      projectBrief:
        "This is where the user starts to want the product: the plan becomes measurable, not just interesting.",
      practiceTask:
        "Capture one conservative savings scenario and one optimistic scenario, then explain the gap."
    },
    {
      title: "Plan a safe first build",
      outcome: "Convert the blueprint into a beginner-safe pilot plan with next actions.",
      lessons: [
        buildSteps[0]
          ? `Start with the first build step: ${buildSteps[0]}`
          : "Start with monitoring-only installation before controlling real equipment.",
        `Sequence the pilot using these steps: ${buildSteps.slice(0, 4).join(" -> ") || "confirm site -> place sensors -> test data -> tune alerts -> review safety"}.`,
        `Review the biggest risks: ${solution.risks.slice(0, 3).join(" | ") || "incorrect sensor placement, unsafe automation, poor connectivity, and missing manual override"}.`,
        `Ask these next discovery questions before implementation: ${solution.nextQuestions.slice(0, 2).join(" | ") || "Who responds to alerts? What equipment must never be automated?"}`
      ],
      projectBrief:
        "The first build should reduce uncertainty without creating new safety or operational risk.",
      practiceTask:
        "Write the first-week pilot checklist: site check, sensor placement, dashboard test, alert test, and review meeting."
    }
  ];
}

export function LearningPathPanel({
  solution,
  recommended,
  skillLevel
}: LearningPathPanelProps) {
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [progress, setProgress] = useState<LearningProgress>({
    completedLessons: {},
    reflection: ""
  });
  const [hasLoadedProgress, setHasLoadedProgress] = useState(false);
  const [showCompletedDetails, setShowCompletedDetails] = useState(false);
  const [expandedLesson, setExpandedLesson] = useState<ExpandedLesson>(null);
  const learningMode = getLearningMode(skillLevel);
  const storageKey = `${learningStoragePrefix}:${solution.generatedAt}:${solution.recommendedPathId}`;
  const modules = buildRelevantModules(solution, recommended, skillLevel);
  const activeModule = modules[activeModuleIndex] || modules[0];
  const profile = getUseCaseProfile(solution, recommended);

  const lessonCount = modules.reduce(
    (count, courseModule) => count + courseModule.lessons.length,
    0
  );
  const completedCount = Object.values(progress.completedLessons).filter(Boolean).length;
  const progressPercent =
    lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;
  const completedModuleCount = modules.filter((courseModule, moduleIndex) =>
    courseModule.lessons.every(
      (_lesson, lessonIndex) =>
        progress.completedLessons[getLessonId(moduleIndex, lessonIndex)]
    )
  ).length;

  const nextLesson = getNextLesson(modules, progress.completedLessons);
  const isPathComplete = lessonCount > 0 && completedCount >= lessonCount;
  const activeModuleComplete = activeModule
    ? activeModule.lessons.every(
        (_lesson, lessonIndex) =>
          progress.completedLessons[getLessonId(activeModuleIndex, lessonIndex)]
      )
    : false;
  const activeModuleCompletedCount = activeModule
    ? activeModule.lessons.filter(
        (_lesson, lessonIndex) =>
          progress.completedLessons[getLessonId(activeModuleIndex, lessonIndex)]
      ).length
    : 0;
  const activeModuleProgressPercent =
    activeModule && activeModule.lessons.length > 0
      ? Math.round((activeModuleCompletedCount / activeModule.lessons.length) * 100)
      : 0;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProgress(parseLearningProgress(localStorage.getItem(storageKey)));
      setHasLoadedProgress(true);
      setShowCompletedDetails(false);
      setExpandedLesson(null);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (!hasLoadedProgress) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(progress));
  }, [hasLoadedProgress, progress, storageKey]);

  function toggleLesson(moduleIndex: number, lessonIndex: number) {
    const lessonId = getLessonId(moduleIndex, lessonIndex);

    setProgress((current) => ({
      ...current,
      completedLessons: {
        ...current.completedLessons,
        [lessonId]: !current.completedLessons[lessonId]
      }
    }));
  }

  function completeModule(moduleIndex: number) {
    const courseModule = modules[moduleIndex];

    if (!courseModule) {
      return;
    }

    setProgress((current) => {
      const nextCompletedLessons = { ...current.completedLessons };

      courseModule.lessons.forEach((_lesson, lessonIndex) => {
        nextCompletedLessons[getLessonId(moduleIndex, lessonIndex)] = true;
      });

      return {
        ...current,
        completedLessons: nextCompletedLessons
      };
    });
  }

  return (
    <section className="learningPathPanel" id="learning-path">
      <div className="learningHeader">
        <div>
          <p className="sectionKicker">Interactive learning path</p>
          <h2>{solution.course.title}</h2>
          <p>{solution.course.promise}</p>
        </div>
        <span>{learningMode.title}</span>
      </div>

      <div className="learningProjectContext">
        <article>
          <span>Project setting</span>
          <strong>{getSiteContextLabel(solution.problemSummary)}</strong>
          <p>{solution.problemSummary}</p>
        </article>
        <article>
          <span>What is being learned</span>
          <strong>{profile.label}</strong>
          <p>{getProjectSignalLabel(profile.id)}</p>
        </article>
      </div>

      <div className="learningProgressGrid">
        <article className="learningProgressHero">
          <span>{progressPercent}%</span>
          <strong>Learning path complete</strong>
          <div className="learningProgressTrack" aria-label={`${progressPercent}% complete`}>
            <i style={{ width: `${progressPercent}%` }} />
          </div>
        </article>
        <article>
          <span>{completedCount}/{lessonCount}</span>
          <strong>Lessons checked off</strong>
        </article>
        <article>
          <span>{completedModuleCount}/{modules.length}</span>
          <strong>Modules completed</strong>
        </article>
        <article>
          <span>{recommended?.coreComponents.length || 0}</span>
          <strong>Components to understand</strong>
        </article>
      </div>

      <div className="learningModeCard">
        <div>
          <h3>{learningMode.title}</h3>
          <p>{learningMode.copy}</p>
        </div>
        <div>
          <h3>Next best lesson</h3>
          <p>
            {nextLesson
              ? `${nextLesson.moduleTitle}: ${nextLesson.lesson}`
              : "Done. The user can review the recap, save the project, or move to proposal/dashboard setup."}
          </p>
        </div>
      </div>

      {isPathComplete ? (
        <section className="learningCompletePanel" role="status" aria-live="polite">
          <div>
            <span>Learning path complete</span>
            <h3>{solution.course.title} is done.</h3>
            <p>
              All {lessonCount} lessons are checked off. The active checklist is
              collapsed so the user can move to the build recap, saved project,
              proposal, or dashboard setup.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCompletedDetails((current) => !current)}
          >
            {showCompletedDetails ? "Hide completed lessons" : "Review completed lessons"}
          </button>
        </section>
      ) : null}

      {!isPathComplete || showCompletedDetails ? (
      <div className="learningWorkspace">
        <div className="learningModuleList" aria-label="Course modules">
          {modules.map((courseModule, moduleIndex) => {
            const moduleLessonsComplete = courseModule.lessons.filter(
              (_lesson, lessonIndex) =>
                progress.completedLessons[getLessonId(moduleIndex, lessonIndex)]
            ).length;

            return (
              <button
                className={moduleIndex === activeModuleIndex ? "active" : ""}
                key={courseModule.title}
                type="button"
                onClick={() => setActiveModuleIndex(moduleIndex)}
              >
                <span>Module {moduleIndex + 1}</span>
                <strong>{courseModule.title}</strong>
                <small>
                  {moduleLessonsComplete === courseModule.lessons.length
                    ? "Complete"
                    : `${moduleLessonsComplete}/${courseModule.lessons.length} lessons`}
                </small>
              </button>
            );
          })}
        </div>

        {activeModule ? (
          <article className="learningLessonPanel">
            <div className="learningLessonHeader">
              <div>
                <span>Active module</span>
                <h3>{activeModule.title}</h3>
                <p>{activeModule.outcome}</p>
              </div>
              <button
                type="button"
                disabled={activeModuleComplete}
                onClick={() => completeModule(activeModuleIndex)}
              >
                {activeModuleComplete ? "Module complete" : "Mark module complete"}
              </button>
            </div>

            <div className="learningModuleProgressCard">
              <div>
                <strong>{activeModuleProgressPercent}% complete</strong>
                <span>
                  {activeModuleCompletedCount}/{activeModule.lessons.length} lessons
                  checked off in this module
                </span>
              </div>
              <div
                className="learningProgressTrack"
                aria-label={`${activeModuleProgressPercent}% active module complete`}
              >
                <i style={{ width: `${activeModuleProgressPercent}%` }} />
              </div>
            </div>

            <div className="learningContextCard">
              <div>
                <span>Project brief</span>
                <p>{activeModule.projectBrief}</p>
              </div>
              <div>
                <span>Practice task</span>
                <p>{activeModule.practiceTask}</p>
              </div>
            </div>

            <div className="learningChecklist">
              {activeModule.lessons.map((lesson, lessonIndex) => {
                const lessonId = getLessonId(activeModuleIndex, lessonIndex);
                const isLessonComplete = Boolean(progress.completedLessons[lessonId]);

                return (
                  <div className="learningLessonItem" key={lessonId}>
                    <label>
                      <input
                        checked={isLessonComplete}
                        type="checkbox"
                        onChange={() => toggleLesson(activeModuleIndex, lessonIndex)}
                      />
                      <span className="lessonCopy">
                        <span>{lesson}</span>
                        <small>
                          {isLessonComplete
                            ? "Done"
                            : `Step ${lessonIndex + 1} of ${activeModule.lessons.length}`}
                        </small>
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedLesson({
                          moduleTitle: activeModule.title,
                          lesson,
                          lessonNumber: lessonIndex + 1
                        })
                      }
                    >
                      Open guide
                    </button>
                  </div>
                );
              })}
            </div>
          </article>
        ) : null}
      </div>
      ) : null}

      {expandedLesson ? (
        <section className="lessonPopout" role="dialog" aria-modal="false">
          <div>
            <span>
              Lesson {expandedLesson.lessonNumber} from {expandedLesson.moduleTitle}
            </span>
            <h3>{expandedLesson.lesson}</h3>
            <p>
              Read this in context of the {getSiteContextLabel(solution.problemSummary).toLowerCase()}:
              what is being measured, who responds, what safety limit applies,
              and what the dashboard should make obvious.
            </p>
          </div>
          <button type="button" onClick={() => setExpandedLesson(null)}>
            Close
          </button>
        </section>
      ) : null}

      <div className="learningOutcomeGrid">
        <article>
          <h3>Skills this project teaches</h3>
          <div className="learningSkillTags">
            {(recommended?.learningOutcomes || [])
              .concat(modules.map((courseModule) => courseModule.outcome))
              .slice(0, 7)
              .map((outcome) => (
                <span key={outcome}>{outcome}</span>
              ))}
          </div>
        </article>

        <label className="learningNotes">
          Build notes
          <textarea
            rows={5}
            value={progress.reflection}
            onChange={(event) =>
              setProgress((current) => ({
                ...current,
                reflection: event.target.value
              }))
            }
            placeholder="What did you learn, what needs testing, and what would you show in a portfolio?"
          />
        </label>
      </div>
    </section>
  );
}
