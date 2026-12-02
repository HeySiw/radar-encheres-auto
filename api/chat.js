// Fonction Vercel : relaie la discussion vers l'API Claude.
// Variables d'environnement à définir dans Vercel (jamais dans le code) :
//   ANTHROPIC_API_KEY  clé API Anthropic
//   APP_CODE           code d'accès demandé par l'app avant de discuter
import { readFile } from "node:fs/promises";
import path from "node:path";

const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";

async function latestReport() {
  const dir = path.join(process.cwd(), "data", "reports");
  const idx = JSON.parse(await readFile(path.join(dir, "index.json"), "utf8"));
  const ids = (idx.reports || []).slice().sort().reverse();
  if (!ids.length) return null;
  return JSON.parse(await readFile(path.join(dir, ids[0] + ".json"), "utf8"));
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  // Sans clé ni code configurés dans Vercel, l'app passe en mode direct (clé saisie sur le téléphone).
  if (!process.env.ANTHROPIC_API_KEY || !process.env.APP_CODE) return res.status(404).json({ error: "disabled" });
  if (req.headers["x-app-code"] !== process.env.APP_CODE) return res.status(401).json({ error: "bad_code" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  let turns = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
  turns = turns
    .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 20000) }));
  if (!turns.length || turns[turns.length - 1].role !== "user") return res.status(400).json({ error: "bad_request" });

  // Photo jointe à la dernière question (JPEG en base64, taille limitée).
  if (typeof body.image === "string" && body.image.length < 1_500_000) {
    const last = turns[turns.length - 1];
    turns[turns.length - 1] = {
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: body.image } },
        { type: "text", text: last.content },
      ],
    };
  }

  const report = await latestReport().catch(() => null);
  const system = `Tu es l'assistant d'un acheteur qui achète des voitures d'occasion aux enchères Interenchères pour les réparer et les revendre partout en France. Réponds en français, de façon concise et concrète, en tutoyant. Ne propose jamais d'enchérir à sa place.` +
    (report ? `\nDernier rapport connu côté serveur (${report.date}) : ${JSON.stringify((report.cars || []).map(({ photo, ...c }) => c))}` : "");

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1500, system, messages: turns }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j?.error?.type || "api_error" });
    const text = (j.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "network" });
  }
}
