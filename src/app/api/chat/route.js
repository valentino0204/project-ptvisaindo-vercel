import { NextResponse } from "next/server";
import { buildCompanyKnowledgeText } from "@/data/company";
import { DEFAULT_SITE_DATA } from "@/data/siteStore";

const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_CHAT_MODEL = "nvidia/nemotron-3.5-super-vl:free";
const MAX_HISTORY_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1500;
const DEFAULT_MAX_TOKENS = 1500;

function formatActiveList(items = [], fallbackText) {
  const activeItems = items.filter((item) => item && item.is_active !== false);
  if (activeItems.length === 0) return fallbackText;

  return activeItems
    .map((item) => `- ${item.title}: ${item.description}`)
    .join("\n");
}

function buildSystemPrompt() {
  const baseKnowledge = buildCompanyKnowledgeText();
  const servicesText = formatActiveList(
    DEFAULT_SITE_DATA.services,
    "- Perdagangan batu bara dan koordinasi logistik."
  );
  const productsText = formatActiveList(
    DEFAULT_SITE_DATA.products,
    "- Sesuai spesifikasi kebutuhan mitra."
  );

  return [
    baseKnowledge,
    "",
    "Layanan Utama PT Visa Indo:",
    servicesText,
    "",
    "Produk & Komoditas:",
    productsText,
  ].join("\n");
}

function sanitizeMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];

  return rawMessages
    .filter(
      (msg) =>
        msg &&
        (msg.role === "user" || msg.role === "assistant") &&
        typeof msg.content === "string" &&
        msg.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((msg) => ({
      role: msg.role,
      content: msg.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));
}

function extractReplyContent(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string" && content.trim().length > 0) {
    return content.trim();
  }
  return "Maaf, saya belum dapat memproses pertanyaan tersebut saat ini.";
}

export async function POST(req) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY belum diatur di .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);
    const messages = sanitizeMessages(body?.messages);

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const model = process.env.OPENROUTER_MODEL || DEFAULT_CHAT_MODEL;
    const response = await fetch(OPENROUTER_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "PT Visa Indo AI Assistant",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: buildSystemPrompt() }, ...messages],
        temperature: 0.6,
        max_tokens: DEFAULT_MAX_TOKENS,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Gagal terhubung ke OpenRouter" },
        { status: response.status }
      );
    }

    return NextResponse.json({ reply: extractReplyContent(data) });
  } catch (error) {
    return NextResponse.json(
      { error: `Terjadi kesalahan pada server AI: ${error.message}` },
      { status: 500 }
    );
  }
}