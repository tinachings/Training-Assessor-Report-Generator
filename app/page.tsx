"use client";

import { useEffect, useMemo, useState } from "react";
import { AssessmentData, competencyAreas, emptyAssessmentData, AssessmentType, OverallOutcome } from "@/types/assessment";
import { generateAssessmentSummary, generateTeamLeaderReport, hasSafetyDevelopmentRequired, outcomeIsBlockedBySafety } from "@/lib/report";
import { downloadCompetencyRecord } from "@/lib/docx";

const steps = [
  "Assessment Details",
  "Competency Evaluation",
  "Strengths Observed",
  "Gaps Identified",
  "Development Actions",
  "Outcome & Next Action",
  "Assessment Summary",
  "Preview & Generate",
];

const storageKey = "training-assessor-report-generator-v1";

export default function Home() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<AssessmentData>(emptyAssessmentData);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setData(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data]);

  const report = useMemo(() => generateTeamLeaderReport(data), [data]);
  const progress = Math.round(((step + 1) / steps.length) * 100);

  function update<K extends keyof AssessmentData>(key: K, value: AssessmentData[K]) {
    setData((current) => ({ ...current, [key]: value }));
  }

  function updateList(key: "strengths" | "gaps" | "developmentActions", index: number, value: string) {
    setData((current) => ({ ...current, [key]: current[key].map((item, i) => (i === index ? value : item)) }));
  }

  function addLine(key: "strengths" | "gaps" | "developmentActions") {
    setData((current) => ({ ...current, [key]: [...current[key], ""] }));
  }

  function removeLine(key: "strengths" | "gaps" | "developmentActions", index: number) {
    setData((current) => ({ ...current, [key]: current[key].filter((_, i) => i !== index) }));
  }

  function validateCurrentStep(): boolean {
    const required: string[] = [];
    if (step === 0) {
      if (!data.teamLeaderName) required.push("Team Leader name is required.");
      if (!data.colleagueName) required.push("Colleague name is required.");
      if (!data.department) required.push("Department is required.");
      if (!data.processAssessed) required.push("Process assessed is required.");
      if (!data.assessmentType) required.push("Assessment type is required.");
      if (!data.assessmentDate) required.push("Assessment date is required.");
      if (!data.assessorName) required.push("Assessor name is required.");
    }
    if (step === 5) {
      if (!data.assessmentOutcome) required.push("Assessment outcome is required.");
      if (!data.nextAction) required.push("Next action is required.");
      if (!data.targetCompletionDate) required.push("Target completion date is required.");
      if (outcomeIsBlockedBySafety(data)) required.push("Safety Competence is Development Required, so the outcome cannot recommend assessment or sign-off.");
    }
    if (step === 6 && !data.assessmentSummary) required.push("Assessment summary is required.");
    setErrors(required);
    return required.length === 0;
  }

  function next() {
    if (!validateCurrentStep()) return;
    if (step === 5 && !data.assessmentSummary) {
      update("assessmentSummary", generateAssessmentSummary(data));
    }
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  function reset() {
    localStorage.removeItem(storageKey);
    setData(emptyAssessmentData);
    setStep(0);
    setErrors([]);
    setCopied(false);
  }

  async function copyReport() {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const outcomeOptions: OverallOutcome[] = data.assessmentType === "Pre-Assessment"
    ? ["Ready for Assessment", "Further Development Required"]
    : ["Competent – Recommend Sign-Off", "Not Yet Competent – Retraining Required"];

  return (
    <main className="min-h-screen px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">MVP</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Training Assessor Report Generator</h1>
          <p className="mt-2 text-sm text-slate-600">Generate a copy-ready Team Leader report and a downloadable competency record.</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Step {step + 1} of {steps.length}: {steps[step]}</p>
        </header>

        {errors.length > 0 && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errors.map((error) => <p key={error}>• {error}</p>)}
          </div>
        )}

        {hasSafetyDevelopmentRequired(data) && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            H&amp;S warning: Safety Competence is marked Development Required. H&amp;S violations normally result in assessment failure and should prevent a competent/sign-off outcome.
          </div>
        )}

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-semibold">{steps[step]}</h2>

          {step === 0 && <AssessmentDetails data={data} update={update} />}
          {step === 1 && <CompetencyEvaluation data={data} setData={setData} />}
          {step === 2 && <BulletEditor title="Strength" items={data.strengths} onChange={(i, v) => updateList("strengths", i, v)} onAdd={() => addLine("strengths")} onRemove={(i) => removeLine("strengths", i)} />}
          {step === 3 && <BulletEditor title="Gap" items={data.gaps} onChange={(i, v) => updateList("gaps", i, v)} onAdd={() => addLine("gaps")} onRemove={(i) => removeLine("gaps", i)} helper="Leave blank to use: No significant competency gaps identified." />}
          {step === 4 && <BulletEditor title="Development action" items={data.developmentActions} onChange={(i, v) => updateList("developmentActions", i, v)} onAdd={() => addLine("developmentActions")} onRemove={(i) => removeLine("developmentActions", i)} helper="Leave blank to use: No development actions required." />}
          {step === 5 && <OutcomeStep data={data} update={update} outcomeOptions={outcomeOptions} />}
          {step === 6 && (
            <div>
              <button className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium" onClick={() => update("assessmentSummary", generateAssessmentSummary(data))}>Regenerate draft summary</button>
              <textarea className="min-h-52 w-full rounded-xl border border-slate-300 p-3" value={data.assessmentSummary} onChange={(e) => update("assessmentSummary", e.target.value)} />
            </div>
          )}
          {step === 7 && (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 font-semibold">Team Leader Report Preview</h3>
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200">{report}</pre>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <button className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white" onClick={copyReport}>{copied ? "Copied" : "Copy TL Report"}</button>
                <button className="rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white" onClick={() => downloadCompetencyRecord(data)}>Download Competency Assessment Record</button>
                <button className="rounded-xl bg-slate-100 px-4 py-3 font-semibold" onClick={reset}>Reset Form</button>
              </div>
            </div>
          )}
        </section>

        <nav className="mt-5 flex items-center justify-between gap-3">
          <button className="rounded-xl bg-white px-4 py-3 font-semibold shadow-sm ring-1 ring-slate-200 disabled:opacity-40" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>Back</button>
          {step < steps.length - 1 && <button className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white" onClick={next}>Next</button>}
        </nav>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>{children}</label>;
}

function inputClass() { return "w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"; }

function AssessmentDetails({ data, update }: { data: AssessmentData; update: <K extends keyof AssessmentData>(key: K, value: AssessmentData[K]) => void }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    <Field label="Team Leader name"><input className={inputClass()} value={data.teamLeaderName} onChange={(e) => update("teamLeaderName", e.target.value)} /></Field>
    <Field label="Colleague name"><input className={inputClass()} value={data.colleagueName} onChange={(e) => update("colleagueName", e.target.value)} /></Field>
    <Field label="Department"><input className={inputClass()} value={data.department} onChange={(e) => update("department", e.target.value)} /></Field>
    <Field label="Process assessed"><input className={inputClass()} value={data.processAssessed} onChange={(e) => update("processAssessed", e.target.value)} /></Field>
    <Field label="Assessment type"><select className={inputClass()} value={data.assessmentType} onChange={(e) => update("assessmentType", e.target.value as AssessmentType)}><option value="">Select...</option><option>Pre-Assessment</option><option>Assessment</option></select></Field>
    <Field label="Assessment date"><input type="date" className={inputClass()} value={data.assessmentDate} onChange={(e) => update("assessmentDate", e.target.value)} /></Field>
    <Field label="Assessor name"><input className={inputClass()} value={data.assessorName} onChange={(e) => update("assessorName", e.target.value)} /></Field>
  </div>;
}

function CompetencyEvaluation({ data, setData }: { data: AssessmentData; setData: React.Dispatch<React.SetStateAction<AssessmentData>> }) {
  return <div className="space-y-4">
    {competencyAreas.map((area) => <Field key={area} label={area}><select className={inputClass()} value={data.competencies[area]} onChange={(e) => setData((current) => ({ ...current, competencies: { ...current.competencies, [area]: e.target.value as AssessmentData["competencies"][typeof area] } }))}><option>Competent</option><option>Development Required</option><option>Not Observed</option></select></Field>)}
  </div>;
}

function BulletEditor({ title, items, onChange, onAdd, onRemove, helper }: { title: string; items: string[]; onChange: (index: number, value: string) => void; onAdd: () => void; onRemove: (index: number) => void; helper?: string }) {
  return <div className="space-y-3">
    {helper && <p className="text-sm text-slate-500">{helper}</p>}
    {items.map((item, index) => <div key={index} className="flex gap-2"><input className={inputClass()} placeholder={`${title} ${index + 1}`} value={item} onChange={(e) => onChange(index, e.target.value)} /><button className="rounded-xl bg-slate-100 px-3 font-semibold" onClick={() => onRemove(index)} type="button">Remove</button></div>)}
    <button className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white" onClick={onAdd} type="button">Add {title}</button>
  </div>;
}

function OutcomeStep({ data, update, outcomeOptions }: { data: AssessmentData; update: <K extends keyof AssessmentData>(key: K, value: AssessmentData[K]) => void; outcomeOptions: OverallOutcome[] }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    <Field label="Assessment outcome"><select className={inputClass()} value={data.assessmentOutcome} onChange={(e) => update("assessmentOutcome", e.target.value as OverallOutcome)}><option value="">Select...</option>{outcomeOptions.map((option) => <option key={option}>{option}</option>)}</select></Field>
    <Field label="Next action"><select className={inputClass()} value={data.nextAction} onChange={(e) => update("nextAction", e.target.value as AssessmentData["nextAction"])}><option value="">Select...</option><option>Proceed to Assessment</option><option>Continue Development</option><option>Retraining Required</option><option>Recommend Sign-Off</option></select></Field>
    <Field label="Target completion date"><input type="date" className={inputClass()} value={data.targetCompletionDate} onChange={(e) => update("targetCompletionDate", e.target.value)} /></Field>
  </div>;
}
