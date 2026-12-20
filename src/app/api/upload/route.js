import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "File tidak ditemukan." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file tidak valid (maksimal 25 MB)." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Tipe file tidak diizinkan. Gunakan gambar atau video MP4/WebM/MOV.",
        },
        { status: 400 }
      );
    }

    const safeName = (file.name || "upload")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-80);
    const objectKey = `media/${Date.now()}-${safeName}`;

    // Fallback khusus development lokal jika token Vercel Blob belum diset
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      if (process.env.VERCEL) {
        return NextResponse.json(
          {
            error:
              "BLOB_READ_WRITE_TOKEN belum dikonfigurasi di environment Vercel.",
          },
          { status: 500 }
        );
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      const fileName = `${Date.now()}-${safeName}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, fileName), buffer);

      return NextResponse.json({ url: `/uploads/${fileName}` });
    }

    const blob = await put(objectKey, file, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: true,
    });

    return NextResponse.json({ url: blob.url });
  } catch (err) {
    console.error("[POST /api/upload] error:", err);
    return NextResponse.json(
      { error: err?.message || "Gagal mengunggah file." },
      { status: 500 }
    );
  }
}