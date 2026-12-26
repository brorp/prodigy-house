export type RouteKey = "umum" | "sistem" | "website" | "partner";
export type Topic = "proyek digital" | "sistem operasional" | "website" | "partner pengembangan";
export type ServiceId = "pelanggan" | "penjualan" | "berulang" | "produk";
export type ProjectId = "plcrm" | "worthy" | "quinnbot" | "quiv" | "slpzy" | "meta" | "tpc" | "quinnco";
export type Status = "Pengembangan" | "Pengalaman lintas bisnis" | "Rancangan";

export type RouteContent = {
  path: string;
  title: string;
  h1: string;
  lead: string;
  cta: string;
  topic: Topic;
  /** Grup dan proyek yang tampil lebih dulu. Proyek pertama terbuka saat halaman dimuat. */
  first: ProjectId[];
  services: ServiceId[];
};

export const routes: Record<RouteKey, RouteContent> = {
  umum: {
    path: "/",
    title: "Prodigy House | Website dan sistem internal sesuai bisnis Anda",
    h1: "Software sesuai bisnis. Biaya sesuai kebutuhan.",
    lead: "Dari website sampai sistem internal, kami bantu Anda membangun yang dibutuhkan tanpa harus merekrut tim engineer sendiri.",
    cta: "Tanya estimasi biaya",
    topic: "proyek digital",
    first: ["plcrm"],
    services: ["pelanggan", "penjualan", "berulang", "produk"],
  },
  sistem: {
    path: "/sistem",
    title: "Sistem pesanan, stok, dan laporan dalam satu alur | Prodigy House",
    h1: "Satu order, kenapa input tiga kali?",
    lead: "Hubungkan pesanan, stok, dan laporan dalam satu alur. Kami buat sistem sesuai cara tim Anda bekerja, dari POS sampai bot WhatsApp.",
    cta: "Ceritakan alur kerja saya",
    topic: "sistem operasional",
    first: ["plcrm", "quinnco"],
    services: ["penjualan", "berulang", "pelanggan", "produk"],
  },
  website: {
    path: "/website",
    title: "Landing page iklan yang mengarah ke WhatsApp | Prodigy House",
    h1: "Iklan diklik. Calon pembeli masih bingung?",
    lead: "Kami buat landing page dan website yang menjelaskan produk, menjawab keraguan, lalu mengarahkan pengunjung ke WhatsApp.",
    cta: "Bahas website saya",
    topic: "website",
    first: ["worthy", "quinnbot"],
    services: ["pelanggan", "produk", "berulang", "penjualan"],
  },
  partner: {
    path: "/partner",
    title: "Partner pengembangan software per tahap | Prodigy House",
    h1: "Butuh tim tech tanpa rekrutmen panjang?",
    lead: "Kami bantu petakan kebutuhan, membangun fitur, dan merencanakan pemeliharaan. Prioritas dan biaya disepakati per tahap.",
    cta: "Diskusikan kebutuhan tim",
    topic: "partner pengembangan",
    first: ["plcrm"],
    services: ["produk", "penjualan", "berulang", "pelanggan"],
  },
};

export type Project = {
  id: ProjectId;
  /** false = tidak tampil di halaman mana pun. */
  visible: boolean;
  name: string;
  category: string;
  status: Status;
  /** Isi hanya setelah tautannya dikonfirmasi boleh tampil. */
  url?: string;
  /** Screenshot asli, letakkan filenya di /public. Menggantikan tabel ilustrasi. */
  media?: { src: string; alt: string; width: number; height: number };
  summary: string;
  /** Tabel ilustrasi dengan data fiktif. Baris pertama adalah kepala tabel. */
  table?: string[][];
};

export const projects: Project[] = [
  {
    id: "plcrm",
    visible: true,
    name: "PLCRM",
    category: "Pengembangan CRM properti",
    status: "Pengembangan",
    summary:
      "Siapa yang harus menghubungi calon pembeli berikutnya? Alurnya mencakup satu janji temu aktif per prospek, jadwal tindak lanjut hari ke-4, 8, dan 12, serta validasi supervisor.",
  },
  {
    id: "worthy",
    visible: true,
    name: "Worthy Things",
    category: "Bisnis langganan digital",
    status: "Pengalaman lintas bisnis",
    summary:
      "Dari memilih paket sampai menanyakan cara pemesanan, pelanggan perlu jalur yang jelas dari website ke WhatsApp.",
    table: [
      ["Di halaman", "Yang terbawa ke chat"],
      ["Pilih paket", "Nama paket"],
      ["Pilih durasi", "1 atau 12 bulan"],
      ["Tekan tanya", "Pesan sudah terisi"],
    ],
  },
  {
    id: "quinnbot",
    visible: true,
    name: "QuinnBot",
    category: "Katalog dan otomasi",
    status: "Pengalaman lintas bisnis",
    summary: "Daftar harga online menjadi titik awal sebelum calon pembeli melanjutkan percakapan dengan admin.",
    table: [
      ["Pertanyaan", "Yang menjawab"],
      ["Berapa harganya?", "Daftar harga"],
      ["Cara pesannya?", "Bot"],
      ["Bisa minta khusus?", "Admin"],
    ],
  },
  {
    id: "quiv",
    visible: true,
    name: "Quiv Hair",
    category: "Pengalaman operasional",
    status: "Pengalaman lintas bisnis",
    summary:
      "Barang yang dititipkan ke barbershop perlu ditelusuri per mitra agar tim tahu apa yang terjual dan apa yang masih tersedia.",
    table: [
      ["Mitra", "Dititip", "Terjual", "Sisa"],
      ["Barbershop A", "24", "15", "9"],
      ["Barbershop B", "12", "4", "8"],
      ["Barbershop C", "18", "18", "0"],
    ],
  },
  {
    id: "slpzy",
    visible: true,
    name: "SLPZY",
    category: "Pengalaman e-commerce",
    status: "Pengalaman lintas bisnis",
    summary:
      "Untuk satu set bedding, pilihan warna, ukuran, dan tinggi kasur menentukan stok mana yang harus dicek.",
    table: [
      ["Warna", "Ukuran", "Tinggi", "Stok"],
      ["Mocha", "160 × 200", "25 cm", "Ada"],
      ["Mocha", "160 × 200", "35 cm", "Habis"],
      ["Mocha", "180 × 200", "35 cm", "Ada"],
    ],
  },
  {
    id: "meta",
    visible: true,
    name: "Meta Wellness",
    category: "Pengalaman konten digital",
    status: "Pengalaman lintas bisnis",
    summary: "Pertanyaan pelanggan membantu menentukan urutan informasi di halaman produk.",
    table: [
      ["Sering ditanya di chat", "Posisi di halaman"],
      ["Isi dan ukuran", "Paling atas"],
      ["Cara menyimpan", "Setelah foto"],
      ["Lama pengiriman", "Dekat tombol pesan"],
    ],
  },
  {
    id: "tpc",
    visible: true,
    name: "The Peptides Company (TPC)",
    category: "Pengalaman brand",
    status: "Pengalaman lintas bisnis",
    summary:
      "Katalog dan materi visual perlu konsisten agar pelanggan dan admin merujuk pada informasi yang sama.",
    table: [
      ["Satu sumber", "Dipakai di"],
      ["Nama dan varian", "Katalog, chat admin"],
      ["Foto produk", "Katalog, materi visual"],
      ["Harga", "Katalog, chat admin"],
    ],
  },
  {
    id: "quinnco",
    visible: true,
    name: "Quinn Co Workspace",
    category: "Konsep sistem internal",
    status: "Rancangan",
    summary:
      "Rancangan ruang kerja lintas brand dengan laporan keuangan terpusat dan alur stok atau perpanjangan langganan yang berbeda untuk setiap usaha.",
    table: [
      ["Tim", "Yang dipantau", "Laporan"],
      ["Produk fisik", "Stok, barang titipan", "Terpusat"],
      ["Langganan digital", "Waktu perpanjangan", "Terpusat"],
    ],
  },
];

/** Proyek yang tampil, dikelompokkan menurut status. Grup dan proyek pilihan rute didahulukan. */
export function groupedProjects(first: ProjectId[]) {
  const rank = (p: Project) => (first.includes(p.id) ? first.indexOf(p.id) : first.length);
  const sorted = projects.filter((p) => p.visible).sort((a, b) => rank(a) - rank(b));
  return [...Map.groupBy(sorted, (p) => p.status)];
}

export type Service = { id: ServiceId; title: string; items: string[]; keywords: string[]; topic: Topic };

export const services: Record<ServiceId, Service> = {
  pelanggan: {
    id: "pelanggan",
    title: "Menarik calon pelanggan",
    items: ["Landing page iklan", "website", "company profile", "katalog", "CMS"],
    keywords: ["iklan", "ads", "promosi", "toko online", "produk", "leads", "seo", "artikel", "brand", "klik", "bingung", "web", "harga"],
    topic: "website",
  },
  penjualan: {
    id: "penjualan",
    title: "Mengelola penjualan",
    items: ["POS", "CRM", "stok", "laporan", "dashboard internal"],
    keywords: ["kasir", "gudang", "inventori", "barang", "selisih", "omzet", "keuangan", "prospek", "sales", "order", "pesanan", "cabang", "konsinyasi", "shift"],
    topic: "sistem operasional",
  },
  berulang: {
    id: "berulang",
    title: "Mengurangi kerja berulang",
    items: ["Bot WhatsApp", "otomatisasi", "integrasi API"],
    keywords: ["wa", "chat", "admin", "balas", "spreadsheet", "excel", "salin", "input", "manual", "follow-up", "pengingat", "otomatis", "lama"],
    topic: "sistem operasional",
  },
  produk: {
    id: "produk",
    title: "Meluncurkan produk digital",
    items: ["SaaS", "portal pelanggan", "aplikasi web kustom"],
    keywords: ["aplikasi", "app", "startup", "langganan", "membership", "member", "login", "platform", "ide", "mvp"],
    topic: "partner pengembangan",
  },
};

export const faqs = [
  {
    q: "Berapa biayanya?",
    a: "Tergantung alur, jumlah pengguna, dan integrasi. Kami bantu pisahkan fitur yang perlu dibuat sekarang dari yang bisa menyusul.",
  },
  {
    q: "Bisa lanjut dari sistem lama?",
    a: "Kami cek dulu teknologi, akses, dan bagian yang ingin dipertahankan sebelum memberi estimasi.",
  },
  {
    q: "Siapa yang pegang source code?",
    a: "Hak atas kode, akses akun, dan cakupan pemeliharaan disepakati sebelum pengerjaan.",
  },
];
