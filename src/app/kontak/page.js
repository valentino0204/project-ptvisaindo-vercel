"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { DEFAULT_SITE_DATA, loadSiteData, saveSiteData } from "@/data/siteStore";
import { getVideoMimeType, isVideoMediaUrl } from "@/lib/uploadMedia";

const FALLBACK_HERO = "/images/bg-visa-batubara.png";
const FALLBACK_OFFICE = "/images/office/kantor-pintu.jpg";

function createMessageId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `msg-${Math.floor(Math.random() * 1e12)}`;
}

function openMailClient(url) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function ContactPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [form, setForm] = useState({
    name: "",
    company: "",
    sender_phone: "",
    sender_email: "",
    branch_target: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState(null);

  const treeWrapperRef = useRef(null);
  const treeSvgRef = useRef(null);
  const topLeftRef = useRef(null);
  const topRightRef = useRef(null);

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

  const s = data.settings || {};
  const txt = (key, fallback = "") =>
    s[key] !== undefined && s[key] !== "" ? s[key] : fallback;

  const headCity = txt("contact_head_city", "Singapore");
  const defaultTarget = `Kantor Pusat (${headCity})`;
  const address = txt(
    "contact_address",
    "Wisma 46-Kota BNI, 30, Suite 30.06, Jln. Jend. Sudirman, Kav. I, Kel. Karet Tengsin, Kec. Tanah Abang, Kota Adm. Jakarta Pusat."
  );
  const email = txt("contact_email", "ptvisaindo@gmail.com");
  const mapEmbed = txt(
    "contact_map_embed",
    `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`
  );
  const mapLink = txt(
    "contact_map_link",
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address
    )}`
  );

  const heroMediaUrl = txt("contact_hero_media", FALLBACK_HERO);
  const isHeroVideo = isVideoMediaUrl(heroMediaUrl);
  const branchesBgUrl = txt("contact_branches_bg", "/images/world-map.png");

  const branches = (Array.isArray(data.branches) ? data.branches : []).filter(
    (b) => b.is_active !== false
  );
  const topBranches = branches.slice(0, 2);
  const bottomBranches = branches.slice(2);

  const drawBranchNetworkLines = useCallback(() => {
    const wrapper = treeWrapperRef.current;
    const svg = treeSvgRef.current;
    const topLeft = topLeftRef.current;
    const topRight = topRightRef.current;
    if (!wrapper || !svg || !topLeft || !topRight) return;

    svg.querySelectorAll(".network-connector").forEach((el) => el.remove());

    const bottomCards = wrapper.querySelectorAll(".bottom-network-card");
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
        line.setAttribute("marker-end", "url(#network-arrow)");
      }
      line.classList.add("network-connector");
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
    drawBranchNetworkLines();
    window.addEventListener("resize", drawBranchNetworkLines);
    const timer = window.setTimeout(drawBranchNetworkLines, 700);
    return () => {
      window.removeEventListener("resize", drawBranchNetworkLines);
      window.clearTimeout(timer);
    };
  }, [drawBranchNetworkLines, topBranches.length, bottomBranches.length]);

  function handleSubmit(e) {
    e.preventDefault();
    setFormStatus(null);

    const name = form.name.trim();
    const company = form.company.trim();
    const senderPhone = form.sender_phone.trim();
    const senderEmail = form.sender_email.trim();
    const message = form.message.trim();

    if (!name || !senderPhone || !senderEmail || !message) {
      setFormStatus({
        type: "error",
        text: "Mohon lengkapi Nama, No. Telepon, Email Anda, dan Pesan.",
      });
      return;
    }

    const branchTarget = form.branch_target || defaultTarget;
    const matchedBranch = branches.find((b) => b.name === branchTarget);
    const targetEmail =
      matchedBranch && matchedBranch.email ? matchedBranch.email : email;

    const current = loadSiteData();
    const newMessage = {
      id: createMessageId(),
      name,
      company,
      sender_phone: senderPhone,
      sender_email: senderEmail,
      branch_target: branchTarget,
      target_email: targetEmail,
      message,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    const existingMessages = Array.isArray(current.messages)
      ? current.messages
      : [];

    const saved = saveSiteData({
      ...current,
      messages: [newMessage, ...existingMessages],
    });

    if (!saved) {
      setFormStatus({
        type: "error",
        text: "Pesan gagal disimpan ke penyimpanan browser. Kemungkinan kuota localStorage penuh.",
      });
      return;
    }

    const subject = `Permintaan Kerja Sama / Informasi Batu Bara - ${branchTarget}`;
    const bodyLines = [
      `Halo Tim PT Visa Indo (${branchTarget}),`,
      "",
      "Berikut detail pengirim:",
      `Nama          : ${name}`,
      company ? `Perusahaan    : ${company}` : null,
      `No. Telepon   : ${senderPhone}`,
      `Email         : ${senderEmail}`,
      `Tujuan Kantor : ${branchTarget}`,
      "",
      "Pesan:",
      message,
    ].filter(Boolean);

    const mailtoUrl = `mailto:${encodeURIComponent(
      targetEmail
    )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      bodyLines.join("\n")
    )}`;

    setForm({
      name: "",
      company: "",
      sender_phone: "",
      sender_email: "",
      branch_target: "",
      message: "",
    });
    setFormStatus({
      type: "success",
      text: "Pesan berhasil disimpan. Membuka aplikasi email Anda...",
    });
    openMailClient(mailtoUrl);
  }

  return (
    <>
      <style jsx global>{`
        .contact-hero-banner {
          position: relative;
          overflow: hidden;
          padding: 120px 0;
          min-height: 420px;
          width: 100%;
          display: flex;
          align-items: center;
          color: #ffffff;
          background-color: #0a0f1c;
        }

        .contact-hero-banner .hero-bg-media {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          min-width: 100%;
          min-height: 100%;
          transform: translate(-50%, -50%) translateZ(0);
          object-fit: cover;
          object-position: center;
          filter: contrast(1.06) saturate(1.08);
          z-index: 0;
          pointer-events: none;
        }

        .contact-hero-banner .hero-bg-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(10, 15, 28, 0.52) 0%,
            rgba(10, 15, 28, 0.4) 45%,
            rgba(10, 15, 28, 0.66) 100%
          );
          z-index: 1;
          pointer-events: none;
        }

        .contact-hero-banner .container {
          position: relative;
          z-index: 2;
        }

        .contact-hero-banner .eyebrow {
          color: #fbbf24;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
        }

        .contact-hero-banner .section-title {
          color: #ffffff;
          text-shadow: 0 3px 16px rgba(0, 0, 0, 0.72);
        }

        .contact-hero-banner .section-description {
          color: #f8fafc;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.75);
          max-width: 680px;
        }

        .office-gallery-img {
          width: 100%;
          height: 340px;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        #network-tree-wrapper {
          position: relative;
          padding-top: 0.75rem;
          padding-bottom: 0.75rem;
        }

        #network-tree-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }

        .network-row {
          position: relative;
          z-index: 2;
        }

        .network-top-row {
          margin-bottom: 4.5rem;
        }

        @media (max-width: 767px) {
          .contact-hero-banner {
            padding: 90px 0;
            min-height: 320px;
          }

          .network-top-row {
            margin-bottom: 3rem;
          }
        }

        @media (max-width: 575px) {
          .bottom-network-card h3 {
            font-size: 0.88rem;
            line-height: 1.3;
          }

          .bottom-network-card p,
          .bottom-network-card a {
            font-size: 0.75rem;
          }
        }
      `}</style>

      {/* HERO BANNER */}
      <div id="contactHeroBanner" className="contact-hero-banner text-center">
        {isHeroVideo ? (
          <video
            key={heroMediaUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="hero-bg-media"
          >
            <source
              src={heroMediaUrl}
              type={getVideoMimeType(heroMediaUrl)}
            />
          </video>
        ) : (
          <img
            key={heroMediaUrl}
            src={heroMediaUrl}
            alt={txt("contact_hero_title", "Hubungi PT Visa Indo")}
            className="hero-bg-media"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_HERO;
            }}
          />
        )}

        <div className="hero-bg-overlay" />

        <div className="container" data-aos="fade-up" data-aos-delay="0">
          <span className="eyebrow">
            {txt("contact_hero_eyebrow", "Hubungi Kami")}
          </span>
          <h1 className="section-title">
            {txt("contact_hero_title", "Mari Diskusikan Kebutuhan Anda")}
          </h1>
          <p className="section-description mx-auto mb-0">
            {txt(
              "contact_hero_desc",
              "Sampaikan kebutuhan batu bara atau rencana kerja sama Anda. Tim kami akan menghubungi Anda secepatnya."
            )}
          </p>
        </div>
      </div>

      <section className="section-padding">
        <div className="container">
          {/* GALERI 3 FOTO KANTOR PUSAT */}
          <div className="mb-5 pb-3">
            <div
              className="text-center mb-4"
              data-aos="fade-up"
              data-aos-delay="0"
            >
              <span className="eyebrow">
                {txt("contact_gallery_eyebrow", "Lingkungan Kerja")}
              </span>
              <h2 className="section-title">
                {txt("contact_gallery_title", "Fasilitas Kantor Pusat")}
              </h2>
            </div>

            <div className="row g-4">
              {[1, 2, 3].map((num) => {
                const officeImg = txt(
                  `contact_office${num}_image`,
                  FALLBACK_OFFICE
                );
                return (
                  <div
                    key={num}
                    className="col-md-4"
                    data-aos="fade-up"
                    data-aos-delay={(num - 1) * 100}
                  >
                    <div className="info-card p-0 overflow-hidden h-100">
                      <img
                        key={officeImg}
                        src={officeImg}
                        alt={txt(
                          `contact_office${num}_title`,
                          "Fasilitas Kantor Pusat"
                        )}
                        className="office-gallery-img"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_OFFICE;
                        }}
                      />
                      <div className="p-3">
                        <h3 className="h5 mb-1">
                          {txt(`contact_office${num}_title`)}
                        </h3>
                        <p className="mb-0">
                          {txt(`contact_office${num}_desc`)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* INFO KONTAK & FORM EMAIL */}
          <div className="row g-4 mt-2 align-items-stretch">
            <div className="col-lg-5">
              <div className="d-flex flex-column gap-4 h-100">
                <div
                  className="info-card flex-fill d-flex flex-column justify-content-center"
                  data-aos="fade-up"
                  data-aos-delay="0"
                >
                  <div className="icon-box">
                    <i className="bi bi-geo-alt" />
                  </div>
                  <h3>Alamat Kantor Pusat</h3>
                  <p className="mb-0 notranslate">{address}</p>
                </div>

                <div
                  className="info-card flex-fill d-flex flex-column justify-content-center"
                  data-aos="fade-up"
                  data-aos-delay="100"
                >
                  <div className="icon-box">
                    <i className="bi bi-envelope" />
                  </div>
                  <h3>Email</h3>
                  <p className="mb-0">
                    <a href={`mailto:${email}`} className="notranslate">
                      {email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="col-lg-7" data-aos="fade-up" data-aos-delay="150">
              <div className="info-card h-100">
                <h3 className="mb-3">Kirim Pesan via Email</h3>

                {formStatus && (
                  <div
                    className={`alert ${
                      formStatus.type === "error"
                        ? "alert-danger"
                        : "alert-success"
                    } py-2 small`}
                    role="alert"
                  >
                    {formStatus.text}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="name" className="form-label">
                        Nama <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="form-control"
                        placeholder="Nama lengkap Anda"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="company" className="form-label">
                        Perusahaan
                      </label>
                      <input
                        type="text"
                        id="company"
                        className="form-control"
                        placeholder="Nama perusahaan (opsional)"
                        value={form.company}
                        onChange={(e) =>
                          setForm({ ...form, company: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="sender_phone" className="form-label">
                        No. Telepon <span className="text-danger">*</span>
                      </label>
                      <input
                        type="tel"
                        id="sender_phone"
                        className="form-control"
                        placeholder="Contoh: 081234567890"
                        value={form.sender_phone}
                        onChange={(e) =>
                          setForm({ ...form, sender_phone: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="sender_email" className="form-label">
                        Email Anda <span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        id="sender_email"
                        className="form-control"
                        placeholder="nama@perusahaan.com"
                        value={form.sender_email}
                        onChange={(e) =>
                          setForm({ ...form, sender_email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="branch_target" className="form-label">
                        Tujuan Kantor
                      </label>
                      <select
                        id="branch_target"
                        className="form-select"
                        value={form.branch_target || defaultTarget}
                        onChange={(e) =>
                          setForm({ ...form, branch_target: e.target.value })
                        }
                      >
                        <option value={defaultTarget}>
                          Kantor Pusat ({headCity}) — {email}
                        </option>
                        {branches.map((branch) => {
                          const targetEmail = branch.email || email;
                          return (
                            <option key={branch.id} value={branch.name}>
                              {branch.name} — {targetEmail}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="col-12">
                      <label htmlFor="message" className="form-label">
                        Pesan <span className="text-danger">*</span>
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        className="form-control"
                        required
                        placeholder="Contoh: Kami membutuhkan batu bara dengan spesifikasi..."
                        value={form.message}
                        onChange={(e) =>
                          setForm({ ...form, message: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-12">
                      <button type="submit" className="btn btn-gold w-100">
                        Kirim
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* PETA KANTOR PUSAT */}
          <div className="row mt-5 mb-5" data-aos="fade-up" data-aos-delay="0">
            <div className="col-12">
              <div className="info-card p-0 overflow-hidden">
                <div className="ratio ratio-16x9">
                  <iframe
                    src={mapEmbed}
                    title="Lokasi Kantor Pusat PT Visa Indo"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="p-3 text-center">
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-gold"
                  >
                    Buka Kantor Pusat di Google Maps{" "}
                    <i className="bi bi-geo-alt ms-2" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* JARINGAN KANTOR PUSAT & CABANG */}
          {branches.length > 0 && (
            <div
              className="pt-3 photo-section"
              id="jaringan-kantor"
              style={{ backgroundImage: `url('${branchesBgUrl}')` }}
            >
              <div
                className="text-center mb-4"
                data-aos="fade-up"
                data-aos-delay="0"
              >
                <span className="eyebrow">
                  {txt("contact_branches_eyebrow", "Jaringan Kami")}
                </span>
                <h2 className="section-title">
                  {txt("contact_branches_title", "Kantor Cabang")}
                </h2>
              </div>

              <div id="network-tree-wrapper" ref={treeWrapperRef}>
                <svg id="network-tree-svg" ref={treeSvgRef}>
                  <defs>
                    <marker
                      id="network-arrow"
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

                {/* BARIS ATAS */}
                <div className="row g-3 g-md-5 justify-content-center network-row network-top-row">
                  {topBranches.map((branch, index) => {
                    const branchMapQuery = branch.map_query || branch.address;
                    const isHeadOffice = Boolean(branch.is_head_office);
                    const cardLabel =
                      branch.display_city || branch.city || branch.name;
                    return (
                      <div
                        key={branch.id || index}
                        className="col-6 col-md-4"
                        data-aos="fade-up"
                        data-aos-delay={index * 100}
                      >
                        <div
                          ref={index === 0 ? topLeftRef : topRightRef}
                          className="info-card text-center h-100 d-flex flex-column p-3 p-md-4"
                        >
                          <div className="icon-box mx-auto">
                            <i
                              className={`bi ${
                                isHeadOffice
                                  ? "bi-building-fill-check"
                                  : "bi-building"
                              }`}
                            />
                          </div>
                          <h3>
                            <span>
                              {isHeadOffice ? "Kantor Pusat" : "Kantor Cabang"}
                            </span>
                            &nbsp;
                            <span className="notranslate">{cardLabel}</span>
                          </h3>

                          {isHeadOffice && (
                            <div className="mb-2">
                              <span className="badge bg-warning text-dark">
                                Kantor Pusat
                              </span>
                            </div>
                          )}

                          <p className="mb-3 notranslate">{branch.address}</p>

                          <div className="mb-3">
                            {branch.phone && (
                              <p className="mb-1">
                                <i className="bi bi-telephone me-1" />
                                <a
                                  href={`tel:${branch.phone}`}
                                  className="notranslate"
                                >
                                  {branch.phone_display || branch.phone}
                                </a>
                              </p>
                            )}

                            {branch.email && (
                              <p className="mb-1 text-break">
                                <i className="bi bi-envelope me-1" />
                                <a
                                  href={`mailto:${branch.email}`}
                                  className="notranslate"
                                >
                                  {branch.email}
                                </a>
                              </p>
                            )}
                          </div>

                          <div className="mt-auto pt-2">
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                branchMapQuery
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="fw-semibold text-decoration-none"
                            >
                              Lihat di peta{" "}
                              <i className="bi bi-box-arrow-up-right ms-1" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BARIS BAWAH */}
                {bottomBranches.length > 0 && (
                  <div className="row g-2 g-md-4 justify-content-center network-row">
                    {bottomBranches.map((branch, index) => {
                      const branchMapQuery = branch.map_query || branch.address;
                      const cardLabel =
                        branch.display_city || branch.city || branch.name;
                      return (
                        <div
                          key={branch.id || index}
                          className="col-4"
                          data-aos="fade-up"
                          data-aos-delay={(index + 2) * 100}
                        >
                          <div className="bottom-network-card info-card text-center h-100 d-flex flex-column p-2 p-sm-3 p-md-4">
                            <div className="icon-box mx-auto">
                              <i className="bi bi-building" />
                            </div>
                            <h3>
                              <span>Kantor Cabang</span>&nbsp;
                              <span className="notranslate">{cardLabel}</span>
                            </h3>
                            <p className="mb-3 notranslate">{branch.address}</p>

                            <div className="mb-3">
                              {branch.phone && (
                                <p className="mb-1">
                                  <i className="bi bi-telephone me-1" />
                                  <a
                                    href={`tel:${branch.phone}`}
                                    className="notranslate"
                                  >
                                    {branch.phone_display || branch.phone}
                                  </a>
                                </p>
                              )}

                              {branch.email && (
                                <p className="mb-1 text-break">
                                  <i className="bi bi-envelope me-1" />
                                  <a
                                    href={`mailto:${branch.email}`}
                                    className="notranslate"
                                  >
                                    {branch.email}
                                  </a>
                                </p>
                              )}
                            </div>

                            <div className="mt-auto pt-2">
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  branchMapQuery
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="fw-semibold text-decoration-none"
                              >
                                Lihat di peta{" "}
                                <i className="bi bi-box-arrow-up-right ms-1" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}