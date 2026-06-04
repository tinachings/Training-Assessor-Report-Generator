import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import { AssessmentData, competencyAreas } from "@/types/assessment";
import { cleanList } from "./report";

const border = { style: BorderStyle.SINGLE, size: 1, color: "D1D5DB" };

function text(value: string, bold = false): Paragraph {
  return new Paragraph({ children: [new TextRun({ text: value || "N/A", bold })] });
}

function heading(value: string): Paragraph {
  return new Paragraph({
    text: value,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
  });
}

function detailRow(label: string, value: string): TableRow {
  return new TableRow({
    children: [
      new TableCell({ children: [text(label, true)], width: { size: 35, type: WidthType.PERCENTAGE }, borders: { top: border, bottom: border, left: border, right: border } }),
      new TableCell({ children: [text(value)], width: { size: 65, type: WidthType.PERCENTAGE }, borders: { top: border, bottom: border, left: border, right: border } }),
    ],
  });
}

function bulletList(items: string[], fallback: string): Paragraph[] {
  const cleaned = cleanList(items);
  const source = cleaned.length ? cleaned : [fallback];
  return source.map((item) => new Paragraph({ text: item, bullet: { level: 0 }, spacing: { after: 60 } }));
}

export async function downloadCompetencyRecord(data: AssessmentData): Promise<void> {
  const detailsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      detailRow("Colleague Name", data.colleagueName),
      detailRow("Department", data.department),
      detailRow("Process Assessed", data.processAssessed),
      detailRow("Assessment Type", data.assessmentType),
      detailRow("Assessment Date", data.assessmentDate),
      detailRow("Assessor", data.assessorName),
      detailRow("Team Leader", data.teamLeaderName),
    ],
  });

  const competencyTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({ children: [text("Competency Area", true)], borders: { top: border, bottom: border, left: border, right: border } }),
          new TableCell({ children: [text("Outcome", true)], borders: { top: border, bottom: border, left: border, right: border } }),
        ],
      }),
      ...competencyAreas.map((area) =>
        new TableRow({
          children: [
            new TableCell({ children: [text(area)], borders: { top: border, bottom: border, left: border, right: border } }),
            new TableCell({ children: [text(data.competencies[area])], borders: { top: border, bottom: border, left: border, right: border } }),
          ],
        })
      ),
    ],
  });

  const doc = new Document({
    styles: {
      default: { document: { run: { font: "Aptos", size: 22 } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", run: { size: 34, bold: true } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", run: { size: 25, bold: true } },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 900, right: 900, bottom: 900, left: 900 } } },
        children: [
          new Paragraph({
            text: "COMPETENCY ASSESSMENT RECORD",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
          }),
          new Paragraph({
            text: "Manufacturing Competency Assessment Record",
            alignment: AlignmentType.CENTER,
            spacing: { after: 280 },
          }),
          heading("Assessment Details"),
          detailsTable,
          heading("Competency Evaluation"),
          competencyTable,
          heading("Strengths Observed"),
          ...bulletList(data.strengths, "No strengths recorded."),
          heading("Gaps Identified"),
          ...bulletList(data.gaps, "No significant competency gaps identified."),
          heading("Development Actions Required"),
          ...bulletList(data.developmentActions, "No development actions required."),
          heading("Assessment Outcome & Next Steps"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              detailRow("Assessment Outcome", data.assessmentOutcome),
              detailRow("Next Action", data.nextAction),
              detailRow("Target Completion Date", data.targetCompletionDate),
            ],
          }),
          heading("Assessment Summary"),
          new Paragraph({ text: data.assessmentSummary || "N/A", spacing: { after: 280 } }),
          new Paragraph({ children: [new TextRun({ text: "Assessor Signature:  ______________________________", bold: true })], spacing: { before: 260, after: 180 } }),
          new Paragraph({ children: [new TextRun({ text: "Date:  ______________________________", bold: true })] }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (data.colleagueName || "Competency_Assessment_Record").replace(/[^a-z0-9]+/gi, "_");
  saveAs(blob, `Competency_Assessment_Record_${safeName}.docx`);
}
