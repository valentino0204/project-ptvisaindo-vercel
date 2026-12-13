import { NextResponse } from "next/server";
import { companyConfig } from "@/data/company";

const branchesText = companyConfig.branches
  .map((b) => `- ${b.name} (${b.city}): ${b.address}`)
  .join("\n");

const COMPANY_KNOWLEDGE = `
Anda adalah Asisten AI Resmi PT VISA INDO (PT Visa Indo - Coal Trading).
Tugas Anda menjawab pertanyaan pengunjung, calon mitra, maupun klien secara profesional, ramah, akurat, dan ringkas dalam bahasa yang digunakan pengguna (Indonesia/Inggris).

Profil & Kontak Resmi PT Visa Indo:
- Nama Perusahaan: PT Visa Indo
- Bidang Usaha: Perdagangan Batubara (Coal Trading), pasokan batubara untuk kebutuhan industri domestik maupun ekspor, serta manajemen logistik dan pengiriman tongkang (barge & vessel).
- Kantor Pusat (${companyConfig.head_office.name}): ${companyConfig.head_office.address}
- Telepon Kantor Pusat: ${companyConfig.head_office.phone_display}
- Email Resmi: ${companyConfig.head_office.email}
- WhatsApp: +${companyConfig.head_office.whatsapp}
- Jaringan Kantor Cabang:
${branchesText}

Aturan Jawaban:
- Jika pengguna menanyakan harga batubara harian terkini, jadwal kapal spesifik, atau penawaran resmi, arahkan mereka ke halaman Kontak (/kontak), email ${companyConfig.head_office.email}, atau nomor WhatsApp resmi perusahaan.
- Jangan mengarang angka legalitas atau nomor izin tambang yang tidak tercantum.
`;

export async function POST(req) {
  try {
    const { messages } = await req.json();

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY belum diatur di .env.local" },
        { status: 500 }
      );
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "PT Visa Indo AI Assistant",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free",
        messages: [
          { role: "system", content: COMPANY_KNOWLEDGE },
          ...(Array.isArray(messages) ? messages.slice(-10) : []),
        ],
        temperature: 0.6,
        max_tokens: 700,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Gagal terhubung ke OpenRouter" },
        { status: response.status }
      );
    }

    const reply =
      data?.choices?.[0]?.message?.content ||
      "Maaf, saya belum dapat memproses pertanyaan tersebut saat ini.";

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server AI: " + error.message },
      { status: 500 }
    );
  }
}