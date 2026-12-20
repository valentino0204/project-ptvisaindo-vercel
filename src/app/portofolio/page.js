"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";

function getPrefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function AnimatedStat({ target, suffix }) {
  const prefersReduced = getPrefersReducedMotion();
  const [val, setVal] = useState(() => (prefersReduced ? target : 0));
  const elRef = useRef(null);

  useEffect(() => {
    if (prefersReduced) return;

    const node = elRef.current;
    if (!node) return;

    let frameId;
    let triggered = false;

    const runAnimation = () => {
      const duration = 1200;
      const startTime = performance.now();
      const update = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setVal(Math.round(eased * target));
        if (progress < 1) {
          frameId = requestAnimationFrame(update);
        } else {
          setVal(target);
        }
      };
      frameId = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !triggered) {
          triggered = true;
          runAnimation();
          observer.unobserve(node);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [prefersReduced, target]);

  return (
    <div ref={elRef} className="portfolio-stat notranslate">
      {val}
      {suffix}
    </div>
  );
}

function PortfolioCardImage({ src, alt, category }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="portfolio-img">
      {src && !failed ? (
        <img
          src={src}
          alt={alt || "Portofolio PT Visa Indo"}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <i className="bi bi-box-seam" />
      )}
      <span className="portfolio-tag">{category || "Portofolio"}</span>
    </div>
  );
}

export default function PortfolioPage() {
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

  const s = data?.settings || {};
  const txt = (key, fallback = "") =>
    s[key] !== undefined && s[key] !== "" ? s[key] : fallback;

  const stats = [1, 2, 3, 4].map((num) => ({
    target:
      parseInt(
        txt(
          `portfolio_stat${num}_target`,
          num === 1 ? "10" : num === 2 ? "5" : num === 3 ? "20" : "100"
        ),
        10
      ) || 0,
    suffix: txt(`portfolio_stat${num}_suffix`, num === 4 ? "%" : "+"),
    label: txt(
      `portfolio_stat${num}_label`,
      num === 1
        ? "Mitra Bisnis"
        : num === 2
        ? "Tahun Pengalaman"
        : num === 3
        ? "Transaksi Selesai"
        : "Komitmen Komunikasi"
    ),
  }));

  const portfolios = (
    Array.isArray(data?.portfolios) ? data.portfolios : []
  ).filter((p) => p.is_active !== false);

  return (
    <>
      <style jsx global>{`
        .portfolio-stat {
          font-size: 2rem;
          font-weight: 800;
          color: #0b5ed7;
          line-height: 1.2;
        }
        .portfolio-card {
          height: 100%;
          background: #ffffff;
          border: 1px solid #1d4466;
          border-radius: 12px;
          overflow: hidden;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .portfolio-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 28px rgba(15, 42, 67, 0.12);
        }
        .portfolio-img {
          position: relative;
          aspect-ratio: 16 / 10;
          background: linear-gradient(135deg, #0f2a43, #1d4466);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.35);
          font-size: 3rem;
          overflow: hidden;
        }
        .portfolio-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .portfolio-tag {
          position: absolute;
          top: 12px;
          left: 12px;
          background: #ffffff;
          color: #000000;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: 999px;
        }
        .portfolio-body {
          padding: 20px;
        }
        .portfolio-body h3 {
          font-size: 1.15rem;
          font-weight: 700;
          color: #1d4466;
          margin: 4px 0 8px;
        }
        .portfolio-body p {
          font-size: 0.9rem;
          line-height: 1.7;
          color: #000000;
          margin: 0;
        }
      `}</style>

      <section className="section-padding">
        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("portfolio_eyebrow", "Portofolio")}
            </span>
            <h1 className="section-title">
              {txt("portfolio_title", "Rekam Jejak Kegiatan Kami")}
            </h1>
            <p className="section-description mx-auto">
              {txt(
                "portfolio_description",
                "Sebagian kegiatan dan kerja sama yang menggambarkan komitmen PT Visa Indo dalam perdagangan batu bara."
              )}
            </p>
          </div>

          <div className="row g-3 mb-5 text-center">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="col-6 col-lg-3"
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div className="info-card h-100">
                  <AnimatedStat
                    key={`${index}-${stat.target}`}
                    target={stat.target}
                    suffix={stat.suffix}
                  />
                  <p className="mb-0">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4">
            {portfolios.length > 0 ? (
              portfolios.map((portfolio, index) => (
                <div
                  key={portfolio.id ?? index}
                  className="col-md-6 col-lg-4"
                  data-aos="fade-up"
                  data-aos-delay={(index % 3) * 100}
                >
                  <article className="portfolio-card">
                    <PortfolioCardImage
                      key={`${portfolio.id ?? index}-${portfolio.image || ""}`}
                      src={portfolio.image}
                      alt={portfolio.title}
                      category={portfolio.category}
                    />
                    <div className="portfolio-body">
                      <small className="text-muted">
                        {portfolio.year || "2026"}
                      </small>
                      <h3>{portfolio.title}</h3>
                      <p>{portfolio.description}</p>
                    </div>
                  </article>
                </div>
              ))
            ) : (
              <div className="col-12 text-center text-muted py-4">
                Belum ada data portofolio yang ditampilkan.
              </div>
            )}
          </div>

          <div className="text-center mt-5" data-aos="fade-up" data-aos-delay="0">
            <Link href="/kontak" className="btn btn-gold">
              {txt("portfolio_cta_btn_text", "Diskusikan Kerja Sama")}{" "}
              <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}