import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  query: z.string().min(1).max(2000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .max(20)
    .optional(),
});

function localIntent(q: string) {
  const s = q.toLowerCase().trim();
  if (/^(what(\s+is)?\s+the\s+)?time\b|current time/.test(s)) {
    return { intent: "time", response: `It's ${new Date().toLocaleTimeString()}.` };
  }
  if (/^(what(\s+is)?\s+the\s+)?date\b|today'?s date|what day/.test(s)) {
    return {
      intent: "date",
      response: `Today is ${new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.`,
    };
  }
  const open = s.match(/^open\s+(google|youtube|github|twitter|x|gmail|maps|wikipedia)/);
  if (open) {
    const map: Record<string, string> = {
      google: "https://google.com",
      youtube: "https://youtube.com",
      github: "https://github.com",
      twitter: "https://twitter.com",
      x: "https://x.com",
      gmail: "https://mail.google.com",
      maps: "https://maps.google.com",
      wikipedia: "https://wikipedia.org",
    };
    const url = map[open[1]];
    return { intent: "open", response: `Opening ${open[1]}…`, action: { type: "open_url", url } };
  }
  return null;
}

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    const local = localIntent(data.query);
    if (local) return local;

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return { intent: "error", response: "AI gateway is not configured." };
    }

    const messages = [
      {
        role: "system",
        content:
          "You are RAVA, a concise voice assistant. Answer in 1-3 short sentences suitable for being spoken aloud. Avoid markdown, lists, or code blocks.",
      },
      ...(data.history ?? []),
      { role: "user", content: data.query },
    ];

    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model: "google/gemini-2.5-flash", messages }),
      });
      if (res.status === 429) return { intent: "error", response: "Rate limit reached. Try again soon." };
      if (res.status === 402) return { intent: "error", response: "AI credits exhausted. Add credits in Settings." };
      if (!res.ok) {
        const t = await res.text();
        console.error("AI error", res.status, t);
        return { intent: "error", response: "Sorry, I couldn't fetch an answer." };
      }
      const json = await res.json();
      const content: string = json?.choices?.[0]?.message?.content?.trim() || "I'm not sure.";
      return { intent: "answer", response: content };
    } catch (e) {
      console.error(e);
      return { intent: "error", response: "Network error reaching the assistant." };
    }
  });