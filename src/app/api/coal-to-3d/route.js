import { NextResponse } from "next/server";

// Ubah ke true jika ingin kembali ke mode demo lokal
const DEMO_MODE = true;
const DEMO_MODEL_URL = "/models/coal-sample.glb";
const TRIPO_BASE = "https://api.tripo3d.ai/v2/openapi";

async function safeJson(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {
      code: -1,
      message: `Respons bukan JSON (${res.status}): ${text.slice(0, 120)}`,
    };
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Foto batu bara wajib diunggah." },
        { status: 400 }
      );
    }

    // MODE DEMO LOKAL / VERCEL
    if (DEMO_MODE) {
      return NextResponse.json({
        success: true,
        demo: true,
        taskId: `demo-${Date.now()}`,
      });
    }

    // MODE LIVE TRIPO3D
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "TRIPO_API_KEY belum diset di file .env.local." },
        { status: 500 }
      );
    }

    // 1. Upload foto ke Tripo3D
    const uploadForm = new FormData();
    uploadForm.append("file", file, file.name || "coal.jpg");

    const uploadRes = await fetch(`${TRIPO_BASE}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: uploadForm,
    });

    const uploadJson = await safeJson(uploadRes);
    if (!uploadRes.ok || uploadJson.code !== 0) {
      console.error("Tripo3D upload error:", uploadJson);
      return NextResponse.json(
        { error: uploadJson.message || "Gagal mengunggah foto ke Tripo3D." },
        { status: 500 }
      );
    }

    // 2. Buat task image-to-3D
    const imageToken = uploadJson.data?.image_token;
    const fileType = (file.type?.split("/")[1] || "jpg").replace("jpeg", "jpg");

    const taskRes = await fetch(`${TRIPO_BASE}/task`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "image_to_model",
        file: { type: fileType, file_token: imageToken },
      }),
    });

    const taskJson = await safeJson(taskRes);
    if (!taskRes.ok || taskJson.code !== 0) {
      console.error("Tripo3D task error:", taskJson);
      return NextResponse.json(
        { error: taskJson.message || "Gagal membuat task 3D di Tripo3D." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      taskId: taskJson.data?.task_id,
    });
  } catch (err) {
    console.error("POST /api/coal-to-3d error:", err);
    return NextResponse.json(
      { error: err?.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json(
        { error: "Parameter taskId wajib ada." },
        { status: 400 }
      );
    }

    // RESPON SIMULASI MODE DEMO
    if (DEMO_MODE || taskId.startsWith("demo-")) {
      const createdAt = Number(taskId.replace("demo-", "")) || Date.now();
      const elapsedSec = (Date.now() - createdAt) / 1000;

      if (elapsedSec < 2.5) {
        return NextResponse.json({ status: "running", progress: 45, modelUrl: "" });
      }
      if (elapsedSec < 5) {
        return NextResponse.json({ status: "running", progress: 80, modelUrl: "" });
      }
      return NextResponse.json({
        status: "success",
        progress: 100,
        modelUrl: DEMO_MODEL_URL,
      });
    }

    // CEK STATUS LIVE TRIPO3D
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "TRIPO_API_KEY belum diset di file .env.local." },
        { status: 500 }
      );
    }

    const res = await fetch(`${TRIPO_BASE}/task/${taskId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    const json = await safeJson(res);
    if (!res.ok || json.code !== 0) {
      console.error("Tripo3D status error:", json);
      return NextResponse.json(
        { error: json.message || "Gagal mengecek status task." },
        { status: 500 }
      );
    }

    const data = json.data || {};
    return NextResponse.json({
      status: data.status,
      progress: data.progress ?? 0,
      modelUrl: data.output?.pbr_model || data.output?.model || "",
    });
  } catch (err) {
    console.error("GET /api/coal-to-3d error:", err);
    return NextResponse.json(
      { error: err?.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}