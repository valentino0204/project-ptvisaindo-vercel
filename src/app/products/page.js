"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";
import { getVideoMimeType, isVideoMediaUrl } from "@/lib/uploadMedia";

const FALLBACK_MEDIA = "/images/tongkang-1.jpg";

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  const activeSrc = !failed && src ? src : FALLBACK_MEDIA;

  return (
    <img
      key={activeSrc}
      src={activeSrc}
      alt={alt || "Produk PT Visa Indo"}
      className="product-img img-fluid"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function ProductsPage() {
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

  const bannerMedia = txt("product_banner_image", FALLBACK_MEDIA);
  const isBannerVideo =
    txt("product_banner_type") === "video" || isVideoMediaUrl(bannerMedia);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isBannerVideo) return;
    video.muted = true;
    video.load();
    video.play().catch(() => {});
  }, [bannerMedia, isBannerVideo]);

  const productItems = (
    Array.isArray(data?.products) ? data.products : []
  ).filter((item) => item.is_active !== false);

  return (
    <>
      <style jsx global>{`
        .page-banner {
          position: relative;
          overflow: hidden;
          padding: 5rem 0;
          text-align: center;
          color: #ffffff;
          background-color: #0a1423;
        }

        .page-banner-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 0;
          pointer-events: none;
        }

        .page-banner-overlay {
          position: absolute;
          inset: 0;
          background: rgba(10, 20, 35, 0.82);
          z-index: 1;
        }

        .page-banner .container {
          position: relative;
          z-index: 2;
        }

        .page-banner h1 {
          color: #ffffff;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .page-banner p {
          max-width: 720px;
          margin: 0 auto;
          font-size: 1.1rem;
          color: #e2e8f0;
        }

        .product-row {
          padding: 4rem 0;
          background: #ffffff;
        }

        .product-row-alt {
          background: #f3f5f8;
        }

        .product-title {
          font-size: 2rem;
          font-weight: 600;
          padding-bottom: 0.75rem;
          margin-bottom: 1.25rem;
          border-bottom: 2px solid #0b5ed7;
          display: inline-block;
        }

        .product-text {
          color: #475569;
          line-height: 1.8;
          max-width: 62ch;
        }

        .product-img {
          width: 100%;
          height: 320px;
          object-fit: cover;
          border-radius: 6px;
        }

        @media (max-width: 991.98px) {
          .product-img {
            height: 240px;
          }
          .product-row {
            padding: 3rem 0;
          }
        }
      `}</style>

      <section
        className="page-banner"
        style={
          !isBannerVideo
            ? {
                background: `linear-gradient(rgba(10, 20, 35, 0.85), rgba(10, 20, 35, 0.85)), url('${bannerMedia}') center / cover no-repeat`,
              }
            : undefined
        }
      >
        {isBannerVideo && (
          <>
            <video
              key={bannerMedia}
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="page-banner-video"
            >
              <source
                src={bannerMedia}
                type={getVideoMimeType(bannerMedia)}
              />
            </video>
            <div className="page-banner-overlay" />
          </>
        )}

        <div className="container" data-aos="flip-right" data-aos-delay="0">
          <h1>{txt("product_banner_title", "Produk Kami")}</h1>
          <p>
            {txt(
              "product_banner_description",
              "PT Visa Indo membantu kebutuhan pasokan bahan baku industri dengan komunikasi yang jelas dan koordinasi pengiriman yang baik."
            )}
          </p>
        </div>
      </section>

      {productItems.length > 0 ? (
        productItems.map((product, i) => (
          <section
            key={product.id ?? i}
            className={`product-row ${i % 2 === 1 ? "product-row-alt" : ""}`}
          >
            <div className="container" data-aos="zoom-in-up" data-aos-delay="0">
              <div
                className={`row align-items-center g-4 g-lg-5 ${
                  i % 2 === 1 ? "flex-lg-row-reverse" : ""
                }`}
              >
                <div className="col-lg-7">
                  <h2 className="product-title">{product.title}</h2>
                  {product.description && (
                    <p className="product-text">{product.description}</p>
                  )}
                  {product.secondary_description && (
                    <p className="product-text">
                      {product.secondary_description}
                    </p>
                  )}
                  <Link href="/kontak" className="btn btn-gold mt-2">
                    Tanya Produk Ini
                  </Link>
                </div>
                <div className="col-lg-5">
                  <ProductImage
                    key={`${product.id ?? i}-${product.image || ""}`}
                    src={product.image}
                    alt={product.title}
                  />
                </div>
              </div>
            </div>
          </section>
        ))
      ) : (
        <section className="product-row">
          <div className="container text-center text-muted py-4">
            Belum ada data produk yang ditampilkan.
          </div>
        </section>
      )}

      <section className="section-padding">
        <div className="container">
          <div
            className="cta-panel d-lg-flex align-items-center justify-content-between gap-4"
            data-aos="flip-left"
            data-aos-delay="0"
          >
            <div>
              <h2 className="mt-2">
                {txt(
                  "product_cta_title",
                  "Butuh Produk dengan Spesifikasi Tertentu?"
                )}
              </h2>
              <p className="mb-lg-0 text-white-50">
                {txt(
                  "product_cta_description",
                  "Sampaikan kebutuhan Anda, tim kami akan menghubungi Anda."
                )}
              </p>
            </div>
            <Link
              href="/kontak"
              className="btn btn-gold mt-4 mt-lg-0 flex-shrink-0"
            >
              {txt("product_cta_btn_text", "Hubungi Kami")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}