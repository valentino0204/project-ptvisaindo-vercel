/**
 * Konfigurasi profil, kantor pusat, dan jaringan cabang PT Visa Indo.
 * Isi data resmi pada bagian yang masih kosong ("") bila sudah final.
 */
export const companyConfig = {
  brand: {
    name: "PT Visa Indo",
    shortName: "PT VISA INDO",
    tagline: "Coal Trading & Business Partnership",
    businessScope:
      "Perdagangan batubara (coal trading), pasokan batubara untuk kebutuhan industri domestik maupun ekspor, serta koordinasi logistik pengiriman tongkang (barge & vessel).",
  },

  head_office: {
    id: "hq-jakarta",
    name: "Kantor Pusat Jakarta",
    city: "Jakarta Pusat",
    country: "Indonesia",
    address:
      "Wisma 46 - Kota BNI, Lt. 30, Suite 30.06, Jl. Jend. Sudirman Kav. 1, Kel. Karet Tengsin, Kec. Tanah Abang, Jakarta Pusat",
    phone_display: "(6221) 251 5053 54 (Hunting)",
    phone_link: "+62212515053",
    whatsapp: "", // Isi nomor WA resmi (contoh: "62812...") bila sudah final; kosongkan jika belum ada
    email: "ptvisaindo@gmail.com",
    map_query: "Wisma 46 Kota BNI, Jl. Jend. Sudirman, Jakarta",
  },

  branches: [
    {
      id: "branch-jakarta-selatan",
      name: "Kantor Perwakilan Jakarta Selatan",
      city: "Jakarta Selatan",
      country: "Indonesia",
      address: "",
      phone_display: "",
      phone_link: "",
      whatsapp: "",
      email: "",
      map_query: "",
      isActive: false,
    },
    {
      id: "branch-india",
      name: "Kantor Perwakilan India",
      city: "India",
      country: "India",
      address: "",
      phone_display: "",
      phone_link: "",
      whatsapp: "",
      email: "",
      map_query: "",
      isActive: false,
    },
    {
      id: "branch-vietnam",
      name: "Kantor Perwakilan Vietnam",
      city: "Vietnam",
      country: "Vietnam",
      address: "",
      phone_display: "",
      phone_link: "",
      whatsapp: "",
      email: "",
      map_query: "",
      isActive: false,
    },
    {
      id: "branch-shanghai",
      name: "Kantor Perwakilan Shanghai",
      city: "Shanghai",
      country: "China",
      address: "",
      phone_display: "",
      phone_link: "",
      whatsapp: "",
      email: "",
      map_query: "",
      isActive: false,
    },
  ],
};

/**
 * Mengambil daftar cabang yang sudah berstatus aktif dan memiliki alamat valid.
 */
export function getActiveBranches() {
  const branches = Array.isArray(companyConfig.branches)
    ? companyConfig.branches
    : [];

  return branches.filter(
    (branch) =>
      branch &&
      branch.isActive !== false &&
      typeof branch.address === "string" &&
      branch.address.trim().length > 0 &&
      !branch.address.toLowerCase().includes("alamat lengkap")
  );
}

/**
 * Menyusun ringkasan profil & kontak resmi untuk kebutuhan system prompt AI.
 */
export function buildCompanyKnowledgeText() {
  const { brand, head_office } = companyConfig;
  const activeBranches = getActiveBranches();

  const lines = [
    `Anda adalah Asisten AI Resmi ${brand?.shortName || "PT VISA INDO"} (${brand?.name || "PT Visa Indo"} - ${brand?.tagline || "Coal Trading & Business Partnership"}).`,
    "Jawab pertanyaan pengunjung, calon mitra, maupun klien secara profesional, ramah, akurat, dan ringkas dalam bahasa yang digunakan pengguna (Indonesia/Inggris).",
    "",
    "Profil & Kontak Resmi PT Visa Indo:",
    `- Nama Perusahaan: ${brand?.name || "PT Visa Indo"}`,
    `- Bidang Usaha: ${brand?.businessScope || "Perdagangan batubara (coal trading)."}`,
    `- Kantor Pusat (${head_office.name}): ${head_office.address}`,
  ];

  if (head_office.phone_display) {
    lines.push(`- Telepon Kantor Pusat: ${head_office.phone_display}`);
  }
  if (head_office.email) {
    lines.push(`- Email Resmi: ${head_office.email}`);
  }
  if (head_office.whatsapp) {
    lines.push(`- WhatsApp: +${head_office.whatsapp}`);
  }

  if (activeBranches.length > 0) {
    lines.push("- Jaringan Kantor Cabang / Perwakilan Aktif:");
    for (const b of activeBranches) {
      lines.push(`  - ${b.name} (${b.city}): ${b.address}`);
    }
  }

  lines.push(
    "",
    "Aturan Jawaban:",
    "- Hanya gunakan informasi kontak, alamat, dan cabang yang tercantum di atas.",
    "- Jika nomor WhatsApp, cabang tertentu, harga batubara harian terkini, jadwal kapal spesifik, atau penawaran resmi belum tercantum atau masih dalam tahap pembaruan, sampaikan bahwa detail tersebut belum tersedia di asisten AI dan arahkan ke halaman Kontak (/kontak) atau email resmi.",
    "- Jangan mengarang nomor telepon, nomor WhatsApp placeholder, alamat, angka legalitas, atau nomor izin yang tidak tercantum."
  );

  return lines.join("\n");
}