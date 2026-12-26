export type Rule = "tahan" | "bayar";
export type Payment = "berhasil" | "gagal";
export type RaceStep = { a: string; b: string; stock: string; log: string };

const start: RaceStep = { a: "Checkout", b: "Checkout", stock: "1", log: "Dua checkout masuk hampir bersamaan." };

/** Skenario ilustrasi: apa yang terjadi saat dua orang membeli stok terakhir. */
export const race: Record<Rule, Record<Payment, RaceStep[]>> = {
  tahan: {
    berhasil: [
      start,
      { a: "Stok ditahan", b: "Dicek", stock: "Ditahan", log: "Permintaan A tercatat lebih dulu. Stok ditahan untuk A." },
      { a: "Membayar", b: "Diberi tahu", stock: "Ditahan", log: "B melihat pesan bahwa stok sedang ditahan. B belum ditagih." },
      { a: "Lunas", b: "Diberi tahu", stock: "0", log: "Pembayaran A berhasil. Stok menjadi 0." },
      { a: "Lunas", b: "Ditawari varian", stock: "0", log: "Admin mendapat catatan untuk menawarkan varian lain ke B." },
    ],
    gagal: [
      start,
      { a: "Stok ditahan", b: "Dicek", stock: "Ditahan", log: "Permintaan A tercatat lebih dulu. Stok ditahan untuk A." },
      { a: "Membayar", b: "Diberi tahu", stock: "Ditahan", log: "B melihat pesan bahwa stok sedang ditahan. B belum ditagih." },
      { a: "Gagal bayar", b: "Diberi tahu", stock: "1", log: "Pembayaran A gagal. Stok dilepas kembali." },
      { a: "Gagal bayar", b: "Dapat giliran", stock: "Ditahan", log: "Stok ditahan untuk B. Admin bisa melihat alasan perpindahannya." },
    ],
  },
  bayar: {
    berhasil: [
      start,
      { a: "Membayar", b: "Membayar", stock: "1", log: "Stok belum dikurangi, jadi keduanya bisa lanjut membayar." },
      { a: "Lunas", b: "Membayar", stock: "0", log: "Pembayaran A selesai lebih dulu. Stok menjadi 0." },
      { a: "Lunas", b: "Dihentikan", stock: "0", log: "Stok dicek ulang sebelum B ditagih. Pembayaran B dihentikan." },
      { a: "Lunas", b: "Ditawari varian", stock: "0", log: "Admin mendapat catatan untuk menghubungi B." },
    ],
    gagal: [
      start,
      { a: "Membayar", b: "Membayar", stock: "1", log: "Stok belum dikurangi, jadi keduanya bisa lanjut membayar." },
      { a: "Gagal bayar", b: "Membayar", stock: "1", log: "Pembayaran A gagal. Stok tidak berubah." },
      { a: "Gagal bayar", b: "Lunas", stock: "0", log: "Pembayaran B berhasil. Stok menjadi 0." },
      { a: "Gagal bayar", b: "Lunas", stock: "0", log: "Admin melihat satu pesanan lunas dan satu pembayaran gagal." },
    ],
  },
};

/** Posisi troli dan barang di scene 3D untuk satu langkah. */
export function raceScene(step: RaceStep | undefined) {
  if (!step) return { a: 0, b: 0, owner: "" as const, sold: false };
  const sold = step.stock === "0";
  const held = step.stock === "Ditahan";
  const owner = sold || held ? (step.b === "Lunas" || step.b === "Dapat giliran" ? "b" as const : "a" as const) : ("" as const);
  const near = (mine: "a" | "b") => (!owner || owner === mine ? 1 : 0.15);
  return { a: step.a === "Gagal bayar" ? 0.15 : near("a"), b: near("b"), owner, sold };
}
