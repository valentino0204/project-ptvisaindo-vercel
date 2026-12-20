import { upload } from "@vercel/blob/client";

export function isVideoMediaUrl(value = "") {
  if (typeof value !== "string" || !value.trim()) return false;
  return (
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(value) ||
    value.startsWith("data:video/") ||
    value.includes("blob.vercel-storage.com")
  );
}

export function isImageMediaUrl(value = "") {
  if (typeof value !== "string" || !value.trim()) return false;
  return (
    /\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(value) ||
    value.startsWith("data:image/") ||
    value.includes("blob.vercel-storage.com")
  );
}

export function getVideoMimeType(url = "") {
  if (/\.webm(\?.*)?$/i.test(url)) return "video/webm";
  if (/\.mov(\?.*)?$/i.test(url)) return "video/quicktime";
  return "video/mp4";
}

export function compressImageToDataUrl(file, maxWidth = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas tidak tersedia di browser."));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca gambar untuk dikompresi."));
    };

    img.src = objectUrl;
  });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Hasil pembacaan file tidak valid."));
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

function sanitizeFileName(name = "upload") {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "upload";
}

/**
 * Helper upload media terpusat untuk seluruh halaman admin.
 * - Video (dan gambar jika preferBlobForImages=true) diunggah langsung ke Vercel Blob
 *   via client upload (/api/blob/upload), melewati batas payload 4.5 MB serverless.
 * - Gambar default dikompresi ke DataURL.
 */
export async function uploadAdminMedia(file, options = {}) {
  const {
    maxImageBytes = 8 * 1024 * 1024,
    maxVideoBytes = 25 * 1024 * 1024,
    maxImageWidth = 1280,
    imageQuality = 0.78,
    preferBlobForImages = false,
  } = options;

  if (!file) {
    throw new Error("File tidak ditemukan.");
  }

  const isVideo =
    file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
  const isImage =
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp|gif)$/i.test(file.name);

  if (!isVideo && !isImage) {
    throw new Error(
      "Format file tidak didukung. Gunakan gambar (JPG/PNG/WebP/GIF) atau video (MP4/WebM/MOV)."
    );
  }

  const maxBytes = isVideo ? maxVideoBytes : maxImageBytes;
  if (file.size <= 0 || file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(
      maxBytes % (1024 * 1024) === 0 ? 0 : 1
    );
    const actualMb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(
      `Ukuran file terlalu besar (${actualMb} MB; maks ${maxMb} MB).`
    );
  }

  if (isVideo || preferBlobForImages) {
    const safeName = sanitizeFileName(file.name);
    const pathname = `media/${Date.now()}-${safeName}`;

    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: "/api/blob/upload",
      contentType: file.type || undefined,
    });

    if (!blob?.url) {
      throw new Error("Gagal mengunggah media ke Blob.");
    }

    return {
      kind: isVideo ? "video" : "image",
      url: blob.url,
      uploaded: true,
    };
  }

  try {
    const dataUrl = await compressImageToDataUrl(
      file,
      maxImageWidth,
      imageQuality
    );
    return {
      kind: "image",
      url: dataUrl,
      compressed: true,
    };
  } catch {
    const dataUrl = await readFileAsDataUrl(file);
    return {
      kind: "image",
      url: dataUrl,
      compressed: false,
    };
}
  }