"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_LOGO = "/images/logo-visa.png";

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

function getSettingsSnapshot() {
  const data = loadSiteData();
  const s = {
    ...DEFAULT_SITE_DATA.settings,
    ...(data?.settings || {}),
  };

  return {
    siteName: s.site_name || s.site_brand_name || "PT Visa Indo",
    footerDescription: s.footer_description || "",
    currentLogo: s.site_logo || DEFAULT_LOGO,
  };
}

function SettingsEditForm({ initialValues }) {
  const router = useRouter();
  const [siteName, setSiteName] = useState(initialValues.siteName);
  const [footerDescription, setFooterDescription] = useState(
    initialValues.footerDescription
  );
  const [currentLogo, setCurrentLogo] = useState(initialValues.currentLogo);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleLogoChange(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1024,
        imageQuality: 0.85,
      });
      if (result.kind !== "image") {
        throw new Error("Pilih file gambar (JPG, PNG, WEBP, atau GIF).");
      }
      setCurrentLogo(result.url);
      emitFlash(
        "success",
        result.compressed
          ? "Logo berhasil dikompresi dan siap disimpan."
          : "Logo berhasil dimuat."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses logo.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = siteName.trim();
    if (!cleanName) {
      emitFlash("error", "Nama situs wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const updated = {
        ...current,
        settings: {
          ...DEFAULT_SITE_DATA.settings,
          ...(current?.settings || {}),
          site_name: cleanName,
          site_brand_name: cleanName,
          footer_description: footerDescription.trim(),
          site_logo: currentLogo,
        },
      };

      const ok = saveSiteData(updated);
      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan pengaturan. Kemungkinan ukuran logo melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Pengaturan situs berhasil diperbarui.");
      router.push("/admin/settings");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="site_name" className="form-label">
              Nama Situs
            </label>
            <input
              type="text"
              id="site_name"
              className="form-control"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="footer_description" className="form-label">
              Deskripsi Footer
            </label>
            <textarea
              id="footer_description"
              rows={4}
              className="form-control"
              value={footerDescription}
              onChange={(e) => setFooterDescription(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label d-block">Logo Saat Ini</label>
            {currentLogo && (
              <img
                src={currentLogo}
                alt="Logo PT Visa Indo"
                className="img-thumbnail mb-2"
                style={{ maxHeight: 80, objectFit: "contain" }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_LOGO;
                }}
              />
            )}

            <label htmlFor="site_logo" className="form-label d-block">
              Ganti Logo (Opsional — JPG, JPEG, PNG, WEBP, otomatis
              dikompresi)
            </label>
            <input
              type="file"
              id="site_logo"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              disabled={isUploading || isSaving}
              className="form-control"
              onChange={handleLogoChange}
            />
            {isUploading && (
              <div className="form-text text-primary">
                Memproses dan mengompresi logo...
              </div>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUploading || isSaving}
            >
              <i className="bi bi-check-lg" />{" "}
              {isSaving ? "Menyimpan..." : "Perbarui Pengaturan"}
            </button>
            <Link href="/admin/settings" className="btn btn-secondary">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminSettingsEditPage() {
  const [snapshot, setSnapshot] = useState(() => ({
    version: 0,
    values: {
      siteName: "PT Visa Indo",
      footerDescription: "",
      currentLogo: DEFAULT_LOGO,
    },
  }));

  useEffect(() => {
    const syncFromStore = () => {
      setSnapshot((prev) => ({
        version: prev.version + 1,
        values: getSettingsSnapshot(),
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
  }, []);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Pengaturan Situs</h3>
          <p className="text-muted mb-0">
            Perbarui logo, identitas, dan pengaturan halaman PT Visa Indo
          </p>
        </div>
        <Link href="/admin/settings" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <SettingsEditForm
        key={snapshot.version}
        initialValues={snapshot.values}
      />
    </div>
  );
}