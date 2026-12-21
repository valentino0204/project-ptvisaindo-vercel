"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadAnalytics,
  loadSiteData,
} from "@/data/siteStore";

const EMPTY_ANALYTICS = {
  todayViews: 0,
  todayVisitors: 0,
  totalViews7d: 0,
  chartLabels: [],
  chartViews: [],
  chartVisitors: [],
  topPages: [],
  desktop: 1,
  mobile: 0,
};

const TOP_CARD_TEMPLATES = [
  {
    id: "services",
    icon: "bi-briefcase",
    bg: "sufee-bg-cyan",
    url: "/admin/services",
    path: "M0,34 C25,38 45,10 75,14 C105,18 125,40 155,28 C175,20 190,26 200,14",
  },
  {
    id: "messages",
    icon: "bi-envelope",
    bg: "sufee-bg-coral",
    url: "/admin/messages",
    path: "M0,36 C30,32 50,12 75,16 C95,20 110,36 130,14 C150,4 175,34 200,22",
  },
  {
    id: "traffic",
    icon: "bi-bar-chart-line",
    bg: "sufee-bg-amber",
    url: "#trafik-section",
    path: "M0,26 C35,40 65,12 95,18 C120,24 140,36 165,14 C180,6 192,24 200,28",
  },
  {
    id: "portfolios",
    icon: "bi-images",
    bg: "sufee-bg-sage",
    url: "/admin/portfolios",
    path: "M0,36 C35,28 65,10 95,14 C125,18 150,36 175,26 C188,20 195,18 200,16",
  },
];

const DASHBOARD_STYLES = `
  .sufee-wrap {
    background-color: #f1f2f7;
    border-radius: 12px;
    padding: 1.25rem;
  }
  .sufee-topbar-title {
    font-size: 1.45rem;
    font-weight: 600;
    color: #272c33;
    margin: 0;
  }
  .sufee-alert-bar {
    background-color: #d4edda;
    border: 1px solid #c3e6cb;
    color: #155724;
    border-radius: 8px;
    padding: 0.75rem 1rem;
  }
  .sufee-alert-badge {
    background-color: #28a745;
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
  }
  .sufee-stat-card {
    border-radius: 10px;
    padding: 1.15rem 1.2rem 0.85rem;
    color: #ffffff;
    height: 100%;
    position: relative;
    overflow: hidden;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .sufee-stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.1);
  }
  .sufee-bg-cyan { background: linear-gradient(135deg, #2b9eb3 0%, #23879a 100%); }
  .sufee-bg-coral { background: linear-gradient(135deg, #d96b6b 0%, #c45858 100%); }
  .sufee-bg-amber { background: linear-gradient(135deg, #d99b26 0%, #c28619 100%); }
  .sufee-bg-sage { background: linear-gradient(135deg, #3da36d 0%, #318a5b 100%); }
  .sufee-stat-value { font-size: 1.75rem; font-weight: 700; line-height: 1.2; color: #ffffff; }
  .sufee-stat-label { font-size: 0.88rem; color: rgba(255, 255, 255, 0.92); }
  .sufee-stat-link { color: rgba(255, 255, 255, 0.92); font-size: 0.85rem; text-decoration: none; }
  .sufee-stat-link:hover { color: #ffffff; }
  .sufee-sparkline { width: 100%; height: 46px; margin-top: 0.65rem; display: block; }
  .sufee-panel {
    background: #ffffff;
    border: 1px solid #e3e6ed;
    border-radius: 10px;
    padding: 1.25rem;
    height: 100%;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
  .sufee-progress-thin { height: 7px; }
  .sufee-module-card {
    background: #ffffff;
    border: 1px solid #e3e6ed;
    border-radius: 10px;
    overflow: hidden;
    height: 100%;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .sufee-module-card:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08); }
  .sufee-module-head { padding: 1.2rem; color: #ffffff; text-align: center; font-size: 1.75rem; }
  .sufee-head-navy { background-color: #2c4a6e; }
  .sufee-head-slate { background-color: #1f2937; }
  .sufee-head-blue { background-color: #1e6fa8; }
  .sufee-head-rose { background-color: #b84a5a; }
  .sufee-module-body { padding: 0.95rem 0.75rem; }
  .sufee-module-divider { border-right: 1px solid #e9ecef; }
  .sufee-module-num { font-size: 1.1rem; font-weight: 700; color: #272c33; }
  .sufee-module-sub { font-size: 0.78rem; color: #6c757d; }
`;

function readAdminName() {
  if (typeof window === "undefined") return "Administrator";
  try {
    const session = JSON.parse(
      window.localStorage.getItem("ptvisaindo_admin_session") || "{}"
    );
    return session?.name || "Administrator";
  } catch {
    return "Administrator";
  }
}

function LegendDot({ color, label }) {
  return (
    <span>
      <span
        className="d-inline-block me-1"
        style={{ width: 10, height: 10, backgroundColor: color, borderRadius: 2 }}
      />
      {label}
    </span>
  );
}

function StatCard({ card, total, label }) {
  return (
    <div className="col-sm-6 col-xl-3">
      <div
        className={`sufee-stat-card ${card.bg} d-flex flex-column justify-content-between`}
      >
        <div className="d-flex align-items-start justify-content-between">
          <div>
            <div className="sufee-stat-value notranslate">{total}</div>
            <div className="sufee-stat-label">{label}</div>
          </div>
          <Link href={card.url} className="sufee-stat-link" title={`Lihat ${label}`}>
            <i className={`bi ${card.icon} fs-5`} />
          </Link>
        </div>
        <svg
          className="sufee-sparkline"
          viewBox="0 0 200 46"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={card.path}
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

function TrafficChartPanel({ analytics }) {
  const chartLabels = Array.isArray(analytics.chartLabels) ? analytics.chartLabels : [];
  const chartViews = Array.isArray(analytics.chartViews) ? analytics.chartViews : [];
  const chartVisitors = Array.isArray(analytics.chartVisitors)
    ? analytics.chartVisitors
    : [];
  const maxChartVal = Math.max(1, ...chartViews, ...chartVisitors);

  return (
    <div className="col-lg-8">
      <div className="sufee-panel">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h6 className="fw-bold mb-0 text-dark">
              Analisa Trafik Jelajah Website (7 Hari Terakhir)
            </h6>
            <small className="text-muted">
              Perbandingan total halaman dilihat vs pengunjung unik harian
            </small>
          </div>
          <div className="d-flex gap-3 small">
            <span>
              <strong className="text-primary">{analytics.todayViews}</strong> Views Hari Ini
            </span>
            <span>
              <strong className="text-success">{analytics.todayVisitors}</strong> Unik Hari Ini
            </span>
          </div>
        </div>

        {chartLabels.length > 0 ? (
          <div
            className="d-flex align-items-end justify-content-between gap-2 pt-3 px-2"
            style={{ height: 240, borderBottom: "1px solid #e9ecef" }}
          >
            {chartLabels.map((lbl, idx) => {
              const views = Number(chartViews[idx]) || 0;
              const visitors = Number(chartVisitors[idx]) || 0;
              const viewsHeight = Math.max(6, Math.round((views / maxChartVal) * 165));
              const visitorsHeight = Math.max(4, Math.round((visitors / maxChartVal) * 165));

              return (
                <div
                  key={lbl || idx}
                  className="flex-fill d-flex flex-column align-items-center"
                >
                  <div className="small text-muted mb-1" style={{ fontSize: 11 }}>
                    {views}v / {visitors}u
                  </div>
                  <div className="d-flex align-items-end gap-1" style={{ height: 170 }}>
                    <div
                      title={`Views: ${views}`}
                      style={{
                        width: 16,
                        height: viewsHeight,
                        backgroundColor: "#2b9eb3",
                        borderRadius: "4px 4px 0 0",
                      }}
                    />
                    <div
                      title={`Pengunjung Unik: ${visitors}`}
                      style={{
                        width: 16,
                        height: visitorsHeight,
                        backgroundColor: "#3da36d",
                        borderRadius: "4px 4px 0 0",
                      }}
                    />
                  </div>
                  <div className="small text-muted mt-2" style={{ fontSize: 11 }}>
                    {lbl}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="d-flex align-items-center justify-content-center text-muted small"
            style={{ height: 240, borderBottom: "1px solid #e9ecef" }}
          >
            Belum ada data trafik 7 hari terakhir.
          </div>
        )}

        <div className="d-flex gap-4 mt-2 small text-muted">
          <LegendDot color="#2b9eb3" label="Halaman Dilihat (Views)" />
          <LegendDot color="#3da36d" label="Pengunjung Unik" />
        </div>
      </div>
    </div>
  );
}

function TopPagesPanel({ analytics }) {
  const topPages = Array.isArray(analytics.topPages) ? analytics.topPages : [];
  const desktopCount = Math.max(0, Number(analytics.desktop) || 0);
  const mobileCount = Math.max(0, Number(analytics.mobile) || 0);
  const totalDeviceVisits = Math.max(1, desktopCount + mobileCount);
  const desktopPct = Math.round((desktopCount / totalDeviceVisits) * 100);
  const mobilePct = 100 - desktopPct;

  return (
    <div className="col-lg-4">
      <div className="sufee-panel d-flex flex-column justify-content-between">
        <div>
          <h6 className="fw-bold mb-1 text-dark">Halaman Paling Sering Dijelajahi</h6>
          <small className="text-muted d-block mb-3">
            Distribusi kunjungan halaman publik
          </small>

          {topPages.length > 0 ? (
            <div className="list-group list-group-flush">
              {topPages.map((page, i) => (
                <div
                  key={page.path || i}
                  className="list-group-item px-0 py-2 d-flex align-items-center justify-content-between"
                >
                  <div className="text-truncate pe-2">
                    <div className="fw-semibold small text-dark">
                      {page.page_name || page.path}
                    </div>
                    <div className="text-muted small">{page.path}</div>
                  </div>
                  <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill notranslate">
                    {page.total}x
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted py-4 small">
              Belum ada data jelajah halaman. Kunjungi halaman publik website untuk
              mulai merekam trafik.
            </div>
          )}
        </div>

        <div className="pt-3 mt-3 border-top">
          <div className="d-flex justify-content-between small mb-1">
            <span className="text-muted">
              <i className="bi bi-laptop me-1" /> Desktop: <strong>{desktopPct}%</strong>
            </span>
            <span className="text-muted">
              <i className="bi bi-phone me-1" /> Mobile: <strong>{mobilePct}%</strong>
            </span>
          </div>
          <div className="progress sufee-progress-thin">
            <div className="progress-bar bg-primary" style={{ width: `${desktopPct}%` }} />
            <div className="progress-bar bg-info" style={{ width: `${mobilePct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ mod }) {
  const cardBody = (
    <div className="sufee-module-card">
      <div className={`sufee-module-head ${mod.headClass}`}>
        <i className={`bi ${mod.icon}`} />
      </div>
      <div className="sufee-module-body">
        <div className="row g-0 text-center">
          <div className="col-6 sufee-module-divider">
            <div className="sufee-module-num notranslate">{mod.leftVal}</div>
            <div className="sufee-module-sub">{mod.leftSub}</div>
          </div>
          <div className="col-6">
            <div className="sufee-module-num">{mod.rightVal}</div>
            <div className="sufee-module-sub">{mod.rightSub}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="col-sm-6 col-xl-3">
      {mod.external ? (
        <a
          href={mod.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-decoration-none d-block h-100"
        >
          {cardBody}
        </a>
      ) : (
        <Link href={mod.url} className="text-decoration-none d-block h-100">
          {cardBody}
        </Link>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [adminName, setAdminName] = useState("Administrator");
  const [showAlert, setShowAlert] = useState(true);
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);

  useEffect(() => {
    const syncAll = () => {
      setData(loadSiteData());
      setAnalytics({ ...EMPTY_ANALYTICS, ...(loadAnalytics() || {}) });
      setAdminName(readAdminName());
    };

    const timer = window.setTimeout(syncAll, 0);
    window.addEventListener("ptvisaindo:data-updated", syncAll);
    window.addEventListener("storage", syncAll);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ptvisaindo:data-updated", syncAll);
      window.removeEventListener("storage", syncAll);
    };
  }, []);

  const services = Array.isArray(data?.services) ? data.services : [];
  const messages = Array.isArray(data?.messages) ? data.messages : [];
  const portfolios = Array.isArray(data?.portfolios) ? data.portfolios : [];
  const branches = Array.isArray(data?.branches) ? data.branches : [];

  const servicesCount = services.filter((s) => s && s.is_active !== false).length;
  const messagesCount = messages.length;
  const unreadMessagesCount = messages.filter((m) => m && !m.is_read).length;
  const portfoliosCount = portfolios.length;
  const activeBranchesCount = branches.filter(
    (b) =>
      b &&
      b.is_active !== false &&
      typeof b.address === "string" &&
      b.address.trim().length > 0 &&
      !/alamat lengkap/i.test(b.address)
  ).length;

  const statValues = {
    services: { total: servicesCount, label: "Layanan Aktif" },
    messages: {
      total: messagesCount,
      label:
        unreadMessagesCount > 0
          ? `Pesan Masuk (${unreadMessagesCount} baru)`
          : "Pesan Masuk",
    },
    traffic: { total: analytics.totalViews7d, label: "Kunjungan (7 Hari)" },
    portfolios: { total: portfoliosCount, label: "Portofolio" },
  };

  const moduleCards = [
    {
      id: "about",
      headClass: "sufee-head-navy",
      icon: "bi-building",
      leftVal: "Tentang",
      leftSub: "Profil & Visi",
      rightVal: "Edit",
      rightSub: "Halaman",
      url: "/admin/about",
    },
    {
      id: "contact",
      headClass: "sufee-head-slate",
      icon: "bi-geo-alt",
      leftVal: activeBranchesCount,
      leftSub: "Kantor Aktif",
      rightVal: "Kelola",
      rightSub: "Lokasi",
      url: "/admin/contact",
    },
    {
      id: "portfolios",
      headClass: "sufee-head-blue",
      icon: "bi-folder-plus",
      leftVal: portfoliosCount,
      leftSub: "Portofolio",
      rightVal: "+ Baru",
      rightSub: "Tambah Data",
      url: "/admin/portfolios",
    },
    {
      id: "website",
      headClass: "sufee-head-rose",
      icon: "bi-globe2",
      leftVal: "Website",
      leftSub: "PT Visa Indo",
      rightVal: "Buka",
      rightSub: "Tab Baru",
      url: "/",
      external: true,
    },
  ];

  return (
    <>
      <style jsx global>{DASHBOARD_STYLES}</style>

      <div className="sufee-wrap">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <h3 className="sufee-topbar-title">Dashboard</h3>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <a href="/" target="_blank" rel="noopener noreferrer">
                  Website
                </a>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Dashboard
              </li>
            </ol>
          </nav>
        </div>

        {showAlert && (
          <div
            className="sufee-alert-bar alert alert-dismissible fade show d-flex align-items-center gap-2 mb-4"
            role="alert"
          >
            <span className="sufee-alert-badge">Aktif</span>
            <span>
              Halo, <strong>{adminName}</strong>. Hari ini tercatat{" "}
              <strong>{analytics.todayViews}</strong> halaman dilihat oleh{" "}
              <strong>{analytics.todayVisitors}</strong> pengunjung unik.
            </span>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setShowAlert(false)}
            />
          </div>
        )}

        <div className="row g-3 mb-4">
          {TOP_CARD_TEMPLATES.map((card) => (
            <StatCard
              key={card.id}
              card={card}
              total={statValues[card.id].total}
              label={statValues[card.id].label}
            />
          ))}
        </div>

        <div id="trafik-section" className="row g-3 mb-4">
          <TrafficChartPanel analytics={analytics} />
          <TopPagesPanel analytics={analytics} />
        </div>

        <div className="row g-3">
          {moduleCards.map((mod) => (
            <ModuleCard key={mod.id} mod={mod} />
          ))}
        </div>
      </div>
    </>
  );
}