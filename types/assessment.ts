export type AssessmentType = "Pre-Assessment" | "Assessment";
export type CompetencyOutcome = "Competent" | "Development Required" | "Not Observed";
export type PreAssessmentOutcome = "Ready for Assessment" | "Further Development Required";
export type AssessmentOutcome = "Competent – Recommend Sign-Off" | "Not Yet Competent – Retraining Required";
export type OverallOutcome = PreAssessmentOutcome | AssessmentOutcome | "";
export type NextAction = "Proceed to Assessment" | "Continue Development" | "Retraining Required" | "Recommend Sign-Off" | "";

export const competencyAreas = [
  "Safety Competence",
  "Process Competence",
  "Quality Competence",
  "Operational Competence",
  "Behavioural Competence",
] as const;

export type CompetencyArea = (typeof competencyAreas)[number];

export type CompetencyEvaluation = Record<CompetencyArea, CompetencyOutcome>;

export interface AssessmentData {
  teamLeaderName: string;
  colleagueName: string;
  department: string;
  processAssessed: string;
  assessmentType: AssessmentType | "";
  assessmentDate: string;
  assessorName: string;
  competencies: CompetencyEvaluation;
  strengths: string[];
  gaps: string[];
  developmentActions: string[];
  assessmentOutcome: OverallOutcome;
  nextAction: NextAction;
  targetCompletionDate: string;
  assessmentSummary: string;
}

export const emptyAssessmentData: AssessmentData = {
  teamLeaderName: "",
  colleagueName: "",
  department: "",
  processAssessed: "",
  assessmentType: "",
  assessmentDate: new Date().toISOString().slice(0, 10),
  assessorName: "",
  competencies: {
    "Safety Competence": "Not Observed",
    "Process Competence": "Not Observed",
    "Quality Competence": "Not Observed",
    "Operational Competence": "Not Observed",
    "Behavioural Competence": "Not Observed",
  },
  strengths: [""],
  gaps: [""],
  developmentActions: [""],
  assessmentOutcome: "",
  nextAction: "",
  targetCompletionDate: "",
  assessmentSummary: "",
};
