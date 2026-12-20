"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData } from "@/data/siteStore";
import { isImageMediaUrl } from "@/lib/uploadMedia";

const FALLBACK_MAP_BG = "/images/world-map.png";

function toSafeCssUrl(rawUrl, fallback = FALLBACK_MAP_BG) {
  const value = String(rawUrl || "").trim();
  if (!value) return `url("${fallback}")`;
  if (
    value.startsWith("/") ||
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    isImageMediaUrl(value)
  ) {
    const escaped = value.replace(/"/g, "%22").replace(/\r|\n/g, "");
    return `url("${escaped}")`;
  }
  return `url("${fallback}")`;
}

export default function AboutPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);
  const topLeftRef = useRef(null);
  const topRightRef = useRef(null);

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

  const headOfficeCity = txt("contact_head_city", "Singapore");
  const branchesBgCss = toSafeCssUrl(
    txt("contact_branches_bg", FALLBACK_MAP_BG)
  );

  const orderedKeywords = [
    "singapore",
    "india",
    "kolkata",
    "indonesia",
    "jakarta",
    "shanghai",
    "vietnam",
  ];

  const activeBranches = (
    Array.isArray(data?.branches) ? data.branches : []
  ).filter((b) => b.is_active !== false);

  const sortedBranches = [...activeBranches].sort((a, b) => {
    const labelA = `${a.display_city || ""} ${a.city || ""} ${
      a.name || ""
    }`.toLowerCase();
    const labelB = `${b.display_city || ""} ${b.city || ""} ${
      b.name || ""
    }`.toLowerCase();
    const idxA = orderedKeywords.findIndex((k) => labelA.includes(k));
    const idxB = orderedKeywords.findIndex((k) => labelB.includes(k));
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  const topOffices =
    sortedBranches.length >= 2
      ? sortedBranches.slice(0, 2).map((branch) => {
          const isHead = Boolean(branch.is_head_office);
          const label = branch.display_city || branch.city || branch.name;
          return {
            id: branch.id,
            title: `${isHead ? "Kantor Pusat " : "Kantor Cabang "}${label}`,
            badge: isHead
              ? txt("about_head_office_badge", "Kantor Pusat")
              : txt("about_branch_badge", "Kantor Cabang"),
            is_head: isHead,
          };
        })
      : [
          {
            id: "default-head",
            title: `Kantor Pusat ${headOfficeCity}`,
            badge: txt("about_head_office_badge", "Kantor Pusat"),
            is_head: true,
          },
          {
            id: "default-india",
            title: "Kantor Cabang India",
            badge: txt("about_branch_badge", "Kantor Cabang"),
            is_head: false,
          },
        ];

  const bottomOffices =
    sortedBranches.length > 2
      ? sortedBranches.slice(2).map((branch) => {
          const label = branch.display_city || branch.city || branch.name;
          return {
            id: branch.id,
            title: `Kantor Cabang ${label}`,
            badge: txt("about_branch_badge", "Kantor Cabang"),
          };
        })
      : [
          {
            id: "default-id",
            title: "Kantor Cabang Indonesia",
            badge: txt("about_branch_badge", "Kantor Cabang"),
          },
          {
            id: "default-sh",
            title: "Kantor Cabang Shanghai",
            badge: txt("about_branch_badge", "Kantor Cabang"),
          },
          {
            id: "default-vn",
            title: "Kantor Cabang Vietnam",
            badge: txt("about_branch_badge", "Kantor Cabang"),
          },
        ];

  const missionRaw = txt("about_mission_items", "");
  const missionItems = missionRaw
    ? missionRaw
        .split(/\r\n|\r|\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [
        "Menyediakan pasokan batu bara dengan spesifikasi yang akurat dan konsisten.",
        "Membangun jaringan distribusi yang luas dan responsif di wilayah operasional strategis.",
        "Menjalin kemitraan jangka panjang yang saling menguntungkan bersama pelanggan dan mitra usaha.",
      ];

  const drawAboutNetwork = useCallback(() => {
    const wrapper = wrapperRef.current;
    const svg = svgRef.current;
    const topLeft = topLeftRef.current;
    const topRight = topRightRef.current;
    if (!wrapper || !svg || !topLeft || !topRight) return;

    svg.querySelectorAll(".about-connector").forEach((el) => el.remove());

    const bottomCards = wrapper.querySelectorAll(".about-bottom-card");
    const wrapRect = wrapper.getBoundingClientRect();
    const rLeft = topLeft.getBoundingClientRect();
    const rRight = topRight.getBoundingClientRect();

    const startX = rLeft.right - wrapRect.left;
    const startY = rLeft.top - wrapRect.top + rLeft.height / 2;
    const endX = rRight.left - wrapRect.left;
    const endY = rRight.top - wrapRect.top + rRight.height / 2;

    const addLine = (x1, y1, x2, y2, withArrow = false) => {
      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );
      line.setAttribute("x1", String(x1));
      line.setAttribute("y1", String(y1));
      line.setAttribute("x2", String(x2));
      line.setAttribute("y2", String(y2));
      line.setAttribute("stroke", "#f59e0b");
      line.setAttribute("stroke-width", "2.5");
      if (withArrow) {
        line.setAttribute("marker-end", "url(#about-tree-arrow)");
      }
      line.classList.add("about-connector");
      svg.appendChild(line);
    };

    addLine(startX, startY, endX, endY);

    if (bottomCards.length === 0) return;

    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const topBottomEdge = Math.max(rLeft.bottom, rRight.bottom) - wrapRect.top;
    const firstBottomTop =
      bottomCards[0].getBoundingClientRect().top - wrapRect.top;
    const branchBarY = topBottomEdge + (firstBottomTop - topBottomEdge) * 0.45;

    addLine(midX, midY, midX, branchBarY);

    const bottomCentersX = Array.from(bottomCards).map((card) => {
      const rect = card.getBoundingClientRect();
      return rect.left - wrapRect.left + rect.width / 2;
    });

    addLine(
      Math.min(...bottomCentersX),
      branchBarY,
      Math.max(...bottomCentersX),
      branchBarY
    );

    bottomCards.forEach((card, idx) => {
      const targetX = bottomCentersX[idx];
      const targetY = card.getBoundingClientRect().top - wrapRect.top - 4;
      addLine(targetX, branchBarY, targetX, targetY, true);
    });
  }, []);

  useEffect(() => {
    drawAboutNetwork();
    window.addEventListener("resize", drawAboutNetwork);
    const timer = setTimeout(drawAboutNetwork, 700);

    let observer;
    if (typeof ResizeObserver !== "undefined" && wrapperRef.current) {
      observer = new ResizeObserver(drawAboutNetwork);
      observer.observe(wrapperRef.current);
    }

    return () => {
      window.removeEventListener("resize", drawAboutNetwork);
      clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [drawAboutNetwork, topOffices.length, bottomOffices.length]);

  return (
    <>
      <style jsx global>{`
        #about-network-wrapper {
          position: relative;
          padding-top: 0.75rem;
          padding-bottom: 0.75rem;
        }
        #about-network-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }
        .about-network-row {
          position: relative;
          z-index: 2;
        }
        .about-top-row {
          margin-bottom: 4.5rem;
        }
        @media (max-width: 767px) {
          .about-top-row {
            margin-bottom: 3rem;
          }
        }
        @media (max-width: 575px) {
          .about-bottom-card h3 {
            font-size: 0.88rem;
            line-height: 1.3;
          }
          .about-bottom-card span {
            font-size: 0.75rem;
          }
        }
      `}</style>

      <section className="section-padding">
        <div className="container">
          {/* HEADER */}
          <div className="text-center mb-5" data-aos="fade-up" data-aos-delay="0">
            <span className="eyebrow">
              {txt("about_header_eyebrow", "Tentang Kami")}
            </span>
            <h1 className="section-title">
              {txt(
                "about_header_title",
                "Mitra Terpercaya Perdagangan Batu Bara"
              )}
            </h1>
            <p className="section-description mx-auto">
              {txt(
                "about_header_description",
                "PT Visa Indo berkomitmen menghadirkan pasokan batu bara berkualitas dengan keandalan rantai pasok dan standar layanan profesional untuk memenuhi kebutuhan energi industri."
              )}
            </p>
          </div>

          {/* PROFIL PERUSAHAAN */}
          <div className="row g-4 align-items-center mb-5">
            <div className="col-lg-6">
              <div
                className="info-card h-100"
                data-aos="fade-up"
                data-aos-delay="0"
              >
                <span className="eyebrow">
                  {txt("about_profile_eyebrow", "Profil Perusahaan")}
                </span>
                <h2 className="h3 fw-bold mb-3">
                  {txt(
                    "about_profile_title",
                    "Solusi Energi yang Konsisten & Berintegritas"
                  )}
                </h2>
                <p className="mb-3">
                  Berpusat di{" "}
                  <strong className="notranslate">{headOfficeCity}</strong>,{" "}
                  <span className="notranslate">PT Visa Indo</span>{" "}
                  {txt(
                    "about_profile_p1",
                    "bergerak di bidang perdagangan dan distribusi batu bara untuk berbagai sektor industri dalam maupun luar negeri."
                  )}
                </p>
                <p className="mb-0">
                  {txt(
                    "about_profile_p2",
                    "Didukung oleh jaringan operasional di berbagai wilayah penghasil dan jalur distribusi utama, kami memastikan setiap pengiriman berjalan tepat waktu sesuai spesifikasi yang disepakati."
                  )}
                </p>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="row g-3">
                {[1, 2, 3, 4].map((f) => (
                  <div className="col-sm-6" key={f}>
                    <div
                      className="info-card h-100"
                      data-aos="fade-up"
                      data-aos-delay={(f - 1) * 80}
                    >
                      <div className="icon-box">
                        <i
                          className={`bi ${txt(
                            `about_feature${f}_icon`,
                            "bi-check-circle"
                          )}`}
                        />
                      </div>
                      <h3 className="h5 fw-bold">
                        {txt(`about_feature${f}_title`)}
                      </h3>
                      <p className="mb-0">{txt(`about_feature${f}_desc`)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* VISI & MISI */}
          <div className="row g-4 mb-5">
            <div className="col-md-6">
              <div
                className="info-card h-100"
                data-aos="fade-up"
                data-aos-delay="0"
              >
                <div className="icon-box">
                  <i
                    className={`bi ${txt("about_vision_icon", "bi-eye")}`}
                  />
                </div>
                <h3 className="h4 fw-bold">
                  {txt("about_vision_title", "Visi Kami")}
                </h3>
                <p className="mb-0">{txt("about_vision_desc")}</p>
              </div>
            </div>

            <div className="col-md-6">
              <div
                className="info-card h-100"
                data-aos="fade-up"
                data-aos-delay="100"
              >
                <div className="icon-box">
                  <i
                    className={`bi ${txt(
                      "about_mission_icon",
                      "bi-bullseye"
                    )}`}
                  />
                </div>
                <h3 className="h4 fw-bold">
                  {txt("about_mission_title", "Misi Kami")}
                </h3>
                <ul className="mb-0 ps-3">
                  {missionItems.map((item, idx) => (
                    <li
                      key={idx}
                      className={idx !== missionItems.length - 1 ? "mb-2" : ""}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* KANTOR PUSAT & CABANG */}
          <div
            className="pt-3 photo-section"
            id="jaringan-kantor"
            style={{ backgroundImage: branchesBgCss }}
          >
            <div
              className="text-center mb-4"
              data-aos="fade-up"
              data-aos-delay="0"
            >
              <span className="eyebrow">
                {txt("about_office_eyebrow", "Jangkauan Operasional")}
              </span>
              <h2 className="section-title">
                {txt("about_office_title", "Kantor Pusat & Cabang")}
              </h2>
              <p className="section-description mx-auto">
                Berpusat di{" "}
                <strong className="notranslate">{headOfficeCity}</strong> dan
                didukung oleh jaringan kantor cabang untuk memastikan
                kelancaran distribusi dan layanan pelanggan.
              </p>
            </div>

            <div id="about-network-wrapper" ref={wrapperRef}>
              <svg
                id="about-network-svg"
                ref={svgRef}
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="about-tree-arrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L0,7 L7,4 z" fill="#f59e0b" />
                  </marker>
                </defs>
              </svg>

              {/* BARIS ATAS: 2 KARTU */}
              <div className="row g-3 g-md-5 justify-content-center about-network-row about-top-row">
                {topOffices.map((office, idx) => (
                  <div
                    key={office.id ?? idx}
                    className="col-6 col-md-4"
                    data-aos="fade-up"
                    data-aos-delay={idx * 100}
                  >
                    <div
                      ref={idx === 0 ? topLeftRef : topRightRef}
                      className="info-card text-center h-100 p-3 p-md-4"
                    >
                      <div className="icon-box mx-auto">
                        <i
                          className={`bi ${
                            office.is_head
                              ? "bi-building-fill-check"
                              : "bi-building"
                          }`}
                        />
                      </div>
                      <h3 className="h5 fw-bold mb-1 notranslate">
                        {office.title}
                      </h3>
                      {office.is_head ? (
                        <span className="badge bg-warning text-dark">
                          {office.badge}
                        </span>
                      ) : (
                        <span className="text-muted small">{office.badge}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* BARIS BAWAH: 3 KARTU */}
              {bottomOffices.length > 0 && (
                <div className="row g-2 g-md-4 justify-content-center about-network-row">
                  {bottomOffices.map((office, idx) => (
                    <div
                      key={office.id ?? idx}
                      className="col-4"
                      data-aos="fade-up"
                      data-aos-delay={(idx + 2) * 100}
                    >
                      <div className="about-bottom-card info-card text-center h-100 p-2 p-sm-3 p-md-4">
                        <div className="icon-box mx-auto">
                          <i className="bi bi-building" />
                        </div>
                        <h3 className="h5 fw-bold mb-1 notranslate">
                          {office.title}
                        </h3>
                        <span className="text-muted small">{office.badge}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-center mt-4">
              <Link href="/kontak#jaringan-kantor" className="btn btn-gold">
                {txt("about_office_btn_text", "Lihat Alamat Lengkap & Peta")}{" "}
                <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}