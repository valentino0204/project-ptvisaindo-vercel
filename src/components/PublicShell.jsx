"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AOS from "aos";
import { companyConfig } from "@/data/company";
import AiChatWidget from "./AiChatWidget";

const NAV_MENUS = [
  { label: "Beranda", url: "/", is_button: false },
  { label: "Tentang Kami", url: "/tentang-kami", is_button: false },
  { label: "Layanan", url: "/layanan", is_button: false },
  { label: "Product", url: "/products", is_button: false },
  { label: "3D Product", url: "/#coal-3d", is_button: false },
  { label: "Portofolio", url: "/portofolio", is_button: false },
  { label: "Hubungi Kami", url: "/kontak", is_button: true },
];

export default function PublicShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState("id");

  const isAdminOrLogin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  useEffect(() => {
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
    });
    require("bootstrap/dist/js/bootstrap.bundle.min.js");

    const match = document.cookie.match(/googtrans=\/id\/([^;]+)/);
    if (match) {
      setLang(match[1]);
    }
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    AOS.refresh();
  }, [pathname]);

  function handleNavClick(e, url) {
    if (url.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      const targetId = url.replace("/#", "");
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setMenuOpen(false);
    }
  }

  function handleLanguageChange(newLang) {
    setLang(newLang);
    if (newLang === "id") {
      document.cookie =
        "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie =
        "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" +
        window.location.hostname +
        ";";
      window.location.reload();
      return;
    }

    document.cookie = `googtrans=/id/${newLang}; path=/;`;
    document.cookie = `googtrans=/id/${newLang}; path=/; domain=${window.location.hostname};`;

    const gtSelect = document.querySelector(".goog-te-combo");
    if (gtSelect) {
      gtSelect.value = newLang;
      gtSelect.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
  }

  if (isAdminOrLogin) {
    return <>{children}</>;
  }

  const branchCities = companyConfig.branches
    .map((b) => b.city || b.name)
    .filter(Boolean);

  return (
    <>
      {/* TOP BAR PILIHAN BAHASA */}
      <div className="top-lang-bar">
        <div className="container d-flex justify-content-end">
          <div className="language-switcher notranslate">
            <select
              id="languageSelect"
              className="form-select form-select-sm"
              aria-label="Pilih Bahasa"
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value)}
            >
              <option value="id">Indonesia</option>
              <option value="en">English</option>
              <option value="ja">日本語 (Japanese)</option>
              <option value="zh-CN">中文 (Chinese)</option>
              <option value="ko">한국어 (Korean)</option>
            </select>
          </div>
          <div id="google_translate_element" style={{ display: "none" }} />
        </div>
      </div>

      {/* NAVBAR UTAMA */}
      <nav className="navbar navbar-expand-lg sticky-top bg-white">
        <div className="container py-2">
          <Link className="navbar-brand" href="/">
            <img
              src="/images/logo-visa.png"
              alt="Logo PT VISA INDO"
              className="brand-logo"
            />
            <span className="brand-text notranslate">PT VISA INDO</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNavbar"
            aria-expanded={menuOpen}
            aria-label="Buka navigasi"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div
            className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}
            id="mainNavbar"
          >
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              {NAV_MENUS.map((nav) => {
                const isCurrent = pathname === nav.url;
                if (nav.is_button) {
                  return (
                    <li key={nav.url} className="nav-item my-2 my-lg-0 ms-lg-2">
                      <Link className="btn btn-gold" href={nav.url}>
                        {nav.label}
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={nav.url} className="nav-item">
                    <Link
                      className={`nav-link ${isCurrent ? "active fw-semibold" : ""}`}
                      href={nav.url}
                      onClick={(e) => handleNavClick(e, nav.url)}
                    >
                      {nav.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </nav>

      <main>{children}</main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-5" data-aos="fade-up" data-aos-delay="0">
              <img
                src="/images/logo-visa.png"
                alt="Logo PT VISA INDO"
                className="footer-logo mb-3"
              />
              <h3 className="notranslate">PT VISA INDO</h3>
              <p className="footer-desc">
                Perusahaan di bidang penjualan dan perdagangan batu bara dengan
                fokus pada komunikasi profesional dan kemitraan bisnis.
              </p>
            </div>

            <div
              className="col-12 col-sm-5 col-lg-3"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <h4 className="footer-title">Menu</h4>
              <ul className="footer-links list-unstyled">
                {NAV_MENUS.map((nav) => (
                  <li key={nav.url}>
                    <Link
                      href={nav.url}
                      onClick={(e) => handleNavClick(e, nav.url)}
                    >
                      {nav.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="col-12 col-sm-7 col-lg-4"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <h4 className="footer-title">Kontak &amp; Jaringan</h4>
              <ul className="footer-links footer-contact list-unstyled">
                <li>
                  <i className="bi bi-geo-alt" />
                  <span className="notranslate">
                    <strong className="text-white d-block">Kantor Pusat:</strong>
                    {companyConfig.head_office.address}
                  </span>
                </li>
                {branchCities.length > 0 && (
                  <li>
                    <i className="bi bi-building" />
                    <span>
                      <strong className="text-white d-block">
                        Kantor Cabang:
                      </strong>
                      <span className="notranslate">
                        {branchCities.join(" • ")}
                      </span>
                      <Link
                        href="/kontak#jaringan-kantor"
                        className="d-block small mt-1 text-warning"
                      >
                        Lihat detail cabang &rarr;
                      </Link>
                    </span>
                  </li>
                )}
                <li>
                  <i className="bi bi-envelope" />
                  <a
                    href={`mailto:${companyConfig.head_office.email}`}
                    className="notranslate"
                  >
                    {companyConfig.head_office.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            &copy; {new Date().getFullYear()}{" "}
            <span className="notranslate">PT Visa Indo</span>. Hak cipta
            dilindungi.
          </div>
        </div>
      </footer>

      {/* AI CHAT AGENT OPENROUTER */}
      <AiChatWidget />
    </>
  );
}