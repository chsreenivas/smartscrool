// Groq chat completions (OpenAI-compatible). Key stays server-side.
export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_MODEL = "llama-3.3-70b-versatile";

export class GroqError extends Error {
  constructor(public httpStatus: number, message: string) { super(message); }
}

export function groqKey(): string {
  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) throw new Error("GROQ_API_KEY is not configured");
  return key;
}

export async function groqChat(body: Record<string, unknown>): Promise<any> {
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${groqKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: GROQ_MODEL, ...body }),
  });
  if (!res.ok) throw new GroqError(res.status, `Groq ${res.status}: ${await res.text()}`);
  return res.json();
}
