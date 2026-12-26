"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { RouteKey, Topic } from "@/lib/content";
import { track } from "@/lib/track";
import { buildMessage, checkProblem, whatsappNumber, whatsappUrl } from "@/lib/whatsapp";

type ContactState = {
  route: RouteKey;
  topic: Topic;
  setTopic: (topic: Topic) => void;
  problem: string;
  setProblem: (problem: string) => void;
  message: string;
  openPreview: () => void;
};

const Context = createContext<ContactState | null>(null);

export function useContact() {
  const value = useContext(Context);
  if (!value) throw new Error("useContact harus dipakai di dalam <Contact>");
  return value;
}

export function Contact({ route, defaultTopic, children }: { route: RouteKey; defaultTopic: Topic; children: React.ReactNode }) {
  const [topic, setTopic] = useState(defaultTopic);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState<"" | "ok" | "gagal">("");
  const dialog = useRef<HTMLDialogElement>(null);
  const message = buildMessage(topic, problem);

  const value = useMemo(
    () => ({
      route, topic, setTopic, problem, setProblem, message,
      openPreview: () => {
        setCopied("");
        dialog.current?.showModal();
      },
    }),
    [route, topic, problem, message],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("ok");
    } catch {
      setCopied("gagal");
    }
  }

  return (
    <Context value={value}>
      {children}
      <dialog ref={dialog} className="preview" aria-labelledby="preview-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <h2 id="preview-title">Simulasi WhatsApp</h2>
          <p>Nomor WhatsApp belum dipasang, jadi pesan ini belum terkirim ke siapa pun.</p>
          <blockquote>{message}</blockquote>
          <div className="actions">
            <button className="button quiet" type="button" onClick={copy}>Salin pesan</button>
            <button className="link" type="button" onClick={() => dialog.current?.close()}>Tutup</button>
          </div>
          <p className="hint" role="status">
            {copied === "ok" && "Pesan tersalin."}
            {copied === "gagal" && "Browser menolak akses salin. Tekan lama teks pesan di atas, lalu pilih Salin."}
          </p>
        </div>
      </dialog>
    </Context>
  );
}

/** Satu-satunya tombol utama. Membuka WhatsApp, atau simulasi selama nomornya belum dipasang. */
export function Cta({ placement, children }: { placement: string; children: React.ReactNode }) {
  const { route, message, problem, openPreview } = useContact();
  const blocked = checkProblem(problem)?.blocking;

  if (blocked)
    return <a className="button primary" href="#kendala">Ringkas pesan dulu</a>;
  if (!whatsappNumber)
    return <button className="button primary" type="button" aria-haspopup="dialog" onClick={openPreview}>{children}</button>;
  return (
    <a className="button primary" href={whatsappUrl(whatsappNumber, message)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { route, placement })}>
      {children}
    </a>
  );
}

/** Muncul setelah tombol hero lewat, hilang saat bagian penutup terlihat. */
export function StickyBar({ label }: { label: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("[data-hero-cta]")!;
    const closing = document.querySelector("[data-closing]")!;
    let heroPassed = false;
    let closingSeen = false;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (target === hero) heroPassed = !isIntersecting && boundingClientRect.bottom < 0;
        else closingSeen = isIntersecting || boundingClientRect.top < 0;
      }
      setShown(heroPassed && !closingSeen);
    });
    observer.observe(hero);
    observer.observe(closing);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sticky dark" data-shown={shown} inert={!shown}>
      <div className="wrap">
        <p>Software sesuai bisnis. Biaya sesuai kebutuhan.</p>
        <Cta placement="sticky">{label}</Cta>
      </div>
    </div>
  );
}
