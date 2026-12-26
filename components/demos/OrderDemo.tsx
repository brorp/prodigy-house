"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { useContact } from "../Contact";

const orders = [
  { item: "Sprei Mocha 160 × 200", qty: 1, total: 389 },
  { item: "Sprei Mocha 160 × 200", qty: 2, total: 778 },
  { item: "Sprei Mocha 160 × 200", qty: 1, total: 389 },
];
const amount = (thousands: number) => `${thousands.toLocaleString("id-ID")}.000`;

export function OrderDemo() {
  const { route } = useContact();
  const [saved, setSaved] = useState(0);
  const [phase, setPhase] = useState<"isi" | "kirim" | "masuk">("isi");

  useEffect(() => {
    if (phase !== "kirim") return;
    const timer = setTimeout(() => {
      setSaved((n) => n + 1);
      setPhase("masuk");
    }, 650);
    return () => clearTimeout(timer);
  }, [phase]);

  const order = orders[phase === "masuk" ? saved - 1 : saved];
  const past = orders.slice(0, saved);
  const stock = 12 - past.reduce((sum, o) => sum + o.qty, 0);
  const revenue = 2334 + past.reduce((sum, o) => sum + o.total, 0);
  const last = phase === "masuk" && saved === orders.length;

  function press() {
    if (phase === "kirim") return;
    if (phase === "isi") {
      track("demo_complete", { route, placement: "hero" });
      return setPhase("kirim");
    }
    if (last) setSaved(0);
    setPhase("isi");
  }

  return (
    <figure className="demo order-demo" data-phase={phase}>
      <div className="paper">
        <h2>Pesanan dari WhatsApp</h2>
        <dl>
          <div><dt>Barang</dt><dd>{order.item}</dd></div>
          <div><dt>Jumlah</dt><dd>{order.qty}</dd></div>
          <div><dt>Total</dt><dd>Rp{amount(order.total)}</dd></div>
        </dl>
        <button type="button" className="button quiet" aria-disabled={phase === "kirim"} onClick={press}>
          {phase === "isi" ? "Simpan pesanan" : phase === "kirim" ? "Menyimpan" : last ? "Ulangi" : "Pesanan berikutnya"}
        </button>
      </div>
      <div className="wires" aria-hidden="true"><i /><i /></div>
      <div className="outputs" role="status">
        <div className="tile">
          <h2>Stok gudang</h2>
          <strong key={stock}>{stock}</strong>
          <p>{phase === "masuk" ? `Berkurang ${order.qty}` : "Menunggu pesanan"}</p>
        </div>
        <div className="tile">
          <h2>Laporan hari ini</h2>
          <strong key={revenue}><small>Rp</small>{amount(revenue)}</strong>
          <p>{6 + saved} pesanan tercatat</p>
        </div>
      </div>
      <figcaption>Ilustrasi alur, data fiktif. Satu input memperbarui dua catatan.</figcaption>
    </figure>
  );
}
