import type { Metadata } from "next";
import Image from "next/image";
import { routes, type RouteKey } from "@/lib/content";
import { DISPLAY_NUMBER } from "@/lib/whatsapp";
import { Composer } from "./Composer";
import { Consent } from "./Consent";
import { Contact, Cta, StickyBar } from "./Contact";
import { Denah } from "./Denah";
import { Rooms } from "./Rooms";
import { Ruko } from "./Ruko";
import { Struk } from "./Struk";

export function routeMetadata(route: RouteKey): Metadata {
  const { title, lead, path } = routes[route];
  return {
    title,
    description: lead,
    alternates: { canonical: path },
    openGraph: { title, description: lead, url: path, siteName: "Prodigy House", locale: "id_ID", type: "website", images: [{ url: `/og/${route}.png`, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image" },
  };
}

function Logo() {
  return (
    <span className="logo">
      <Image src="/PH-Matte-cut-persegi-5cm.webp" alt="Prodigy House" width={640} height={640} preload />
    </span>
  );
}

export function Landing({ route }: { route: RouteKey }) {
  const content = routes[route];

  return (
    <Contact route={route} defaultTopic={content.topic}>
      <a className="skip" href="#isi">Langsung ke isi</a>
      <Ruko route={route} />

      <main id="isi">
        <section className="hero" data-stop>
          <header className="wrap header">
            <Logo />
            <nav aria-label="Navigasi utama">
              <a className="link" href="#karya">Karya</a>
              <a className="link" href="#diskusi">Diskusi proyek</a>
            </nav>
          </header>
          <div className="wrap hero-copy">
            <p className="eyebrow">PRODIGY HOUSE&nbsp;&nbsp; / &nbsp;&nbsp;CREATIVE SOFTWARE HOUSE</p>
            <h1 aria-label={content.h1}>
              {content.h1.split(" ").map((word, i) => (
                <span key={i} aria-hidden="true">
                  <span className="mask"><span style={{ animationDelay: `${i * 45}ms` }}>{word}</span></span>{" "}
                </span>
              ))}
            </h1>
            <p className="lead">{content.lead}</p>
            <div className="actions" data-hero-cta>
              <Cta placement="hero">{content.cta}</Cta>
              <a className="link" href="#karya">Lihat contoh proyek</a>
            </div>
          </div>
        </section>

        <section className="origin" data-stop aria-labelledby="asal">
          <div className="wrap" data-copy>
            <h2 id="asal">Dibangun dari pengalaman mengelola bisnis sendiri.</h2>
            <p className="lead">Ryan Pratama, founder Prodigy House, mengelola bisnis produk fisik dan langganan digital.</p>
          </div>
        </section>

        <Rooms floors={content.floors} first={content.first} />
        <Denah order={content.services} />
        <Struk />

        <div className="closing" data-stop data-closing>
          <Composer />
          <div className="ground">
            <Consent />
            <footer className="wrap footer">
              <Logo />
              <div>
                <p>Ryan Pratama, founder</p>
                <p>WhatsApp {DISPLAY_NUMBER}</p>
              </div>
              <details>
                <summary>Privasi<i className="plus" aria-hidden="true" /></summary>
                <p>
                  Halaman ini tidak menyimpan isi pesan Anda. Pintu proyek yang pernah dibuka dan pilihan izin statistik
                  hanya tersimpan di perangkat Anda. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.
                </p>
              </details>
            </footer>
          </div>
        </div>
      </main>

      <StickyBar label={content.cta} />
    </Contact>
  );
}
