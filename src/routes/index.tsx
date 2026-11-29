import { useState } from "react";
import { createWorker } from "tesseract.js";
import { explainReportText, type ReportHighlight } from "../lib/report-explainer";

type OcrProgress = {
  status: string;
  progress: number;
};

export function Index() {
  const [reportText, setReportText] = useState("");
  const [highlights, setHighlights] = useState<ReportHighlight[] | null>(null);
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);

  async function readReport(file: File | undefined) {
    setError("");
    setHighlights(null);
    setOcrProgress(null);
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      setError("Upload a PNG, JPG or WEBP photo of the written report.");
      return;
    }
    if (file.size > 10_000_000) {
      setError("Image must be under 10 MB.");
      return;
    }

    setIsReading(true);
    let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
    try {
      worker = await createWorker("eng", 1, {
        logger: (message) => {
          setOcrProgress({
            status: message.status,
            progress: message.progress ?? 0,
          });
        },
      });
      const { data } = await worker.recognize(file);
      setReportText(data.text.trim());
      if (!data.text.trim()) {
        setError(
          "No readable report text found. Try a clearer, well-lit photo or paste the report text below.",
        );
      }
    } catch (cause) {
      console.error("Could not read the report image", cause);
      setError(
        "Could not read this image. Check your internet connection and try again, or paste the report text below.",
      );
    } finally {
      await worker?.terminate();
      setIsReading(false);
      setOcrProgress(null);
    }
  }

  function explain() {
    setError("");
    const result = explainReportText(reportText);
    if (result.length === 0) {
      setError("Add report text before highlighting terms.");
      setHighlights(null);
      return;
    }
    setHighlights(result);
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
        <header className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">NeuroScan</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-5xl">
            Brain Report Explainer
          </h1>
          <p className="mt-3 text-muted-foreground">
            Read a photo of a written report or paste its text to find and explain common medical
            terms. No account, API key or payment is needed.
          </p>
        </header>

        <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <label className="block font-medium text-foreground" htmlFor="report-image">
            Optional: choose a photo of the written report
          </label>
          <p className="mt-1 text-sm text-muted-foreground">
            Text recognition runs in your browser. The image is not uploaded to an AI service.
          </p>
          <input
            id="report-image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={isReading}
            className="mt-3 block w-full text-sm text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-primary-foreground"
            onChange={(event) => void readReport(event.target.files?.[0])}
          />
          {isReading && (
            <div className="mt-3" role="status" aria-live="polite">
              <p className="text-sm text-muted-foreground">
                Preparing local text recognition. The first use downloads the OCR engine and English
                language data.
              </p>
              {ocrProgress && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {ocrProgress.status}
                  {ocrProgress.progress > 0 ? ` (${Math.round(ocrProgress.progress * 100)}%)` : ""}
                </p>
              )}
            </div>
          )}

          <label className="mt-6 block font-medium text-foreground" htmlFor="report-text">
            Report text
          </label>
          <textarea
            id="report-text"
            value={reportText}
            onChange={(event) => {
              setReportText(event.target.value);
              setHighlights(null);
            }}
            placeholder="Paste the report text here. You can edit text recognized from a photo."
            rows={10}
            className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            disabled={isReading || !reportText.trim()}
            onClick={explain}
            className="mt-4 w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            Highlight report terms
          </button>
          {error && (
            <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </section>

        {highlights && (
          <section
            className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-8"
            aria-live="polite"
          >
            <h2 className="font-semibold text-foreground">Terms found in the text</h2>
            {highlights.length === 0 ? (
              <p className="mt-2 text-muted-foreground">
                No terms from this small glossary were found. That does not indicate whether a
                report is normal or abnormal.
              </p>
            ) : (
              <ul className="mt-3 space-y-4">
                {highlights.map((highlight) => (
                  <li key={highlight.term} className="rounded-lg bg-muted p-4">
                    <h3 className="font-semibold text-foreground">{highlight.term}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{highlight.explanation}</p>
                    <blockquote className="mt-2 border-l-2 border-primary/40 pl-3 text-sm text-foreground">
                      …{highlight.context}…
                    </blockquote>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-5 text-sm text-muted-foreground">
              This glossary only finds words and describes them in general terms. It does not
              interpret whether a finding is present, absent, or important, and it cannot assess
              MRI/CT image pixels. Ask a qualified clinician to explain the full report.
            </p>
          </section>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Educational project only — not an AI diagnostic tool or medical advice. For medical
          questions, contact your healthcare professional.
        </p>
      </div>
    </main>
  );
}
