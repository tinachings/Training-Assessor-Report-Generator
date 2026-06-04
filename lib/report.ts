import { AssessmentData, competencyAreas } from "@/types/assessment";

export function cleanList(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}

export function competentAreas(data: AssessmentData): string[] {
  return competencyAreas
    .filter((area) => data.competencies[area] === "Competent")
    .map((area) => area.replace(" Competence", "").toLowerCase());
}

export function hasSafetyDevelopmentRequired(data: AssessmentData): boolean {
  return data.competencies["Safety Competence"] === "Development Required";
}

export function outcomeIsBlockedBySafety(data: AssessmentData): boolean {
  return hasSafetyDevelopmentRequired(data) &&
    (data.assessmentOutcome === "Competent – Recommend Sign-Off" || data.assessmentOutcome === "Ready for Assessment");
}

export function getRecommendationSentence(data: AssessmentData): string {
  const name = data.colleagueName || "the colleague";
  switch (data.assessmentOutcome) {
    case "Ready for Assessment":
      return `I am happy to recommend ${name} for assessment.`;
    case "Further Development Required":
      return "I would recommend further support and development in the above-mentioned areas before a re-assessment.";
    case "Competent – Recommend Sign-Off":
      return `I am happy to recommend ${name} for sign-off as fully trained.`;
    case "Not Yet Competent – Retraining Required":
      return "I would recommend further retraining and reassessment before sign-off.";
    default:
      return "Please review the assessment outcome before finalising the recommendation.";
  }
}

export function generateAssessmentSummary(data: AssessmentData): string {
  const name = data.colleagueName || "The colleague";
  const strengths = cleanList(data.strengths);
  const gaps = cleanList(data.gaps);
  const actions = cleanList(data.developmentActions);
  const competent = competentAreas(data);

  const competenceText = competent.length
    ? `${name} demonstrated competent performance in ${competent.join(", ")} competence areas.`
    : `${name} was assessed against the required competency areas.`;

  const gapText = gaps.length
    ? `Gaps were identified and should be addressed through targeted support and development.`
    : `No significant competency gaps were identified.`;

  const actionText = actions.length
    ? `Development actions have been recorded to support the next stage of training.`
    : `No further development actions were recorded at this stage.`;

  return `${competenceText} ${strengths.length ? `Key strengths included ${strengths.join(", ").toLowerCase()}.` : ""} ${gapText} ${actionText} Outcome: ${data.assessmentOutcome || "To be confirmed"}. Next action: ${data.nextAction || "To be confirmed"}.`.replace(/\s+/g, " ").trim();
}

export function generateTeamLeaderReport(data: AssessmentData): string {
  const name = data.colleagueName || "[Colleague Name]";
  const tl = data.teamLeaderName || "[Team Leader]";
  const process = data.processAssessed || "[Process Assessed]";
  const assessor = data.assessorName || "[Assessor]";
  const strengths = cleanList(data.strengths);
  const gaps = cleanList(data.gaps);
  const actions = cleanList(data.developmentActions);
  const competent = competentAreas(data);

  const lines: string[] = [];
  lines.push(`Hi ${tl},`);
  lines.push("");
  lines.push(`I've completed assessing ${name} on ${process}.`);
  lines.push("");

  if (competent.length) {
    lines.push(`${name} demonstrated good ${competent.join(", ")} competence during the assessment.`);
    lines.push("");
  }

  if (strengths.length) {
    lines.push("Strengths observed:");
    strengths.forEach((item) => lines.push(`• ${item}`));
    lines.push("");
  }

  if (gaps.length) {
    lines.push("However, the following gaps were identified:");
    lines.push("");
    gaps.forEach((item) => lines.push(`• ${item}`));
    lines.push("");
  }

  if (actions.length) {
    lines.push("I would recommend further support and development in the following areas:");
    lines.push("");
    actions.forEach((item) => lines.push(`• ${item}`));
    lines.push("");
  }

  lines.push(getRecommendationSentence(data));
  lines.push("");
  lines.push("Please let me know if you require any further information.");
  lines.push("");
  lines.push("Kind regards,");
  lines.push("");
  lines.push(assessor);

  return lines.join("\n");
}
