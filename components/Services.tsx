"use client";

import { Fragment, useDeferredValue, useState } from "react";
import { services, type ServiceId } from "@/lib/content";
import { searchServices } from "@/lib/search";
import { useContact } from "./Contact";

const examples = ["Stok sering selisih", "Admin lama balas chat", "Iklan sepi pembeli"];

export function Services({ order }: { order: ServiceId[] }) {
  const { setTopic, setProblem } = useContact();
  const [query, setQuery] = useState("");
  const asked = useDeferredValue(query.trim());
  const matches = asked.length > 1 ? searchServices(asked) : [];
  const top = matches[0];

  function toMessage() {
    setProblem(asked);
    if (top) setTopic(top.service.topic);
    document.getElementById("kendala")?.focus({ preventScroll: true });
    document.getElementById("diskusi")?.scrollIntoView();
  }

  return (
    <section className="wrap section" aria-labelledby="layanan">
      <h2 id="layanan">Mulai dari kebutuhan Anda.</h2>

      <div className="search">
        <label htmlFor="cari">Tulis kendalanya, kami cocokkan dengan layanan</label>
        <input id="cari" type="search" value={query} placeholder="Contoh: stok sering selisih" autoComplete="off" enterKeyHint="search" aria-describedby="hasil" onChange={(e) => setQuery(e.target.value)} />
        <div className="examples">
          {examples.map((text) => <button key={text} type="button" className="link" onClick={() => setQuery(text)}>{text}</button>)}
        </div>
        <div id="hasil" className="result">
          <p role="status">
            {asked.length <= 1 && "Salah ketik tidak masalah. Istilah sehari-hari juga bisa."}
            {top && <>Paling dekat dengan <strong>{top.service.title}</strong>, misalnya {(top.items.length ? top.items : top.service.items.slice(0, 2)).join(", ")}.</>}
            {asked.length > 1 && !top && <>Belum ada yang cocok dengan “{asked}”. Coba kata lain seperti kasir atau website, atau ceritakan langsung.</>}
          </p>
          {asked.length > 1 && <button type="button" className="button quiet" onClick={toMessage}>Bawa ke pesan</button>}
        </div>
      </div>

      <ul className="services">
        {order.map((id) => {
          const { title, items } = services[id];
          const match = matches.find((m) => m.service.id === id);
          return (
            <li key={id}>
              <h3><span className="hit" data-on={top?.service.id === id}>{title}</span></h3>
              <p>
                {items.map((item, i) => (
                  <Fragment key={item}>
                    <span className="hit" data-on={!!match?.items.includes(item)}>{item}</span>
                    {i < items.length - 1 ? ", " : "."}
                  </Fragment>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="lead">Punya alur yang berbeda? Ceritakan prosesnya. Fitur bisa disesuaikan.</p>
    </section>
  );
}
