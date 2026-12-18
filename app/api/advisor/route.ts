import {
  advisorChoices, advisorInstructions, advisorMaxLength, advisorReply, parseAdvisorChoice,
} from "@/lib/advisor";

const timeoutMs = 12_000;
const defaultModel = "gemini-3.5-flash-lite";

function error(code: string, status: number) {
  return Response.json({ error: code }, { status });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query || query.length > advisorMaxLength) return error("invalid", 400);

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || defaultModel;
  if (!apiKey || !/^gemini-[a-z0-9.-]+$/.test(model)) return error("unavailable", 503);

  const deadline = AbortSignal.timeout(timeoutMs);
  const signal = AbortSignal.any([request.signal, deadline]);
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: advisorInstructions }] },
    contents: [{ role: "user", parts: [{ text: query }] }],
    generationConfig: {
      maxOutputTokens: 512,
      responseMimeType: "application/json",
      responseSchema: { type: "OBJECT", properties: { choice: { type: "STRING", enum: advisorChoices } }, required: ["choice"] },
    },
  });

  for (let attempt = 0; attempt < 2 && !signal.aborted; attempt += 1) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        redirect: "error",
        signal,
        body: payload,
      });
      if (response.status === 429) return error("unavailable", 429);
      if (!response.ok && response.status < 500) return error("unavailable", 502);
      if (!response.ok) continue;

      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.find(
        (part: { text?: string; thought?: boolean }) => typeof part.text === "string" && !part.thought,
      )?.text;
      const choice = typeof text === "string" ? parseAdvisorChoice(text) : undefined;
      if (choice) {
        const version = result.modelVersion;
        const totalTokens = result.usageMetadata?.totalTokenCount;
        return Response.json({
          ...advisorReply(choice),
          model: typeof version === "string" && /^gemini-[a-z0-9.-]+$/.test(version) ? version : model,
          totalTokens: Number.isSafeInteger(totalTokens) && totalTokens >= 0 ? totalTokens : null,
        });
      }
    } catch {
      // Allow one retry within the original deadline. Provider details stay private.
    }
  }
  return deadline.aborted ? error("timeout", 504) : error("unavailable", 502);
}
