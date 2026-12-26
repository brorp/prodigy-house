"use client";

import { useDeferredValue, useState } from "react";
import { services, type ServiceId } from "@/lib/content";
import { searchServices } from "@/lib/search";
import { useContact } from "./Contact";

const examples = ["Stok sering selisih", "Admin lama balas chat", "Iklan sepi pembeli"];

/** Layanan sebagai denah rumah. Kendala yang diketik menyalakan lampu ruangan yang cocok. */
export function Denah({ order }: { order: ServiceId[] }) {
  const { setTopic, setProblem } = useContact();
  const [query, setQuery] = useState("");
  const [visited, setVisited] = useState<ServiceId | null>(null);
  const asked = useDeferredValue(query.trim());
  const searching = asked.length > 1;
  const matches = searching ? searchServices(asked) : [];
  const lit = searching ? matches[0]?.service.id : visited;

  function toMessage() {
    setProblem(asked);
    if (matches[0]) setTopic(matches[0].service.topic);
    document.getElementById("kendala")?.focus({ preventScroll: true });
    document.getElementById("kendala")?.scrollIntoView({ block: "center" });
  }

  return (
    <section className="plan" aria-labelledby="layanan">
      <div className="wrap">
        <div className="plan-head">
          <h2 id="layanan">Mulai dari kebutuhan Anda.</h2>
          <div className="search">
            <label htmlFor="cari">Apa yang berantakan di rumah?</label>
            <input id="cari" type="search" value={query} placeholder="stok sering selisih" autoComplete="off" enterKeyHint="search" aria-describedby="hasil" onChange={(e) => setQuery(e.target.value)} />
            <div className="examples">
              {examples.map((text) => <button key={text} type="button" className="link" onClick={() => setQuery(text)}>{text}</button>)}
            </div>
            <div id="hasil" className="result">
              <p role="status">
                {!searching && "Salah ketik tidak masalah. Lampu ruangan yang cocok akan menyala."}
                {matches[0] && <>Masuk ke ruang <strong>{matches[0].service.title}</strong>.</>}
                {searching && !matches[0] && <>Belum ada ruang untuk “{asked}”. Coba kata lain, atau ceritakan langsung.</>}
              </p>
              {searching && <button type="button" className="button quiet" onClick={toMessage}>Bawa ke pesan</button>}
            </div>
          </div>
        </div>

        <ul className="blueprint" data-dim={!!lit}>
          {order.map((id, i) => (
            <li key={id} data-lit={lit === id}>
              <button type="button" onClick={() => { setQuery(""); setVisited(visited === id ? null : id); }} aria-pressed={lit === id}>
                <span className="room-name">{services[id].title}</span>
                <span className="room-items">
                  {services[id].items.map((item) => <span key={item} data-hit={!!matches.find((m) => m.service.id === id)?.items.includes(item)}>{item}</span>)}
                </span>
              </button>
              <Furniture kind={i} />
            </li>
          ))}
        </ul>
        <p className="lead">Punya alur yang berbeda? Ceritakan prosesnya. Fitur bisa disesuaikan.</p>
      </div>
    </section>
  );
}

/** Simbol denah arsitektur: daun pintu dengan busur ayun, dan satu perabot. */
function Furniture({ kind }: { kind: number }) {
  return (
    <svg className="furniture" viewBox="0 0 200 120" aria-hidden="true">
      {kind === 0 && <path d="M20 20h110v44H20zM36 64v14h20V64M94 64v14h20V64M150 20h30v60h-30z" />}
      {kind === 1 && <path d="M20 24h70v70H20zM32 36h46v46H32zM112 24h68M112 44h68M112 64h68M112 24v40M180 24v40" />}
      {kind === 2 && <path d="M60 60a34 34 0 1 0 68 0a34 34 0 1 0-68 0M40 48v24h12V48zM136 48v24h12V48zM82 14h24v12H82zM82 94h24v12H82z" />}
      {kind === 3 && <path d="M20 20h160v26H20zM20 46v50h30V46M64 74a16 16 0 1 0 32 0a16 16 0 1 0-32 0M130 70h44v30h-44z" />}
    </svg>
  );
}
