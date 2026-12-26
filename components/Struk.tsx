import { faqs } from "@/lib/content";

/** Biaya dan FAQ sebagai struk kasir yang keluar dari printer saat digulir. */
export function Struk() {
  return (
    <section className="receipt" aria-labelledby="biaya">
      <div className="printer" aria-hidden="true"><i /></div>
      <div className="slot">
        <div className="paper">
          <p className="center">PRODIGY HOUSE</p>
          <h2 id="biaya">Anda tahu apa yang dibayar.</h2>
          <ol>
            <li>Ceritakan kendalanya.</li>
            <li>Sepakati fitur, biaya, dan jadwal.</li>
            <li>Coba bersama tim, lalu luncurkan.</li>
          </ol>
          <p>Biaya proyek dan biaya rutin seperti hosting dirinci terpisah. Dukungan setelah peluncuran mengikuti kesepakatan.</p>
          <div className="faq">
            {faqs.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}<i className="plus" aria-hidden="true" /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <svg className="barcode" viewBox="0 0 120 24" preserveAspectRatio="none" aria-hidden="true">
            {[2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 4, 1].reduce<{ x: number; bars: React.ReactNode[] }>(
              ({ x, bars }, w, i) => ({ x: x + w * 2.15, bars: i % 2 ? bars : [...bars, <rect key={i} x={x} width={w * 2.15} height="24" />] }),
              { x: 0, bars: [] },
            ).bars}
          </svg>
        </div>
      </div>
    </section>
  );
}
