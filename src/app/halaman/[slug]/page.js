"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";

export default function CustomSlugPage() {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
  const [data, setData] = useState(DEFAULT_SITE_DATA);

  useEffect(() => {
    const syncData = () => setData(loadSiteData());
    syncData();
    window.addEventListener("ptvisaindo:data-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  const page = (data.customPages || []).find(
    (p) => p.slug === slug && p.is_active !== false
  );

  if (!page) {
    return (
      <section className="section-padding">
        <div className="container text-center py-5">
          <h1 className="section-title">Halaman Tidak Ditemukan</h1>
          <p className="section-description mx-auto mb-4">
            Halaman yang Anda cari belum tersedia atau sudah dinonaktifkan.
          </p>
          <Link href="/" className="btn btn-gold">
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding">
      <div className="container">
        <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
          {page.eyebrow && <span className="eyebrow">{page.eyebrow}</span>}
          <h1 className="section-title">{page.title}</h1>
          {page.subtitle && (
            <p className="section-description mx-auto">{page.subtitle}</p>
          )}
        </div>

        {page.banner_image && (
          <div className="mb-5" data-aos="fade-up" data-aos-delay="50">
            <img
              src={page.banner_image}
              alt={page.title}
              className="w-100 rounded-4 shadow-sm"
              style={{ maxHeight: 440, objectFit: "cover" }}
            />
          </div>
        )}

        <div className="info-card" data-aos="fade-up" data-aos-delay="100">
          <div style={{ lineHeight: 1.8, whiteSpace: "pre-line" }}>
            {page.content}
          </div>
        </div>
      </div>
    </section>
  );
}