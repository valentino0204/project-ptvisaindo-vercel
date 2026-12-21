import { companyConfig } from "./company";

const PLACEHOLDER_ADDRESS_PATTERN = /alamat lengkap/i;
const PLACEHOLDER_WA_NUMBERS = new Set(["628123456789", "+628123456789"]);
const ANALYTICS_RETENTION_DAYS = 90;
const MAX_DAILY_VISITORS = 5000;

export const STORAGE_KEY = "ptvisaindo_site_data_v1";
export const CURRENT_USER_KEY = "ptvisaindo_current_user_v1";
export const ANALYTICS_KEY = "ptvisaindo_analytics_v1";
export const VISITOR_KEY = "ptvisaindo_visitor_id";

function isValidBranchAddress(address) {
  return (
    typeof address === "string" &&
    address.trim().length > 0 &&
    !PLACEHOLDER_ADDRESS_PATTERN.test(address)
  );
}

function sanitizeWhatsapp(value) {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  return PLACEHOLDER_WA_NUMBERS.has(trimmed) ? "" : trimmed;
}

function buildDefaultBranches() {
  const configured = Array.isArray(companyConfig.branches)
    ? companyConfig.branches.filter(
        (b) => b && b.isActive !== false && isValidBranchAddress(b.address)
      )
    : [];

  return [
    {
      id: 1,
      city: companyConfig.head_office.city,
      display_city: companyConfig.head_office.city,
      name: companyConfig.head_office.name,
      address: companyConfig.head_office.address,
      phone: companyConfig.head_office.phone_link || "",
      phone_display: companyConfig.head_office.phone_display || "",
      whatsapp: sanitizeWhatsapp(companyConfig.head_office.whatsapp),
      email: companyConfig.head_office.email || "",
      map_query: companyConfig.head_office.map_query || "",
      sort_order: 1,
      is_head_office: true,
      is_active: true,
    },
    ...configured.map((b, idx) => ({
      id: idx + 2,
      city: b.city,
      display_city: b.city,
      name: b.name,
      address: b.address,
      phone: b.phone_link || b.phone || "",
      phone_display: b.phone_display || "",
      whatsapp: sanitizeWhatsapp(b.whatsapp),
      email: b.email || "",
      map_query: b.map_query || "",
      sort_order: idx + 2,
      is_head_office: false,
      is_active: true,
    })),
  ];
}

const headOfficeAddress = companyConfig.head_office.address;
const headOfficeEmail = companyConfig.head_office.email;
const headOfficeCity = companyConfig.head_office.city;
const headOfficeWhatsapp = sanitizeWhatsapp(companyConfig.head_office.whatsapp);

export const DEFAULT_SITE_DATA = {
  settings: {
    site_logo: "/images/logo-visa.png",
    site_brand_name: companyConfig.brand?.shortName || "PT VISA INDO",
    site_brand_sub: "",
    footer_description:
      "Perusahaan di bidang penjualan dan perdagangan batu bara dengan fokus pada komunikasi profesional dan kemitraan bisnis.",
    footer_menu_title: "Menu",
    footer_contact_title: "Kontak & Jaringan",
    footer_address: headOfficeAddress,
    footer_email: headOfficeEmail,
    footer_whatsapp: headOfficeWhatsapp,
    footer_copyright: "Hak cipta dilindungi.",

    // Home
    home_hero_slide1: "/images/tongkang-1.jpg",
    home_hero_slide2: "/images/tongkang-2.jpg",
    home_hero_slide3: "/images/tongkang-3.jpg",
    home_hero_eyebrow: "Coal Trading & Business Partnership",
    home_hero_title: "Mitra Perdagangan Batu Bara yang",
    home_hero_highlight: "Profesional.",
    home_hero_desc:
      "PT Visa Indo hadir untuk mendukung kebutuhan perdagangan batu bara melalui komunikasi yang transparan, koordinasi yang baik, dan kemitraan bisnis yang berkelanjutan.",
    home_hero_btn1_text: "Jelajahi Layanan",
    home_hero_btn2_text: "Hubungi Kami",
    home_hero_note: "Komunikasi profesional · Kemitraan jangka panjang",

    home_about_eyebrow: "Tentang Perusahaan",
    home_about_title: "Mendukung Kebutuhan Perdagangan Batu Bara",
    home_about_p1:
      "PT Visa Indo berfokus pada kegiatan penjualan dan perdagangan batu bara. Kami mengutamakan pemahaman kebutuhan mitra, koordinasi transaksi, dan hubungan bisnis yang profesional.",
    home_about_p2:
      "Kami percaya bahwa kerja sama yang baik dibangun melalui komunikasi yang jelas, komitmen, dan proses bisnis yang memperhatikan ketentuan yang berlaku.",
    home_about_btn_text: "Selengkapnya Tentang Kami",
    home_about_card1_icon: "bi-graph-up-arrow",
    home_about_card1_title: "Fokus pada Kebutuhan Mitra",
    home_about_card1_desc:
      "Memahami kebutuhan bisnis dan spesifikasi komoditas sebelum menjajaki kerja sama.",
    home_about_card2_icon: "bi-people",
    home_about_card2_title: "Kemitraan Jangka Panjang",
    home_about_card2_desc:
      "Membangun hubungan profesional dengan komunikasi dan koordinasi yang berkesinambungan.",

    home_services_video: "/videos/coal-barge-bg-1.mp4",
    home_services_eyebrow: "Bidang Usaha",
    home_services_title: "Layanan Utama Kami",
    home_services_desc:
      "Dukungan perdagangan batu bara yang berorientasi pada kebutuhan pelanggan dan koordinasi bisnis.",
    home_services_btn_text: "Lihat Semua Layanan",

    home_cta_eyebrow: "Kerja Sama Bisnis",
    home_cta_title: "Mari Diskusikan Kebutuhan Batu Bara Anda",
    home_cta_desc: "Hubungi PT Visa Indo untuk memulai pembicaraan bisnis.",
    home_cta_btn_text: "Hubungi Kami",

    // About
    about_header_eyebrow: "Tentang Kami",
    about_header_title: "Mitra Terpercaya Perdagangan Batu Bara",
    about_header_description:
      "PT Visa Indo berkomitmen menghadirkan pasokan batu bara berkualitas dengan keandalan rantai pasok dan standar layanan profesional untuk memenuhi kebutuhan energi industri.",
    about_profile_eyebrow: "Profil Perusahaan",
    about_profile_title: "Solusi Energi yang Konsisten & Berintegritas",
    about_profile_p1:
      "PT Visa Indo bergerak di bidang perdagangan dan distribusi batu bara untuk berbagai sektor industri dalam maupun luar negeri.",
    about_profile_p2:
      "Didukung oleh jaringan operasional di berbagai wilayah penghasil dan jalur distribusi utama, kami memastikan setiap pengiriman berjalan tepat waktu sesuai spesifikasi yang disepakati.",

    about_feature1_icon: "bi-shield-check",
    about_feature1_title: "Integritas & Transparansi",
    about_feature1_desc:
      "Komunikasi terbuka dan kepatuhan penuh pada setiap tahap transaksi.",
    about_feature2_icon: "bi-award",
    about_feature2_title: "Kualitas Terjaga",
    about_feature2_desc:
      "Spesifikasi komoditas yang terukur sesuai kebutuhan mitra.",
    about_feature3_icon: "bi-globe-asia-australia",
    about_feature3_title: "Jaringan Regional",
    about_feature3_desc:
      "Kehadiran kantor pusat dan jaringan mitra di titik strategis Asia.",
    about_feature4_icon: "bi-clock-history",
    about_feature4_title: "Koordinasi Tepat Waktu",
    about_feature4_desc:
      "Pemantauan pengiriman tongkang dan kapal secara berkala.",

    about_vision_icon: "bi-eye",
    about_vision_title: "Visi Kami",
    about_vision_desc:
      "Menjadi perusahaan perdagangan batu bara yang terpercaya, profesional, dan berdaya saing tinggi di tingkat nasional maupun regional melalui kemitraan bisnis yang berkelanjutan.",
    about_mission_icon: "bi-bullseye",
    about_mission_title: "Misi Kami",
    about_mission_items: [
      "Menyediakan pasokan batu bara dengan spesifikasi yang akurat dan konsisten.",
      "Membangun jaringan distribusi yang luas dan responsif di wilayah operasional strategis.",
      "Menjalin kemitraan jangka panjang yang saling menguntungkan bersama pelanggan dan mitra usaha.",
    ].join("\n"),

    about_office_eyebrow: "Jangkauan Operasional",
    about_office_title: "Kantor Pusat & Cabang",
    about_head_office_badge: "Kantor Pusat",
    about_branch_badge: "Kantor Cabang",
    about_office_btn_text: "Lihat Alamat Lengkap & Peta",

    // Services
    services_hero_video: "/videos/coal-barge-bg-2.mp4",
    services_hero_eyebrow: "Layanan Perusahaan",
    services_hero_title: "Solusi Perdagangan Batu Bara",
    services_hero_description:
      "PT Visa Indo mendukung kebutuhan perdagangan batu bara melalui koordinasi bisnis, komunikasi profesional, dan kerja sama yang disesuaikan dengan kebutuhan mitra.",
    services_intro_eyebrow: "Apa yang Kami Kerjakan?",
    services_intro_title: "Mendukung Kebutuhan Bisnis Anda",
    services_intro_p1:
      "PT Visa Indo berperan dalam menjembatani kebutuhan pasokan batu bara antara produsen dan pengguna akhir industri dengan standar komunikasi yang transparan dan terukur.",
    services_intro_p2:
      "Setiap kerja sama dirancang berdasarkan spesifikasi kalori, volume pengiriman, serta jadwal logistik yang disepakati bersama.",
    services_intro_btn_text: "Konsultasikan Kebutuhan",
    services_panel_icon: "bi-building-check",
    services_panel_title: "Mitra Bisnis Anda",
    services_panel_description:
      "Fokus pada ketepatan spesifikasi, kelancaran koordinasi pengiriman, dan hubungan kerja sama jangka panjang.",

    services_list_eyebrow: "Lingkup Layanan",
    services_list_title: "Layanan Utama Kami",
    services_list_description:
      "Rangkaian layanan perdagangan dan koordinasi pasokan batu bara untuk mendukung operasional bisnis Anda.",

    services_process_eyebrow: "Proses Kerja Sama",
    services_process_title: "Bagaimana Kami Bekerja?",
    services_process_description:
      "Alur kerja terstruktur untuk memastikan setiap transaksi berjalan lancar dan sesuai kesepakatan.",
    services_step1_icon: "bi-chat-dots",
    services_step1_title: "1. Konsultasi Kebutuhan",
    services_step1_desc:
      "Diskusi spesifikasi kalori, volume, dan jadwal pasokan yang dibutuhkan mitra.",
    services_step2_icon: "bi-file-earmark-check",
    services_step2_title: "2. Penawaran & Kesepakatan",
    services_step2_desc:
      "Penyusunan skema kerja sama yang transparan dan saling menguntungkan.",
    services_step3_icon: "bi-truck",
    services_step3_title: "3. Koordinasi Pengiriman",
    services_step3_desc:
      "Pengaturan jadwal pemuatan tongkang/kapal dan pemantauan kualitas.",
    services_step4_icon: "bi-patch-check",
    services_step4_title: "4. Evaluasi & Kemitraan",
    services_step4_desc:
      "Dukungan berkelanjutan untuk kebutuhan pasokan jangka panjang.",

    services_cta_eyebrow: "Hubungi Kami",
    services_cta_title: "Punya Kebutuhan Perdagangan Batu Bara?",
    services_cta_description:
      "Tim kami siap berdiskusi mengenai spesifikasi dan rencana pasokan perusahaan Anda.",
    services_cta_btn_text: "Hubungi PT Visa Indo",

    // Products
    product_banner_image: "/images/tongkang-1.jpg",
    product_banner_type: "image",
    product_banner_title: "Produk Kami",
    product_banner_description:
      "PT Visa Indo membantu kebutuhan pasokan bahan baku industri dengan komunikasi yang jelas dan koordinasi pengiriman yang baik.",
    product_cta_title: "Butuh Produk dengan Spesifikasi Tertentu?",
    product_cta_description:
      "Sampaikan kebutuhan Anda, tim kami akan menghubungi Anda.",
    product_cta_btn_text: "Hubungi Kami",

    // Portfolio
    portfolio_eyebrow: "Portofolio",
    portfolio_title: "Rekam Jejak Kegiatan Kami",
    portfolio_description:
      "Sebagian kegiatan dan kerja sama yang menggambarkan komitmen PT Visa Indo dalam perdagangan batu bara.",
    portfolio_stat1_target: "10",
    portfolio_stat1_suffix: "+",
    portfolio_stat1_label: "Mitra Bisnis",
    portfolio_stat2_target: "5",
    portfolio_stat2_suffix: "+",
    portfolio_stat2_label: "Tahun Pengalaman",
    portfolio_stat3_target: "20",
    portfolio_stat3_suffix: "+",
    portfolio_stat3_label: "Transaksi Selesai",
    portfolio_stat4_target: "100",
    portfolio_stat4_suffix: "%",
    portfolio_stat4_label: "Komitmen Komunikasi",
    portfolio_cta_btn_text: "Diskusikan Kerja Sama",

    // Contact
    contact_hero_media: "/images/bg-visa-batubara.png",
    contact_hero_eyebrow: "Hubungi Kami",
    contact_hero_title: "Mari Diskusikan Kebutuhan Anda",
    contact_hero_desc:
      "Sampaikan kebutuhan batu bara atau rencana kerja sama Anda. Tim kami akan menghubungi Anda secepatnya.",
    contact_gallery_eyebrow: "Lingkungan Kerja",
    contact_gallery_title: "Fasilitas Kantor Pusat",
    contact_office1_image: "/images/office/kantor-pintu.jpg",
    contact_office1_title: "Area Penerimaan Tamu",
    contact_office1_desc:
      "Lingkungan kerja profesional untuk menyambut mitra bisnis dan klien.",
    contact_office2_image: "/images/office/ruang-rapat-1.jpg",
    contact_office2_title: "Ruang Operasional & Koordinasi",
    contact_office2_desc:
      "Pusat koordinasi perdagangan dan pemantauan distribusi harian.",
    contact_office3_image: "/images/office/ruang-rapat-2.jpg",
    contact_office3_title: "Ruang Pertemuan Bisnis",
    contact_office3_desc:
      "Fasilitas diskusi strategis untuk perencanaan kemitraan jangka panjang.",
    contact_head_city: headOfficeCity,
    contact_address: headOfficeAddress,
    contact_email: headOfficeEmail,
    contact_whatsapp: headOfficeWhatsapp,
    contact_map_embed: headOfficeAddress
      ? `https://www.google.com/maps?q=${encodeURIComponent(
          headOfficeAddress
        )}&output=embed`
      : "",
    contact_map_link: headOfficeAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          headOfficeAddress
        )}`
      : "",
    contact_branches_bg: "/images/world-map.png",
    contact_branches_eyebrow: "Jaringan Kami",
    contact_branches_title: "Kantor Cabang",
  },

  services: [
    {
      id: 1,
      icon: "bi-minecart-loaded",
      title: "Penjualan & Perdagangan Batu Bara",
      description:
        "Penyediaan dan perdagangan komoditas batu bara sesuai spesifikasi dan kebutuhan mitra bisnis domestik maupun internasional.",
      is_active: true,
    },
    {
      id: 2,
      icon: "bi-diagram-3",
      title: "Koordinasi Pasokan & Logistik",
      description:
        "Pengaturan alur komunikasi, jadwal pengiriman tongkang dan kapal, serta pemantauan kelancaran distribusi.",
      is_active: true,
    },
    {
      id: 3,
      icon: "bi-handshake",
      title: "Kemitraan & Konsultasi Bisnis",
      description:
        "Pendampingan penjajakan kerja sama jangka panjang maupun spot dengan mengutamakan transparansi dan kepatuhan.",
      is_active: true,
    },
  ],

  products: [
    {
      id: 1,
      title: "Metallurgical Coal",
      description:
        "Batu bara metalurgi berkualitas tinggi untuk mendukung kebutuhan industri peleburan baja dan proses metalurgi.",
      secondary_description:
        "Tersedia dalam berbagai spesifikasi teknis sesuai standar kebutuhan pabrik peleburan.",
      image: "/images/tongkang-1.jpg",
      is_active: true,
    },
    {
      id: 2,
      title: "Metallurgical Coke",
      description:
        "Kokas metalurgi dengan kadar karbon tinggi dan stabilitas termal optimal untuk aplikasi industri berat.",
      secondary_description:
        "Mendukung efisiensi energi dan konsistensi kualitas produksi industri.",
      image: "/images/tongkang-2.jpg",
      is_active: true,
    },
    {
      id: 3,
      title: "Anthracite",
      description:
        "Batu bara antrasit dengan kandungan karbon tetap tinggi dan kadar pengotor rendah untuk kebutuhan industri khusus.",
      secondary_description:
        "Cocok untuk aplikasi metalurgi, filtrasi, maupun proses pembakaran khusus.",
      image: "/images/tongkang-3.jpg",
      is_active: true,
    },
    {
      id: 4,
      title: "Ferro Alloys",
      description:
        "Pasokan ferro alloys untuk mendukung peningkatan kualitas dan ketahanan material pada industri logam.",
      secondary_description:
        "Koordinasi pengiriman terpadu sesuai kebutuhan jadwal produksi mitra.",
      image: "/images/tongkang-1.jpg",
      is_active: true,
    },
  ],

  portfolios: [
    {
      id: 1,
      category: "Domestik",
      year: "2025",
      title: "Pasokan Batu Bara Industri Manufaktur",
      description:
        "Koordinasi pengadaan dan pengiriman rutin batu bara untuk kebutuhan operasional pabrik.",
      image: "/images/tongkang-1.jpg",
      is_active: true,
    },
    {
      id: 2,
      category: "Logistik & Tongkang",
      year: "2025",
      title: "Pengiriman Kargo Tongkang Kalimantan",
      description:
        "Manajemen jadwal pemuatan tongkang dan pemantauan kelancaran pengiriman hingga pelabuhan tujuan.",
      image: "/images/tongkang-2.jpg",
      is_active: true,
    },
    {
      id: 3,
      category: "Kemitraan Strategis",
      year: "2026",
      title: "Kontrak Pasokan Jangka Panjang",
      description:
        "Kerja sama pasokan berkelanjutan dengan standar kontrol kualitas dan komunikasi transparan.",
      image: "/images/tongkang-3.jpg",
      is_active: true,
    },
  ],

  branches: buildDefaultBranches(),

  users: [
    {
      id: 1,
      name: "Administrator PT Visa Indo",
      email: "admin@ptvisaindo.com",
      password: "admin123",
      role: "Super Admin",
      created_at: "2026-12-01",
    },
  ],

  messages: [],
};

function parseAnalyticsStorage() {
  const raw = window.localStorage.getItem(ANALYTICS_KEY);
  const parsed = raw ? JSON.parse(raw) : {};
  return {
    days: parsed?.days && typeof parsed.days === "object" ? parsed.days : {},
    pages: parsed?.pages && typeof parsed.pages === "object" ? parsed.pages : {},
    desktop: Math.max(0, Number(parsed?.desktop) || 0),
    mobile: Math.max(0, Number(parsed?.mobile) || 0),
  };
}

function getOrCreateVisitorId() {
  let visitorId = window.localStorage.getItem(VISITOR_KEY);
  if (!visitorId) {
    visitorId = `v_${Math.random().toString(36).slice(2, 11)}`;
    window.localStorage.setItem(VISITOR_KEY, visitorId);
  }
  return visitorId;
}

export function getSiteStorageStats() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY) || "";
  return {
    key: STORAGE_KEY,
    chars: raw.length,
    approxMB: Number((raw.length / (1024 * 1024)).toFixed(2)),
  };
}

export function resetSiteData() {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("ptvisaindo:data-updated"));
    return true;
  } catch {
    return false;
  }
}

export function loadSiteData() {
  if (typeof window === "undefined") return DEFAULT_SITE_DATA;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_DATA;

    const parsed = JSON.parse(raw);
    const mergedSettings = {
      ...DEFAULT_SITE_DATA.settings,
      ...(parsed.settings || {}),
      whatsapp: sanitizeWhatsapp(
        parsed.settings?.whatsapp ?? DEFAULT_SITE_DATA.settings.whatsapp
      ),
      footer_whatsapp: sanitizeWhatsapp(
        parsed.settings?.footer_whatsapp ??
          DEFAULT_SITE_DATA.settings.footer_whatsapp
      ),
      contact_whatsapp: sanitizeWhatsapp(
        parsed.settings?.contact_whatsapp ??
          DEFAULT_SITE_DATA.settings.contact_whatsapp
      ),
    };

    const normalizedBranches = Array.isArray(parsed.branches)
      ? parsed.branches
          .filter((b) => b && typeof b === "object")
          .map((b, idx) => ({
            ...b,
            sort_order: b.sort_order ?? idx + 1,
            whatsapp: sanitizeWhatsapp(b.whatsapp),
          }))
      : DEFAULT_SITE_DATA.branches;

    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      settings: mergedSettings,
      services: Array.isArray(parsed.services)
        ? parsed.services
        : DEFAULT_SITE_DATA.services,
      products: Array.isArray(parsed.products)
        ? parsed.products
        : DEFAULT_SITE_DATA.products,
      portfolios: Array.isArray(parsed.portfolios)
        ? parsed.portfolios
        : DEFAULT_SITE_DATA.portfolios,
      users: Array.isArray(parsed.users) ? parsed.users : DEFAULT_SITE_DATA.users,
      messages: Array.isArray(parsed.messages)
        ? parsed.messages
        : DEFAULT_SITE_DATA.messages,
      branches: normalizedBranches,
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(nextData, { silentAlert = false } = {}) {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    window.dispatchEvent(new Event("ptvisaindo:data-updated"));
    return true;
  } catch (err) {
    const isQuotaError =
      err?.name === "QuotaExceededError" ||
      err?.code === 22 ||
      err?.code === 1014;

    const msg = isQuotaError
      ? "Penyimpanan browser (localStorage) penuh. Hapus media base64 lama atau gunakan URL/storage eksternal."
      : "Gagal menyimpan data ke penyimpanan browser.";

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-error", { detail: msg })
    );
    if (!silentAlert && typeof window.alert === "function") {
      window.alert(msg);
    }
    return false;
  }
}

export function recordPageVisit(path, pageName) {
  if (typeof window === "undefined") return;
  if (!path || path.startsWith("/admin") || path.startsWith("/login")) return;

  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent || "");
    const visitorId = getOrCreateVisitorId();
    const analytics = parseAnalyticsStorage();

    const currentDay = analytics.days[today] || { views: 0, visitors: [] };
    const visitorsList = Array.isArray(currentDay.visitors)
      ? [...currentDay.visitors]
      : [];

    if (!visitorsList.includes(visitorId)) {
      visitorsList.push(visitorId);
    }

    analytics.days[today] = {
      views: (Number(currentDay.views) || 0) + 1,
      visitors: visitorsList.slice(-MAX_DAILY_VISITORS),
    };

    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - ANALYTICS_RETENTION_DAYS);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    for (const dateKey of Object.keys(analytics.days)) {
      if (dateKey < cutoffIso) delete analytics.days[dateKey];
    }

    const prevPage = analytics.pages[path] || {
      path,
      page_name: pageName || path,
      total: 0,
    };
    analytics.pages[path] = {
      path,
      page_name: pageName || prevPage.page_name || path,
      total: (Number(prevPage.total) || 0) + 1,
    };

    if (isMobile) analytics.mobile += 1;
    else analytics.desktop += 1;

    window.localStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
  } catch {
    // Abaikan error storage
  }
}

export function loadAnalytics() {
  const emptyAnalytics = {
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

  if (typeof window === "undefined") return emptyAnalytics;

  try {
    const { days, pages, desktop, mobile } = parseAnalyticsStorage();
    const labels = [];
    const views = [];
    const visitors = [];
    let totalViews7d = 0;

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const dayEntry = days[iso] || { views: 0, visitors: [] };
      const dayViews = Number(dayEntry.views) || 0;
      const dayVisitors = Array.isArray(dayEntry.visitors)
        ? dayEntry.visitors.length
        : 0;

      labels.push(
        d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })
      );
      views.push(dayViews);
      visitors.push(dayVisitors);
      totalViews7d += dayViews;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const todayEntry = days[todayIso] || { views: 0, visitors: [] };
    const topPages = Object.values(pages)
      .filter((p) => p && typeof p === "object")
      .sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
      .slice(0, 5);

    return {
      todayViews: Number(todayEntry.views) || 0,
      todayVisitors: Array.isArray(todayEntry.visitors)
        ? todayEntry.visitors.length
        : 0,
      totalViews7d,
      chartLabels: labels,
      chartViews: views,
      chartVisitors: visitors,
      topPages,
      desktop: desktop === 0 && mobile === 0 ? 1 : desktop,
      mobile,
    };
  } catch {
    return emptyAnalytics;
  }
}

export function setCurrentUser(user) {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function getCurrentUser(siteData = null) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Abaikan error storage
  }
  const source = siteData || loadSiteData();
  return source.users?.[0] || null;
}