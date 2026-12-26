"use client";

import { useEffect, useRef, useState } from "react";
import { race, type Payment, type Rule } from "@/lib/race";
import { track } from "@/lib/track";
import { useContact } from "./Contact";

const STEP_MS = 1100;

export function Race() {
  const { route } = useContact();
  const [rule, setRule] = useState<Rule>("tahan");
  const [payment, setPayment] = useState<Payment>("berhasil");
  /** Jumlah langkah yang sudah terjadi. 0 = belum mulai. */
  const [done, setDone] = useState(0);
  const [away, setAway] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const steps = race[rule][payment];
  const running = done > 0 && done < steps.length;
  const now = steps[done - 1];

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setDone(done + 1);
      if (done + 1 < steps.length) return;
      track("demo_complete", { route, placement: "stok-terakhir" });
      const box = panel.current!.getBoundingClientRect();
      setAway(box.bottom < 0 || box.top > innerHeight);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [running, done, steps.length, route]);

  useEffect(() => {
    if (!away) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setAway(false));
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, [away]);

  const pick = (change: () => void) => () => {
    change();
    setDone(0);
  };

  return (
    <section className="dark" aria-labelledby="stok">
      <div className="wrap section race">
        <div>
          <h2 id="stok">AI bisa bikin website. Bagaimana kalau dua orang membeli stok terakhir?</h2>
          <p className="lead">
            AI membantu membuat prototipe lebih cepat. Kami bantu menentukan aturan stok, menguji transaksi gagal, dan
            memastikan admin tahu langkah berikutnya.
          </p>
        </div>

        <div className="panel" ref={panel}>
          <fieldset disabled={running}>
            <legend>Kapan stok dikurangi?</legend>
            <div className="choices">
              <label className="choice"><input type="radio" name="aturan" checked={rule === "tahan"} onChange={pick(() => setRule("tahan"))} /><span>Ditahan saat checkout</span></label>
              <label className="choice"><input type="radio" name="aturan" checked={rule === "bayar"} onChange={pick(() => setRule("bayar"))} /><span>Setelah dibayar</span></label>
            </div>
          </fieldset>
          <fieldset disabled={running}>
            <legend>Pembayaran pembeli A</legend>
            <div className="choices">
              <label className="choice"><input type="radio" name="bayar" checked={payment === "berhasil"} onChange={pick(() => setPayment("berhasil"))} /><span>Berhasil</span></label>
              <label className="choice"><input type="radio" name="bayar" checked={payment === "gagal"} onChange={pick(() => setPayment("gagal"))} /><span>Gagal</span></label>
            </div>
          </fieldset>

          <dl className="lanes">
            <div><dt>Pembeli A</dt><dd key={`a${now?.a}`}>{now?.a ?? "Melihat produk"}</dd></div>
            <div className="stock"><dt>Stok</dt><dd key={`s${now?.stock}`}>{now?.stock ?? "1"}</dd></div>
            <div><dt>Pembeli B</dt><dd key={`b${now?.b}`}>{now?.b ?? "Melihat produk"}</dd></div>
          </dl>

          <div className="meter" aria-hidden="true">{steps.map((_, i) => <i key={i} data-on={i < done} />)}</div>

          <div className="run">
            <button type="button" className="button quiet" aria-disabled={running} aria-describedby="race-hint" onClick={() => { if (!running) { setAway(false); setDone(1); } }}>
              {done === steps.length ? "Coba lagi" : "Checkout bersamaan"}
            </button>
            <p id="race-hint" className="hint">
              {done === 0 && "Ilustrasi alur, data fiktif."}
              {running && `Langkah ${done} dari ${steps.length}. Pilihan terkunci sampai selesai.`}
              {done === steps.length && "Selesai. Ganti aturannya dan bandingkan."}
            </p>
          </div>

          <ol className="log" aria-live="polite">
            {steps.slice(0, done).map(({ log }) => <li key={log}>{log}</li>)}
            {done === 0 && <li className="idle">Catatan sistem akan muncul satu per satu di sini.</li>}
          </ol>
        </div>
      </div>

      <div className="toast" role="status" data-shown={away}>
        {away && <>Simulasi stok terakhir selesai. <a className="link" href="#stok">Lihat hasil</a></>}
      </div>
    </section>
  );
}
