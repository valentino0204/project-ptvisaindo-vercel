"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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

function loadProductSnapshot(productId) {
  const data = loadSiteData();
  const target = (data?.products || []).find(
    (p) => String(p.id) === String(productId)
  );

  if (!target) {
    return { found: false, initialValues: null };
  }

  return {
    found: true,
    initialValues: {
      title: target.title || "",
      description: target.description || "",
      secondaryDescription: target.secondary_description || "",
      sortOrder: target.sort_order ?? 0,
      currentImg: target.image || "",
      isActive: target.is_active !== false,
    },
  };
}

function ProductEditForm({ productId, initialValues }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [secondaryDescription, setSecondaryDescription] = useState(
    initialValues.secondaryDescription
  );
  const [sortOrder, setSortOrder] = useState(initialValues.sortOrder);
  const [currentImg, setCurrentImg] = useState(initialValues.currentImg);
  const [isActive, setIsActive] = useState(initialValues.isActive);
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
      setCurrentImg(result.url);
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
      const parsedSort = Number(sortOrder);
      const safeSortOrder = Number.isFinite(parsedSort)
        ? Math.max(0, parsedSort)
        : 0;

      const updatedProducts = existing.map((p) =>
        String(p.id) === String(productId)
          ? {
              ...p,
              title: cleanTitle,
              description: description.trim(),
              secondary_description: secondaryDescription.trim(),
              sort_order: safeSortOrder,
              image: currentImg,
              is_active: isActive,
            }
          : p
      );

      const ok = saveSiteData({
        ...current,
        products: updatedProducts,
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan produk. Kemungkinan ukuran gambar melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Produk berhasil diperbarui.");
      router.push("/admin/products");
    } finally {
      setIsSaving(false);
    }
  }

  return (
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
            <label className="form-label d-block">Gambar Saat Ini</label>
            {currentImg ? (
              <img
                src={currentImg}
                alt={title || "Produk"}
                className="img-thumbnail mb-2"
                style={{ width: 160, height: 105, objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/tongkang-1.jpg";
                }}
              />
            ) : (
              <p className="text-muted small mb-2">Belum ada gambar.</p>
            )}

            <label htmlFor="image" className="form-label d-block">
              Ganti Gambar (Opsional — JPG, JPEG, PNG, WEBP, otomatis
              dikompresi)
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
              {isSaving ? "Menyimpan..." : "Perbarui Produk"}
            </button>
            <Link href="/admin/products" className="btn btn-secondary">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminProductsEditPage() {
  const params = useParams();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [snapshot, setSnapshot] = useState({
    loaded: false,
    found: true,
    version: 0,
    initialValues: null,
  });

  useEffect(() => {
    const syncFromStore = () => {
      const next = loadProductSnapshot(productId);
      setSnapshot((prev) => ({
        loaded: true,
        found: next.found,
        version: prev.version + 1,
        initialValues: next.initialValues,
      }));
    };

    const timer = window.setTimeout(syncFromStore, 0);
    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    window.addEventListener("storage", syncFromStore);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, [productId]);

  if (snapshot.loaded && !snapshot.found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data produk tidak ditemukan.</h5>
        <Link href="/admin/products" className="btn btn-secondary mt-2">
          Kembali ke Kelola Produk
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Produk</h3>
          <p className="text-muted mb-0">Perbarui data produk PT Visa Indo</p>
        </div>
        <Link href="/admin/products" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      {snapshot.initialValues ? (
        <ProductEditForm
          key={`${productId}-${snapshot.version}`}
          productId={productId}
          initialValues={snapshot.initialValues}
        />
      ) : (
        <div className="card shadow-sm p-4 text-muted">
          Memuat data produk...
        </div>
      )}
    </div>
  );
}