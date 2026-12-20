"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";
import { isVideoMediaUrl } from "@/lib/uploadMedia";
import Coal3DSection from "@/components/Coal3DSection";

const FALLBACK_SLIDES = [
  "/images/tongkang-1.jpg",
  "/images/tongkang-2.jpg",
  "/images/tongkang-3.jpg",
];
const DEFAULT_SERVICES_VIDEO = "/videos/coal-barge-bg-1.mp4";

function getVideoMimeType(url = "") {
  if (/\.webm(\?.*)?$/i.test(url)) return "video/webm";
  if (/\.mov(\?.*)?$/i.test(url)) return "video/quicktime";
  return "video/mp4";
}

function HeroSlideImage({ src, fallbackSrc, alt }) {
  const [failed, setFailed] = useState(false);
  const activeSrc = !failed && src ? src : fallbackSrc;

  return (
    <img
      src={activeSrc}
      alt={alt}
      className="hero-img"
      onError={() => setFailed(true)}
    />
  );
}

export default function HomePage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const servicesVideoRef = useRef(null);

  useEffect(() => {
    const syncData = () => setData(loadSiteData());
    const timer = window.setTimeout(syncData, 0);
    window.addEventListener("ptvisaindo:data-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ptvisaindo:data-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  const s = data?.settings || {};
  const txt = (key, fallback = "") =>
    s[key] !== undefined && s[key] !== "" ? s[key] : fallback;

  const servicesVideoUrl = txt("home_services_video", DEFAULT_SERVICES_VIDEO);

  useEffect(() => {
    const video = servicesVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.load();
    video.play().catch(() => {});
  }, [servicesVideoUrl]);

  const slide1 = txt("home_hero_slide1", FALLBACK_SLIDES[0]);
  const slide2 = txt("home_hero_slide2", FALLBACK_SLIDES[1]);
  const slide3 = txt("home_hero_slide3", FALLBACK_SLIDES[2]);
  const rawSlides = [slide1, slide2, slide3];

  const slides = rawSlides.map((url, idx) => ({
    url,
    fallbackUrl: FALLBACK_SLIDES[idx] || FALLBACK_SLIDES[0],
    isVideo: isVideoMediaUrl(url),
  }));

  const homeServices = (Array.isArray(data?.services) ? data.services : [])
    .filter((item) => item.is_active !== false)
    .slice(0, 3);

  const playAllHeroVideos = useCallback(() => {
    document.querySelectorAll(".hero-slide-video").forEach((vid) => {
      vid.muted = true;
      vid.play().catch(() => {});
    });
  }, []);

  useEffect(() => {
    playAllHeroVideos();
  }, [playAllHeroVideos, slide1, slide2, slide3]);

  return (
    <>
      <style jsx global>{`
        .hero-slider-section {
          position: relative;
          min-height: 85vh;
          display: flex;
          align-items: center;
          overflow: hidden;
          background: #0a1423;
        }

        .hero-swiper {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
        }

        .hero-swiper .hero-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          filter: contrast(1.06) saturate(1.08);
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(10, 20, 35, 0.78) 0%,
            rgba(10, 20, 35, 0.48) 52%,
            rgba(10, 20, 35, 0.18) 100%
          );
          z-index: 2;
          pointer-events: none;
        }

        @media (max-width: 768px) {
          .hero-overlay {
            background: linear-gradient(
              180deg,
              rgba(10, 20, 35, 0.72) 0%,
              rgba(10, 20, 35, 0.55) 60%,
              rgba(10, 20, 35, 0.78) 100%
            );
          }
        }

        .hero-content-wrapper {
          position: relative;
          z-index: 3;
          padding-top: 5rem;
          padding-bottom: 5rem;
          pointer-events: none;
        }

        .hero-content {
          pointer-events: auto;
          width: 100%;
          max-width: 100%;
          padding-top: 0;
          padding-bottom: 0;
        }

        .hero-content-wrapper h1 {
          color: #00aeff !important;
          font-weight: 700;
          font-size: clamp(2.1rem, 3.15vw, 3.2rem);
          line-height: 1.18;
          letter-spacing: -0.02em;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
        }

        .hero-content-wrapper p {
          color: #ffffff !important;
          font-size: 1.18rem;
          max-width: 760px;
          text-shadow: 0 1px 5px rgba(0, 0, 0, 0.5);
        }

        .hero-content-wrapper .eyebrow {
          color: #ffffff !important;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .hero-content-wrapper .hero-highlight {
          color: #f75205 !important;
          display: inline;
          white-space: nowrap;
        }

        @media (min-width: 1200px) {
          .hero-content-wrapper h1 {
            white-space: nowrap;
          }
        }

        @media (max-width: 991px) {
          .hero-content {
            max-width: 780px;
          }

          .hero-content-wrapper .hero-highlight {
            white-space: normal;
          }
        }

        .hero-content-wrapper .hero-note {
          color: #e2e8f0 !important;
          margin-top: 1.5rem;
        }

        .hero-swiper .swiper-pagination {
          z-index: 10 !important;
          bottom: 22px !important;
        }

        .hero-swiper .swiper-pagination-bullet {
          background: #ffffff;
          opacity: 0.55;
          width: 11px;
          height: 11px;
          cursor: pointer;
        }

        .hero-swiper .swiper-pagination-bullet-active {
          background: #ffffff;
          opacity: 1;
          width: 28px;
          border-radius: 4px;
        }

        .hero-swiper .swiper-button-next,
        .hero-swiper .swiper-button-prev {
          z-index: 10 !important;
          color: #ffffff;
          background: rgba(10, 20, 35, 0.55);
          width: 46px;
          height: 46px;
          border-radius: 50%;
          cursor: pointer;
          opacity: 0.9;
          transition: background 0.25s ease, opacity 0.25s ease;
        }

        .hero-swiper .swiper-button-next::after,
        .hero-swiper .swiper-button-prev::after {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .hero-swiper .swiper-button-next:hover,
        .hero-swiper .swiper-button-prev:hover {
          opacity: 1;
          background: rgba(10, 20, 35, 0.9);
          color: #ffffff;
        }

        .services-video-section {
          position: relative;
          overflow: hidden;
        }

        .services-video-section .bg-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 0;
        }

        .services-video-section .bg-video-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(10, 22, 40, 0.82),
            rgba(15, 32, 58, 0.72)
          );
          z-index: 1;
        }

        .services-video-section .container {
          position: relative;
          z-index: 2;
        }

        .services-video-section .section-title {
          color: #ffffff !important;
        }

        .services-video-section .section-description {
          color: rgba(255, 255, 255, 0.85) !important;
        }

        .services-video-section .service-card {
          background: #ffffff;
          height: 100%;
        }
      `}</style>

      {/* HERO SECTION */}
      <section className="hero-slider-section">
        <Swiper
          modules={[Navigation, Pagination, EffectFade]}
          loop={true}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={700}
          pagination={{ clickable: true }}
          navigation={true}
          onInit={playAllHeroVideos}
          onSlideChange={playAllHeroVideos}
          onSlideChangeTransitionEnd={playAllHeroVideos}
          className="hero-swiper"
        >
          {slides.map((slide, idx) => (
            <SwiperSlide key={`${idx}-${slide.url}`}>
              {slide.isVideo ? (
                <video
                  key={slide.url}
                  src={slide.url}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="hero-img hero-slide-video"
                />
              ) : (
                <HeroSlideImage
                  key={slide.url}
                  src={slide.url}
                  fallbackSrc={slide.fallbackUrl}
                  alt={`Tongkang batu bara ${idx + 1}`}
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="hero-overlay" />

        <div className="container hero-content-wrapper">
          <div className="hero-content" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("home_hero_eyebrow", "Coal Trading & Business Partnership")}
            </span>

            <h1>
              {txt("home_hero_title", "Mitra Perdagangan Batu Bara yang")}{" "}
              <span className="hero-highlight">
                {txt("home_hero_highlight", "Profesional.")}
              </span>
            </h1>

            <p>
              {txt(
                "home_hero_desc",
                "PT Visa Indo hadir untuk mendukung kebutuhan perdagangan batu bara melalui komunikasi yang transparan, koordinasi yang baik, dan kemitraan bisnis yang berkelanjutan."
              )}
            </p>

            <div className="d-flex flex-wrap gap-3 mt-4">
              <Link href="/layanan" className="btn btn-gold">
                {txt("home_hero_btn1_text", "Jelajahi Layanan")}
                <i className="bi bi-arrow-right ms-2" />
              </Link>
              <Link href="/kontak" className="btn btn-outline-light-custom">
                {txt("home_hero_btn2_text", "Hubungi Kami")}
              </Link>
            </div>

            <div className="hero-note">
              <i className="bi bi-shield-check text-warning fs-5" />
              <span>
                {txt(
                  "home_hero_note",
                  "Komunikasi profesional · Kemitraan jangka panjang"
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* TENTANG PERUSAHAAN SECTION */}
      <section className="section-padding">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="0">
              <span className="eyebrow">
                {txt("home_about_eyebrow", "Tentang Perusahaan")}
              </span>
              <h2 className="section-title">
                {txt(
                  "home_about_title",
                  "Mendukung Kebutuhan Perdagangan Batu Bara"
                )}
              </h2>
              <span className="gold-line" />
              <p className="section-description">
                {txt(
                  "home_about_p1",
                  "PT Visa Indo berfokus pada kegiatan penjualan dan perdagangan batu bara. Kami mengutamakan pemahaman kebutuhan mitra, koordinasi transaksi, dan hubungan bisnis yang profesional."
                )}
              </p>
              <p className="section-description">
                {txt(
                  "home_about_p2",
                  "Kami percaya bahwa kerja sama yang baik dibangun melalui komunikasi yang jelas, komitmen, dan proses bisnis yang memperhatikan ketentuan yang berlaku."
                )}
              </p>
              <Link href="/tentang-kami" className="btn btn-gold mt-2">
                {txt("home_about_btn_text", "Selengkapnya Tentang Kami")}
              </Link>
            </div>

            <div className="col-lg-6">
              <div className="row g-3">
                {[1, 2].map((c) => (
                  <div
                    key={c}
                    className="col-12"
                    data-aos="fade-up"
                    data-aos-delay={c * 100}
                  >
                    <div className="info-card">
                      <div className="icon-box">
                        <i
                          className={`bi ${txt(
                            `home_about_card${c}_icon`,
                            c === 1 ? "bi-graph-up-arrow" : "bi-people"
                          )}`}
                        />
                      </div>
                      <h3>
                        {txt(
                          `home_about_card${c}_title`,
                          c === 1
                            ? "Fokus pada Kebutuhan Mitra"
                            : "Kemitraan Jangka Panjang"
                        )}
                      </h3>
                      <p>
                        {txt(
                          `home_about_card${c}_desc`,
                          c === 1
                            ? "Memahami kebutuhan bisnis dan spesifikasi komoditas sebelum menjajaki kerja sama."
                            : "Membangun hubungan profesional dengan komunikasi dan koordinasi yang berkesinambungan."
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LAYANAN UTAMA SECTION */}
      <section className="section-padding services-video-section">
        <video
          key={servicesVideoUrl}
          ref={servicesVideoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="bg-video"
        >
          <source
            src={servicesVideoUrl}
            type={getVideoMimeType(servicesVideoUrl)}
          />
        </video>
        <div className="bg-video-overlay" />

        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("home_services_eyebrow", "Bidang Usaha")}
            </span>
            <h2 className="section-title">
              {txt("home_services_title", "Layanan Utama Kami")}
            </h2>
            <p className="section-description mx-auto">
              {txt(
                "home_services_desc",
                "Dukungan perdagangan batu bara yang berorientasi pada kebutuhan pelanggan dan koordinasi bisnis."
              )}
            </p>
          </div>

          <div className="row g-4">
            {homeServices.length > 0 ? (
              homeServices.map((service, idx) => (
                <div
                  key={service.id ?? idx}
                  className="col-md-4"
                  data-aos="fade-up"
                  data-aos-delay={idx * 100}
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
              <div className="col-12 text-center text-white-50 py-4">
                Belum ada data layanan yang ditampilkan.
              </div>
            )}
          </div>

          <div
            className="text-center mt-5"
            data-aos="fade-up"
            data-aos-delay="150"
          >
            <Link href="/layanan" className="btn btn-gold">
              {txt("home_services_btn_text", "Lihat Semua Layanan")}
            </Link>
          </div>
        </div>
      </section>

      {/* AI COAL 3D CONVERTER SECTION */}
      <Coal3DSection />

      {/* CALL TO ACTION SECTION */}
      <section className="section-padding">
        <div className="container">
          <div
            className="cta-panel d-lg-flex align-items-center justify-content-between gap-4"
            data-aos="fade-up"
            data-aos-delay="0"
          >
            <div>
              <span className="eyebrow">
                {txt("home_cta_eyebrow", "Kerja Sama Bisnis")}
              </span>
              <h2 className="mt-2">
                {txt(
                  "home_cta_title",
                  "Mari Diskusikan Kebutuhan Batu Bara Anda"
                )}
              </h2>
              <p className="mb-lg-0 text-white-50">
                {txt(
                  "home_cta_desc",
                  "Hubungi PT Visa Indo untuk memulai pembicaraan bisnis."
                )}
              </p>
            </div>
            <Link
              href="/kontak"
              className="btn btn-gold mt-4 mt-lg-0 flex-shrink-0"
            >
              {txt("home_cta_btn_text", "Hubungi Kami")}{" "}
              <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}