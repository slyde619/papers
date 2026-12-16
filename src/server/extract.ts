import { z } from "zod";
import { extractSchema, type Extracted } from "@/lib/extract-schema";

const BASE_URL = () => (process.env.EXTRACT_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
const MODEL = () => process.env.EXTRACT_MODEL ?? "gpt-4o-mini";

export const extractConfigured = () => Boolean(process.env.EXTRACT_API_KEY ?? process.env.OPENAI_API_KEY);

function prompt() {
  const schema = JSON.stringify(z.toJSONSchema(extractSchema));
  return [
    "You read purchase receipts and invoices from photos.",
    "Return only a JSON object that matches this JSON Schema:",
    schema,
    "Rules: prices are in major currency units (e.g. 3.50, not 350).",
    "Do not include subtotal, tax, discount, change or payment lines in items.",
    "If a value is unreadable or missing, use null for nullable fields, the empty string for merchant, and add a short note to unreadable.",
    "If the image is not a receipt, set isReceipt to false and leave the other fields empty.",
  ].join("\n");
}

export async function extractReceipt(image: string): Promise<Extracted> {
  const apiKey = process.env.EXTRACT_API_KEY ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("not_configured");

  const res = await fetch(`${BASE_URL()}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL(),
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: prompt() },
        {
          role: "user",
          content: [
            { type: "text", text: "Read this receipt." },
            { type: "image_url", image_url: { url: image } },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!res.ok) {
    console.error(`[papers] extract provider failed: ${res.status} ${await res.text().catch(() => "")}`);
    throw new Error("provider_failed");
  }

  const payload = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new Error("provider_failed");

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("provider_failed");
  }
  const validated = extractSchema.safeParse(parsed);
  if (!validated.success) throw new Error("provider_failed");
  return validated.data;
}
