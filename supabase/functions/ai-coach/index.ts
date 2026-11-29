import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: Record<string, string>) {
  return Response.json(body, { status, headers: { ...cors, "Cache-Control": "no-store" } });
}

type Message = { role: "user" | "assistant"; content: string };

function validMessage(value: unknown, index: number): value is Message {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Partial<Message>;
  const role = index % 2 === 0 ? "user" : "assistant";
  return message.role === role && typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= (role === "user" ? 2000 : 4000);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return json(401, { error: "Sign in required" });

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  const model = Deno.env.get("OPENAI_MODEL") || "gpt-4.1-mini";
  if (!url || !anonKey || !apiKey) return json(503, { error: "Coach is unavailable" });

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return json(401, { error: "Sign in required" });

    let input: unknown;
    try {
      const raw = await request.text();
      if (raw.length > 24000) return json(413, { error: "Message is too large" });
      input = JSON.parse(raw);
    } catch {
      return json(400, { error: "Invalid message" });
    }

    if (typeof input !== "object" || input === null) {
      return json(400, { error: "Invalid message" });
    }

    const { question, history } = input as { question?: unknown; history?: unknown };
    if (typeof question !== "string" || !question.trim() || question.length > 2000 ||
      !Array.isArray(history) || history.length > 6 || history.length % 2 !== 0 ||
      !history.every(validMessage)) {
      return json(400, { error: "Invalid question or conversation" });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model,
        max_completion_tokens: 600,
        store: false,
        messages: [
          {
            role: "system",
            content: "You are the Body Mode fitness coach. Answer in the user's language. Give concise general fitness and nutrition guidance. Avoid diagnosis, treatment, extreme diets, or unsafe training advice. Suggest a qualified professional for medical or injury concerns.",
          },
          ...history,
          { role: "user", content: question.trim() },
        ],
      }),
    });

    if (!upstream.ok) {
      console.error("Coach provider status:", upstream.status);
      return json(502, { error: "Coach could not reply" });
    }

    const result = await upstream.json();
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return json(502, { error: "Coach could not reply" });
    }
    return json(200, { reply: reply.trim().slice(0, 4000) });
  } catch {
    return json(502, { error: "Coach could not reply" });
  }
});
