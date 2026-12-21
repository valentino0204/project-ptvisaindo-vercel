"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_PORTFOLIO_IMAGE = "/images/tongkang-1.jpg";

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

function loadPortfolioSnapshot(portfolioId) {
  const data = loadSiteData();
  const target = (data?.portfolios || []).find(
    (p) => String(p.id) === String(portfolioId)
  );

  if (!target) {
    return { found: false, initialValues: null };
  }

  return {
    found: true,
    initialValues: {
      title: target.title || "",
      category: target.category || "",
      year:
        target.year !== undefined && target.year !== null
          ? String(target.year)
          : "",
      description: target.description || "",
      sortOrder: target.sort_order ?? 0,
      currentImg: target.image || "",
      isActive: target.is_active !== false,
    },
  };
}

function PortfolioEditForm({ portfolioId, initialValues }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues.title);
  const [category, setCategory] = useState(initialValues.category);
  const [year, setYear] = useState(initialValues.year);
  const [description, setDescription] = useState(initialValues.description);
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
        preferBlobForImages: true,
      });
      if (result.kind !== "image") {
        throw new Error("Pilih file gambar (JPG, PNG, WEBP, atau GIF).");
      }
      setCurrentImg(result.url);
      emitFlash(
        "success",
        result.uploaded
          ? "Gambar portofolio berhasil diunggah ke storage."
          : result.compressed
          ? "Gambar portofolio berhasil dikompresi dan siap disimpan."
          : "Gambar portofolio berhasil dimuat."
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
      emitFlash("error", "Judul portofolio wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const cleanYearStr = String(year).trim();
      const parsedYear =
        cleanYearStr !== "" && !Number.isNaN(Number(cleanYearStr))
          ? Number(cleanYearStr)
          : "";

      const parsedSort = Number(sortOrder);
      const safeSortOrder = Number.isFinite(parsedSort)
        ? Math.max(0, Math.floor(parsedSort))
        : 0;

      const current = loadSiteData();
      const existing = Array.isArray(current?.portfolios)
        ? current.portfolios
        : [];
      const updatedPortfolios = existing.map((p) =>
        String(p.id) === String(portfolioId)
          ? {
              ...p,
              title: cleanTitle,
              category: category.trim(),
              year: parsedYear,
              description: description.trim(),
              sort_order: safeSortOrder,
              image: currentImg,
              is_active: isActive,
            }
          : p
      );

      const ok = saveSiteData({
        ...current,
        portfolios: updatedPortfolios,
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan. Kemungkinan ukuran data melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Data portofolio berhasil diperbarui.");
      router.refresh();
      router.push("/admin/portfolios");
    } finally {
      setIsSaving(false);
    }
  }

  const isBusy = isUploading || isSaving;

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">
              Judul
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

          <div className="row">
            <div className="col-md-6 mb-3">
              <label htmlFor="category" className="form-label">
                Kategori
              </label>
              <input
                type="text"
                id="category"
                placeholder="Contoh: Penjualan, Logistik, Kemitraan"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label htmlFor="year" className="form-label">
                Tahun
              </label>
              <input
                type="number"
                id="year"
                min={1900}
                max={2100}
                placeholder="Contoh: 2025"
                className="form-control"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Deskripsi
            </label>
            <textarea
              id="description"
              rows={4}
              className="form-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              step={1}
              className="form-control"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label d-block">Gambar Saat Ini</label>
            {currentImg ? (
              <div className="mb-2">
                <img
                  key={currentImg}
                  src={currentImg}
                  alt={title || "Portofolio"}
                  className="img-thumbnail d-block"
                  style={{ width: 160, height: 105, objectFit: "cover" }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_PORTFOLIO_IMAGE;
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm py-0 px-2 mt-1"
                  disabled={isBusy}
                  onClick={() => setCurrentImg("")}
                >
                  Hapus Gambar
                </button>
              </div>
            ) : (
              <p className="text-muted small mb-2">Belum ada gambar.</p>
            )}

            <label htmlFor="image" className="form-label d-block">
              Ganti Gambar (Opsional — JPG, JPEG, PNG, WEBP, diunggah ke
              storage)
            </label>
            <input
              type="file"
              id="image"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              disabled={isBusy}
              className="form-control"
              onChange={handleImageFile}
            />
            {isUploading && (
              <div className="form-text text-primary">
                Memproses dan mengunggah gambar...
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
              disabled={isBusy}
            >
              <i className="bi bi-check-lg" />{" "}
              {isSaving ? "Menyimpan..." : "Perbarui Portofolio"}
            </button>
            <Link href="/admin/portfolios" className="btn btn-secondary">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPortfoliosEditPage() {
  const params = useParams();
  const portfolioId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [snapshot, setSnapshot] = useState(() => {
    const initial = loadPortfolioSnapshot(portfolioId);
    return {
      loaded: true,
      found: initial.found,
      version: 0,
      initialValues: initial.initialValues,
    };
  });

  useEffect(() => {
    const syncFromStore = () => {
      const next = loadPortfolioSnapshot(portfolioId);
      setSnapshot((prev) => ({
        loaded: true,
        found: next.found,
        version: prev.version + 1,
        initialValues: next.initialValues,
      }));
    };

    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    window.addEventListener("storage", syncFromStore);

    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, [portfolioId]);

  if (snapshot.loaded && !snapshot.found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data portofolio tidak ditemukan.</h5>
        <Link href="/admin/portfolios" className="btn btn-secondary mt-2">
          Kembali ke Kelola Portofolio
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Portofolio</h3>
          <p className="text-muted mb-0">Perbarui data portofolio PT Visa Indo</p>
        </div>
        <Link href="/admin/portfolios" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      {snapshot.initialValues ? (
        <PortfolioEditForm
          key={`${portfolioId}-${snapshot.version}`}
          portfolioId={portfolioId}
          initialValues={snapshot.initialValues}
        />
      ) : (
        <div className="card shadow-sm p-4 text-muted">
          Memuat data portofolio...
        </div>
      )}
    </div>
  );
}