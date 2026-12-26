"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { useContact } from "../Contact";

const steps = [
  { tag: "Temu", title: "Janji temu", note: "Satu janji temu aktif per prospek.", action: "Catat janji temu" },
  { tag: "H-4", title: "Hari ke-4", note: "Waktunya sales menghubungi lagi.", action: "Catat follow-up" },
  { tag: "H-8", title: "Hari ke-8", note: "Jadwal berikutnya muncul sendiri.", action: "Catat follow-up" },
  { tag: "H-12", title: "Hari ke-12", note: "Follow-up terakhir sebelum ditinjau.", action: "Catat follow-up" },
  { tag: "Bukti", title: "Kirim bukti", note: "Sales mengunggah bukti interaksi.", action: "Kirim bukti" },
  { tag: "HOT", title: "Tinjauan", note: "Supervisor memeriksa buktinya.", action: "Setujui prospek" },
];

/** Tangga enam kotak dari logo sistem PH menjadi enam tahap tindak lanjut PLCRM. */
export function StairDemo() {
  const { route } = useContact();
  const [step, setStep] = useState(0);
  const token = useRef<HTMLSpanElement>(null);
  const touched = useRef(false);
  const finished = step === steps.length;
  const now = steps[step];

  // Satu langkah pembuka agar pengunjung melihat bahwa tangganya bisa dinaiki.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      if (touched.current) return;
      setStep(1);
      hop();
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  function hop() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    token.current?.animate(
      [
        { transform: "translateY(0) scale(1, 1)" },
        { transform: "translateY(12%) scale(1.12, 0.84)", offset: 0.18 },
        { transform: "translateY(-55%) scale(0.92, 1.1)", offset: 0.55 },
        { transform: "translateY(6%) scale(1.08, 0.9)", offset: 0.86 },
        { transform: "translateY(0) scale(1, 1)" },
      ],
      { duration: 460, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }

  function next() {
    touched.current = true;
    if (finished) return setStep(0);
    if (step === steps.length - 1) track("demo_complete", { route, placement: "hero" });
    else hop();
    setStep(step + 1);
  }

  const position = Math.min(step, steps.length - 1);

  return (
    <figure className="demo stair-demo" data-finished={finished}>
      <div className="stair-grid">
        <ol aria-label="Tahap tindak lanjut">
          {steps.map(({ tag, title }, i) => (
            <li key={tag} style={{ gridColumn: i + 1, gridRow: 6 - i, animationDelay: `${300 + i * 70}ms` }} data-state={i < step ? "done" : i === step ? "now" : "next"} aria-current={i === step ? "step" : undefined}>
              <span aria-hidden="true">{tag}</span>
              <span className="sr">{title}{i < step ? ", selesai" : ""}</span>
            </li>
          ))}
        </ol>
        <span className="token" aria-hidden="true" style={{ transform: `translate(${position * 100}%, ${position * -100}%)` }}>
          <span ref={token}><b>018</b></span>
        </span>
        <div className="stair-status" role="status">
          <span>Prospek 018</span>
          <strong key={step}>{finished ? "Status hot" : now.title}</strong>
          <p>{finished ? "Disetujui supervisor, lengkap dengan buktinya." : now.note}</p>
        </div>
        <div className="stair-action">
          <button type="button" className="button quiet" onClick={next}>{finished ? "Ulangi" : now.action}</button>
        </div>
      </div>
      <figcaption>Ilustrasi alur PLCRM, data fiktif</figcaption>
    </figure>
  );
}
