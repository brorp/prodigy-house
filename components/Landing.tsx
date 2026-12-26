import type { Metadata } from "next";
import Image from "next/image";
import { faqs, groupedProjects, routes, type RouteKey } from "@/lib/content";
import { DISPLAY_NUMBER } from "@/lib/whatsapp";
import { Composer } from "./Composer";
import { Consent } from "./Consent";
import { Contact, Cta, StickyBar } from "./Contact";
import { OrderDemo } from "./demos/OrderDemo";
import { PartnerDemo } from "./demos/PartnerDemo";
import { ProductDemo } from "./demos/ProductDemo";
import { StairDemo } from "./demos/StairDemo";
import { Race } from "./Race";
import { Services } from "./Services";
import { Stairs } from "./Stairs";
import { Work } from "./Work";

const heroDemos = { umum: StairDemo, sistem: OrderDemo, website: ProductDemo, partner: PartnerDemo };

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
  const HeroDemo = heroDemos[route];

  return (
    <Contact route={route} defaultTopic={content.topic}>
      <a className="skip" href="#isi">Langsung ke isi</a>

      <div className="hero dark">
        <header className="wrap header">
          <Logo />
          <nav aria-label="Navigasi utama">
            <a className="link" href="#karya">Karya</a>
            <a className="link" href="#diskusi">Diskusi proyek</a>
          </nav>
        </header>
        <main id="isi" className="wrap hero-grid">
          <div className="hero-copy">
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
          <HeroDemo />
        </main>
      </div>

      <Stairs to="ivory" />

      <section className="origin wrap" aria-labelledby="asal">
        <h2 id="asal">Dibangun dari pengalaman <mark className="sweep">mengelola bisnis sendiri.</mark></h2>
        <p className="lead">
          Ryan Pratama, founder Prodigy House, mengelola bisnis produk fisik dan langganan digital. Itu sebabnya kami
          mulai dengan bertanya siapa yang akan memakai sistem ini dan pekerjaan apa yang paling menyita waktunya.
        </p>
      </section>

      <Work groups={groupedProjects(content.first)} openFirst={content.first[0]} />
      <Services order={content.services} />

      <Stairs to="charcoal" />
      <Race />
      <Stairs to="ivory" flip />

      <section className="wrap section" aria-labelledby="biaya">
        <h2 id="biaya">Anda tahu apa yang dibayar.</h2>
        <ol className="steps">
          <li>Ceritakan kendalanya.</li>
          <li>Sepakati fitur, biaya, dan jadwal.</li>
          <li>Coba bersama tim, lalu luncurkan.</li>
        </ol>
        <p className="lead">
          Biaya proyek dan biaya rutin seperti hosting dirinci terpisah. Dukungan setelah peluncuran mengikuti kesepakatan.
        </p>
        <div className="faq">
          {faqs.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}<i className="plus" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <Stairs to="charcoal" flip />

      <div className="dark" data-closing>
        <Composer />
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
              Halaman ini tidak menyimpan isi pesan Anda. Proyek yang terakhir dibuka dan pilihan izin statistik hanya
              tersimpan di perangkat Anda. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.
            </p>
          </details>
        </footer>
      </div>

      <StickyBar label={content.cta} />
    </Contact>
  );
}
