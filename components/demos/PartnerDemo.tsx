"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { useContact } from "../Contact";

const stages = [
  {
    name: "Prioritas",
    note: "Sepakati mana yang dibuat sekarang dan mana yang bisa menyusul.",
    rows: [["Pengingat follow-up", "Sekarang"], ["Validasi supervisor", "Sekarang"], ["Laporan otomatis", "Menyusul"]],
    action: "Lanjut ke demo",
  },
  {
    name: "Demo",
    note: "Tim melihat fitur berjalan sebelum pekerjaan dilanjutkan.",
    rows: [["Pengingat hari ke-4", "Berjalan"], ["Unggah bukti", "Berjalan"], ["Teks tombol", "Diubah"]],
    action: "Lanjut ke uji tim",
  },
  {
    name: "Uji tim",
    note: "Sales dan supervisor mencoba dengan alur kerja mereka sendiri.",
    rows: [["Sales mencatat follow-up", "Lolos"], ["Supervisor menolak bukti", "Lolos"], ["Akses dibatasi per peran", "Lolos"]],
    action: "Ulangi dari awal",
  },
];

export function PartnerDemo() {
  const { route } = useContact();
  const [stage, setStage] = useState(0);
  const { name, note, rows, action } = stages[stage];

  function next() {
    if (stage === 1) track("demo_complete", { route, placement: "hero" });
    setStage((stage + 1) % stages.length);
  }

  return (
    <figure className="demo partner-demo">
      <ol className="climb" aria-label="Tahap pengerjaan">
        {stages.map((s, i) => (
          <li key={s.name} data-state={i < stage ? "done" : i === stage ? "now" : "next"} aria-current={i === stage ? "step" : undefined}>{s.name}</li>
        ))}
      </ol>
      <div className="paper" role="status">
        <h2>Fitur pengingat follow-up</h2>
        <p>{note}</p>
        <dl key={name}>
          {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd data-tone={value}>{value}</dd></div>)}
        </dl>
      </div>
      <button type="button" className="button quiet" onClick={next}>{action}</button>
      <figcaption>Ilustrasi alur satu fitur, data fiktif</figcaption>
    </figure>
  );
}
