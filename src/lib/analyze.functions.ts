import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  image: z
    .string()
    .regex(/^data:image\/(png|jpe?g|webp);base64,/)
    .max(8_000_000),
});

const AnalysisSchema = z.object({
  isBrainScan: z.boolean(),
  tumorDetected: z.enum(["yes", "no", "uncertain"]),
  confidence: z.number().min(0).max(100),
  tumorType: z.string(),
  location: z.string(),
  summary: z.string(),
  findings: z.array(z.string()),
  nextSteps: z.array(z.string()),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

export const analyzeReport = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<{ result?: Analysis; error?: string }> => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const res = await generateResponse({
        model: "openai/gpt-5.4-mini",
        instructions:
          "You are an educational assistant for a college project, not a medical professional. Review the uploaded brain scan or report and summarize only what is visibly stated or apparent. Never diagnose or claim to confirm a tumor. Be conservative and state uncertainty; recommend review by a qualified radiologist. If this is not a brain scan or report, set isBrainScan false and tumorDetected 'uncertain'. Confidence is 0-100 and indicates confidence in this limited educational assessment, not diagnostic accuracy. Use 'N/A' for tumorType/location when no tumor is indicated.",
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: "Analyze this brain report/scan." },
              { type: "input_image", image_url: data.image, detail: "auto" },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "analysis",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: [
                "isBrainScan",
                "tumorDetected",
                "confidence",
                "tumorType",
                "location",
                "summary",
                "findings",
                "nextSteps",
              ],
              properties: {
                isBrainScan: { type: "boolean" },
                tumorDetected: { type: "string", enum: ["yes", "no", "uncertain"] },
                confidence: { type: "number" },
                tumorType: { type: "string" },
                location: { type: "string" },
                summary: { type: "string" },
                findings: { type: "array", items: { type: "string" } },
                nextSteps: { type: "array", items: { type: "string" } },
              },
            },
          },
        },
      });
      let text = "";
      for (const item of res.output ?? []) {
        if (item.type === "message") {
          for (const c of item.content) if (c.type === "output_text") text += c.text;
        }
      }
      let output: unknown;
      try {
        output = JSON.parse(text);
      } catch (error) {
        console.error("AI Gateway returned invalid JSON", error);
        return { error: "The AI returned an unreadable result. Please try again." };
      }

      const parsed = AnalysisSchema.safeParse(output);
      if (!parsed.success) {
        console.error("AI Gateway returned an invalid analysis response", parsed.error);
        return { error: "The AI returned an unreadable result. Please try again." };
      }
      return { result: parsed.data };
    } catch (e) {
      console.error(e);
      if (e instanceof GatewayError && e.name === "ConfigurationError") {
        return {
          error:
            "AI is not configured on the server. Set LOVABLE_API_KEY in the server environment and restart the app.",
        };
      }
      if (e instanceof GatewayError && (e.httpStatus === 401 || e.httpStatus === 403)) {
        return {
          error:
            "The AI server key is invalid or does not have permission. Check the server configuration.",
        };
      }
      if (e instanceof GatewayError && e.httpStatus === 402)
        return { error: "AI credits are used up. Please add credits and try again." };
      if (e instanceof GatewayError && e.httpStatus === 429)
        return { error: "Too many requests. Please wait a moment and try again." };
      return { error: "Could not analyze this file. Please try another image." };
    }
  });
