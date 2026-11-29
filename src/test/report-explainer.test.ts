import { describe, expect, it } from "vitest";
import { explainReportText } from "../lib/report-explainer";

describe("explainReportText", () => {
  it("finds medical terms and includes their surrounding wording", () => {
    const highlights = explainReportText("Impression: no evidence of a mass or edema.");

    expect(highlights.map(({ term }) => term)).toEqual(["mass", "edema", "impression"]);
    expect(highlights[0]?.context).toContain("no evidence of a mass");
  });

  it("does not claim that a report is normal when no glossary terms are found", () => {
    expect(explainReportText("Study reviewed.")).toEqual([]);
    expect(explainReportText("   ")).toEqual([]);
  });
});
