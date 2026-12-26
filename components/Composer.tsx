"use client";

import { useState } from "react";
import { routes } from "@/lib/content";
import { checkProblem, MAX_PROBLEM } from "@/lib/whatsapp";
import { Cta, useContact } from "./Contact";

const labels = { umum: "Belum tahu", sistem: "Sistem operasional", website: "Website", partner: "Tim pengembang" } as const;

export function Composer() {
  const { topic, setTopic, problem, setProblem, message } = useContact();
  const [touched, setTouched] = useState(false);
  const issue = checkProblem(problem);
  // Kesalahan muncul setelah pindah kolom, tapi langsung hilang begitu diperbaiki.
  const shownIssue = issue && (touched || issue.blocking) ? issue : null;

  return (
    <section id="diskusi" className="wrap section composer" aria-labelledby="penutup">
      <div>
        <h2 id="penutup">Apa yang paling menyita waktu tim Anda?</h2>
        <p className="lead">Kirim satu contoh lewat WhatsApp. Kami bantu petakan langkah pertama dan estimasi biayanya.</p>
      </div>
      <div className="compose">
        <fieldset>
          <legend>Yang ingin dibahas</legend>
          <div className="choices">
            {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
              <label key={key} className="choice">
                <input type="radio" name="topik" checked={topic === routes[key].topic} onChange={() => setTopic(routes[key].topic)} />
                <span>{labels[key]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="kendala">Satu contoh kendala <span>(boleh dikosongkan)</span></label>
          <textarea
            id="kendala"
            rows={3}
            value={problem}
            placeholder="Setiap sore admin menyalin order dari WhatsApp ke tiga spreadsheet."
            aria-invalid={shownIssue?.blocking || undefined}
            aria-describedby="kendala-hint"
            onChange={(e) => setProblem(e.target.value)}
            onBlur={() => setTouched(true)}
          />
          <p id="kendala-hint" className="hint" data-issue={!!shownIssue} role="status">
            {shownIssue?.text ?? (problem ? `${problem.trim().length} dari ${MAX_PROBLEM} karakter` : "Samarkan nama dan nomor pelanggan Anda.")}
          </p>
        </div>
        <blockquote aria-label="Pesan yang akan terbuka di WhatsApp">{message}</blockquote>
        <Cta placement="penutup">Mulai diskusi di WhatsApp</Cta>
      </div>
    </section>
  );
}
