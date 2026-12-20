"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";

const DEFAULT_HERO_VIDEO = "/videos/coal-barge-bg-2.mp4";

export default function ServicesPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const videoRef = useRef(null);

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

  const s = data?.settings || {};
  const txt = (key, fallback = "") =>
    s[key] !== undefined && s[key] !== "" ? s[key] : fallback;

  const heroVideoUrl = txt("services_hero_video", DEFAULT_HERO_VIDEO);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.load();
    video.play().catch(() => {});
  }, [heroVideoUrl]);

  const serviceItems = (Array.isArray(data?.services) ? data.services : []).filter(
    (item) => item.is_active !== false
  );

  return (
    <>
      <section className="page-hero position-relative overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ objectFit: "cover", zIndex: 0, pointerEvents: "none" }}
        >
          <source src={heroVideoUrl} type="video/mp4" />
        </video>

        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background:
              "linear-gradient(135deg, rgba(10, 22, 40, 0.82), rgba(15, 32, 58, 0.72))",
            zIndex: 1,
          }}
        />

        <div
          className="container position-relative text-white"
          style={{ zIndex: 2 }}
          data-aos="fade-up"
          data-aos-delay="0"
        >
          <span className="eyebrow">
            {txt("services_hero_eyebrow", "Layanan Perusahaan")}
          </span>
          <h1 className="mt-3 text-white">
            {txt("services_hero_title", "Solusi Perdagangan Batu Bara")}
          </h1>
          <p className="mt-3 text-white-50">
            {txt(
              "services_hero_description",
              "PT Visa Indo mendukung kebutuhan perdagangan batu bara melalui koordinasi bisnis, komunikasi profesional, dan kerja sama yang disesuaikan dengan kebutuhan mitra."
            )}
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7" data-aos="fade-up" data-aos-delay="0">
              <span className="eyebrow">
                {txt("services_intro_eyebrow", "Apa yang Kami Kerjakan?")}
              </span>
              <h2 className="section-title">
                {txt(
                  "services_intro_title",
                  "Mendukung Kebutuhan Bisnis Anda"
                )}
              </h2>
              <span className="gold-line" />

              <p className="section-description">
                {txt("services_intro_p1")}
              </p>

              <p className="section-description">
                {txt("services_intro_p2")}
              </p>

              <Link href="/kontak" className="btn btn-gold mt-2">
                {txt("services_intro_btn_text", "Konsultasikan Kebutuhan")}
                <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>

            <div className="col-lg-5" data-aos="fade-up" data-aos-delay="150">
              <div className="stat-panel">
                <i
                  className={`bi ${txt(
                    "services_panel_icon",
                    "bi-building-check"
                  )} fs-1 text-warning`}
                />
                <h3 className="mt-3">
                  {txt("services_panel_title", "Mitra Bisnis Anda")}
                </h3>
                <p className="mb-0">{txt("services_panel_description")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding soft-section">
        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("services_list_eyebrow", "Lingkup Layanan")}
            </span>
            <h2 className="section-title">
              {txt("services_list_title", "Layanan Utama Kami")}
            </h2>
            <p className="section-description mx-auto">
              {txt("services_list_description")}
            </p>
          </div>

          <div className="row g-4">
            {serviceItems.length > 0 ? (
              serviceItems.map((service, i) => (
                <div
                  key={service.id ?? i}
                  className="col-md-6 col-lg-4"
                  data-aos="fade-up"
                  data-aos-delay={(i % 3) * 100}
                >
                  <div className="service-card">
                    <div className="icon-box">
                      <i className={`bi ${service.icon || "bi-briefcase"}`} />
                    </div>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center text-muted py-4">
                Belum ada data layanan yang ditampilkan.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("services_process_eyebrow", "Proses Kerja Sama")}
            </span>
            <h2 className="section-title">
              {txt("services_process_title", "Bagaimana Kami Bekerja?")}
            </h2>
            <p className="section-description mx-auto">
              {txt("services_process_description")}
            </p>
          </div>

          <div className="row g-4">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className="col-md-6 col-lg-3"
                data-aos="fade-up"
                data-aos-delay={(step - 1) * 100}
              >
                <div className="info-card">
                  <div className="icon-box">
                    <i
                      className={`bi ${txt(
                        `services_step${step}_icon`,
                        "bi-check-circle"
                      )}`}
                    />
                  </div>
                  <h3>{txt(`services_step${step}_title`)}</h3>
                  <p>{txt(`services_step${step}_desc`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding soft-section">
        <div className="container">
          <div
            className="cta-panel d-lg-flex align-items-center justify-content-between gap-4"
            data-aos="fade-up"
            data-aos-delay="0"
          >
            <div>
              <span className="eyebrow">
                {txt("services_cta_eyebrow", "Hubungi Kami")}
              </span>
              <h2 className="mt-2">
                {txt(
                  "services_cta_title",
                  "Punya Kebutuhan Perdagangan Batu Bara?"
                )}
              </h2>
              <p className="mb-0 text-white-50">
                {txt("services_cta_description")}
              </p>
            </div>

            <Link
              href="/kontak"
              className="btn btn-gold mt-4 mt-lg-0 flex-shrink-0"
            >
              {txt("services_cta_btn_text", "Hubungi PT Visa Indo")}
              <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}