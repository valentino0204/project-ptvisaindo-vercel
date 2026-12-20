"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

function emitFlash(type, detail) {
  window.dispatchEvent(
    new CustomEvent(
      type === "error"
        ? "ptvisaindo:flash-error"
        : "ptvisaindo:flash-success",
      { detail }
    )
  );
}

export default function AdminProductsCreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [secondaryDescription, setSecondaryDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleImageFile(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1280,
        imageQuality: 0.78,
      });
      if (result.kind !== "image") {
        throw new Error("Pilih file gambar (JPG, PNG, WEBP, atau GIF).");
      }
      setImage(result.url);
      emitFlash(
        "success",
        result.compressed
          ? "Gambar produk berhasil dikompresi dan siap disimpan."
          : "Gambar produk berhasil dimuat."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses gambar.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      emitFlash("error", "Nama produk wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const existing = Array.isArray(current.products) ? current.products : [];
      const nextId =
        existing.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) +
        1;

      const parsedSort = Number(sortOrder);
      const safeSortOrder = Number.isFinite(parsedSort)
        ? Math.max(0, parsedSort)
        : 0;

      const newProduct = {
        id: nextId,
        title: cleanTitle,
        description: description.trim(),
        secondary_description: secondaryDescription.trim(),
        sort_order: safeSortOrder,
        image,
        is_active: isActive,
      };

      const ok = saveSiteData({
        ...current,
        products: [...existing, newProduct],
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan produk. Kemungkinan ukuran gambar melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Produk baru berhasil ditambahkan.");
      router.push("/admin/products");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah Produk</h3>
          <p className="text-muted mb-0">
            Tambahkan data produk baru PT Visa Indo
          </p>
        </div>
        <Link href="/admin/products" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Nama Produk
              </label>
              <input
                type="text"
                id="title"
                placeholder="Contoh: Metallurgical Coal"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="description" className="form-label">
                Deskripsi Paragraf 1
              </label>
              <textarea
                id="description"
                rows={3}
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="secondary_description" className="form-label">
                Deskripsi Paragraf 2 (Opsional)
              </label>
              <textarea
                id="secondary_description"
                rows={3}
                className="form-control"
                value={secondaryDescription}
                onChange={(e) => setSecondaryDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="sort_order" className="form-label">
                Urutan Tampil
              </label>
              <input
                type="number"
                id="sort_order"
                min={0}
                className="form-control"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="image" className="form-label">
                Gambar Produk (JPG, JPEG, PNG, WEBP — otomatis dikompresi)
              </label>
              <input
                type="file"
                id="image"
                accept=".jpg,.jpeg,.png,.webp,image/*"
                disabled={isUploading || isSaving}
                className="form-control"
                onChange={handleImageFile}
              />
              {isUploading && (
                <div className="form-text text-primary">
                  Memproses dan mengompresi gambar...
                </div>
              )}
              {image && (
                <img
                  src={image}
                  alt="Preview Produk"
                  className="img-thumbnail mt-2"
                  style={{ width: 160, height: 105, objectFit: "cover" }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/tongkang-1.jpg";
                  }}
                />
              )}
            </div>

            <div className="form-check mb-4">
              <input
                type="checkbox"
                id="is_active"
                className="form-check-input"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <label htmlFor="is_active" className="form-check-label">
                Tampilkan di Website
              </label>
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUploading || isSaving}
              >
                <i className="bi bi-check-lg" />{" "}
                {isSaving ? "Menyimpan..." : "Simpan Produk"}
              </button>
              <Link href="/admin/products" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}