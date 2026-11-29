export type ReportHighlight = {
  term: string;
  explanation: string;
  context: string;
};

const glossary = [
  {
    term: "glioma",
    expression: /\bglioma(?:s)?\b/i,
    explanation: "A broad name for tumors that arise from glial cells in the brain or spinal cord.",
  },
  {
    term: "meningioma",
    expression: /\bmeningioma(?:s)?\b/i,
    explanation:
      "A growth arising from the membranes surrounding the brain or spinal cord; its significance varies.",
  },
  {
    term: "metastasis",
    expression: /\bmetasta(?:sis|ses|tic)\b/i,
    explanation: "Describes cancer that has spread from another part of the body.",
  },
  {
    term: "mass",
    expression: /\bmass(?:es)?\b/i,
    explanation:
      "A general term for a space-occupying area; the word alone does not identify its cause.",
  },
  {
    term: "lesion",
    expression: /\blesion(?:s)?\b/i,
    explanation:
      "A general term for an area of changed or damaged tissue; it can have many causes.",
  },
  {
    term: "edema",
    expression: /\bedema\b/i,
    explanation: "Swelling caused by excess fluid in tissue.",
  },
  {
    term: "enhancement",
    expression: /\benhancement\b/i,
    explanation:
      "An area that appears brighter after contrast material; interpretation depends on the scan and context.",
  },
  {
    term: "contrast",
    expression: /\bcontrast(?:-enhanced)?\b/i,
    explanation:
      "A substance sometimes used during imaging to make certain structures easier to see.",
  },
  {
    term: "no acute intracranial",
    expression: /\bno acute intracranial\b/i,
    explanation:
      "A phrase commonly used to say that no recent or urgent abnormality inside the skull was identified.",
  },
  {
    term: "impression",
    expression: /\bimpression\b/i,
    explanation: "The radiologist's summary of the important observations in the report.",
  },
] as const;

export function explainReportText(text: string): ReportHighlight[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  return glossary.flatMap(({ term, expression, explanation }) => {
    const match = expression.exec(trimmed);
    if (!match || match.index === undefined) return [];
    const start = Math.max(0, match.index - 65);
    const end = Math.min(trimmed.length, match.index + match[0].length + 65);
    const context = trimmed.slice(start, end).replace(/\s+/g, " ").trim();

    return [{ term, explanation, context }];
  });
}
