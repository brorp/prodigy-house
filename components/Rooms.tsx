"use client";

import { useEffect, useRef, useState } from "react";
import { doors, type ProjectId } from "@/lib/content";
import { race, raceScene, type Payment, type Rule } from "@/lib/race";
import type { RoomId } from "@/lib/ruko";
import { readStore, track, writeStore } from "@/lib/track";
import { DOOR_EVENT, world } from "@/lib/world";
import { useContact } from "./Contact";

const linens = { Mocha: "#8a6a55", Pasir: "#c9b29f", Kopi: "#4e3a2f" };
const widths = { "160": 0.92, "180": 1, "200": 1.09 };

function Etalase() {
  const { route } = useContact();
  const [color, setColor] = useState<keyof typeof linens>("Mocha");
  const [width, setWidth] = useState<keyof typeof widths>("180");
  const played = useRef(false);
  function change() {
    if (!played.current) track("demo_complete", { route, placement: "etalase" });
    played.current = true;
  }
  return (
    <>
      <fieldset>
        <legend className="sr">Warna sprei</legend>
        <div className="choices">
          {(Object.keys(linens) as (keyof typeof linens)[]).map((name) => (
            <label key={name} className="choice"><input type="radio" name="warna" checked={color === name} onChange={() => { setColor(name); world.linen = linens[name]; change(); }} /><span><i style={{ background: linens[name] }} />{name}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="sr">Lebar kasur</legend>
        <div className="choices">
          {(Object.keys(widths) as (keyof typeof widths)[]).map((name) => (
            <label key={name} className="choice"><input type="radio" name="lebar" checked={width === name} onChange={() => { setWidth(name); world.size = widths[name]; change(); }} /><span>{name} cm</span></label>
          ))}
        </div>
      </fieldset>
      <p className="bubble" role="status">Halo, sprei {color} {width} × 200 masih ada?</p>
    </>
  );
}

function Admin() {
  const { route } = useContact();
  const [orders, setOrders] = useState(0);
  function save() {
    const next = orders === 5 ? 0 : orders + 1;
    if (next) track("demo_complete", { route, placement: "admin" });
    world.orders = next;
    setOrders(next);
  }
  return (
    <>
      <button type="button" className="button quiet" onClick={save}>{orders === 5 ? "Ulangi" : "Simpan pesanan"}</button>
      <p className="hint" role="status">{orders ? `Order ${17 + orders} masuk ke chat, stok, dan laporan sekaligus.` : "Admin masih mengetik ulang di tiga layar."}</p>
    </>
  );
}

const climb = [
  ["Catat janji temu", "Satu janji temu aktif per prospek."],
  ["Catat follow-up", "Hari ke-4. Waktunya menghubungi lagi."],
  ["Catat follow-up", "Hari ke-8. Jadwalnya muncul sendiri."],
  ["Catat follow-up", "Hari ke-12. Follow-up terakhir."],
  ["Kirim bukti", "Sales mengunggah bukti interaksi."],
  ["Setujui prospek", "Supervisor memeriksa buktinya."],
  ["Ulangi", "Disetujui. Prospek 018 jadi HOT."],
];

function Sales() {
  const { route } = useContact();
  const [step, setStep] = useState(0);
  function next() {
    const to = (step + 1) % climb.length;
    if (to === climb.length - 1) track("demo_complete", { route, placement: "sales" });
    world.step = to;
    setStep(to);
  }
  return (
    <>
      <button type="button" className="button quiet" onClick={next}>{climb[step][0]}</button>
      <p className="hint" role="status">{climb[step][1]}</p>
    </>
  );
}

function Gudang() {
  const { route } = useContact();
  const [rule, setRule] = useState<Rule>("tahan");
  const [payment, setPayment] = useState<Payment>("berhasil");
  const [done, setDone] = useState(0);
  const [away, setAway] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const steps = race[rule][payment];
  const running = done > 0 && done < steps.length;

  useEffect(() => {
    world.race = raceScene(steps[done - 1]);
    if (!running) return;
    const timer = setTimeout(() => {
      setDone(done + 1);
      if (done + 1 < steps.length) return;
      track("demo_complete", { route, placement: "gudang" });
      const { top, bottom } = dock.current!.getBoundingClientRect();
      setAway(bottom < 0 || top > innerHeight);
    }, 1500);
    return () => clearTimeout(timer);
  }, [running, done, steps, route]);

  useEffect(() => {
    if (!away) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setAway(false));
    observer.observe(dock.current!);
    return () => observer.disconnect();
  }, [away]);

  const pick = (change: () => void) => () => {
    change();
    setDone(0);
  };

  return (
    <>
      <div ref={dock} className="pair">
        <fieldset disabled={running}>
          <legend>Stok dikurangi</legend>
          <div className="choices">
            <label className="choice"><input type="radio" name="aturan" checked={rule === "tahan"} onChange={pick(() => setRule("tahan"))} /><span>Saat checkout</span></label>
            <label className="choice"><input type="radio" name="aturan" checked={rule === "bayar"} onChange={pick(() => setRule("bayar"))} /><span>Setelah bayar</span></label>
          </div>
        </fieldset>
        <fieldset disabled={running}>
          <legend>Pembayaran A</legend>
          <div className="choices">
            <label className="choice"><input type="radio" name="bayar" checked={payment === "berhasil"} onChange={pick(() => setPayment("berhasil"))} /><span>Berhasil</span></label>
            <label className="choice"><input type="radio" name="bayar" checked={payment === "gagal"} onChange={pick(() => setPayment("gagal"))} /><span>Gagal</span></label>
          </div>
        </fieldset>
      </div>
      <button type="button" className="button quiet" aria-disabled={running} aria-describedby="race-log" onClick={() => { if (!running) { setAway(false); setDone(1); } }}>
        {done === steps.length ? "Coba lagi" : "Checkout bersamaan"}
      </button>
      <p id="race-log" className="hint" role="status">
        {done === 0 && "Dua troli, satu barang. Pilih aturannya dulu."}
        {done > 0 && `${done} dari ${steps.length}. ${steps[done - 1].log}`}
        {running && <span className="sr"> Pilihan terkunci sampai simulasi selesai.</span>}
      </p>
      <div className="toast" data-shown={away}>
        {away && <>Rebutan stok sudah selesai. <a className="link" href="#gudang">Lihat hasil</a></>}
      </div>
    </>
  );
}

const SEEN_KEY = "ph:pintu";

function Karya({ first }: { first: ProjectId }) {
  const { route } = useContact();
  const [open, setOpen] = useState(() => doors.findIndex((d) => d.id === first));
  const project = doors[open];

  useEffect(() => {
    world.door = open;
  }, [open]);

  useEffect(() => {
    for (const id of readStore(SEEN_KEY).split(",")) {
      const i = doors.findIndex((d) => d.id === id);
      if (i >= 0) world.seen.add(i);
    }
    const onDoor = (e: Event) => show((e as CustomEvent<number>).detail);
    window.addEventListener(DOOR_EVENT, onDoor);
    return () => window.removeEventListener(DOOR_EVENT, onDoor);
  });

  function show(i: number) {
    world.seen.add(i);
    writeStore(SEEN_KEY, [...world.seen].map((n) => doors[n].id).join(","));
    track("portfolio_open", { route, placement: "karya", project: doors[i].id });
    setOpen(i);
  }

  return (
    <>
      <div className="project" role="status">
        <h3>{project.name}</h3>
        <p className="hint">{project.status}. {project.category}.</p>
        <p>{project.summary}</p>
        {project.url && <a className="link" href={project.url} target="_blank" rel="noopener">Buka {project.name}</a>}
      </div>
      <div className="choices door-names" role="group" aria-label="Pilih pintu proyek">
        {doors.map((d, i) => (
          <button key={d.id} type="button" className="choice-button" aria-pressed={i === open} onClick={() => show(i)}>{d.name.replace(/ \(.*/, "")}</button>
        ))}
      </div>
      <div className="next-door">
        <button type="button" className="button quiet" onClick={() => show((open + 1) % doors.length)}>Buka pintu berikutnya</button>
        <p className="hint">Pintu {open + 1} dari {doors.length}. Yang pernah dibuka tetap terbuka sedikit.</p>
      </div>
    </>
  );
}

const rooms: Record<RoomId, { title: string; line?: string; Dock: React.ComponentType<{ first: ProjectId }> }> = {
  etalase: { title: "Iklannya jual satu produk. Kenapa kliknya ke semua produk?", line: "Kami sambungkan iklan ke produk yang tepat, sampai pilihannya terbawa ke chat.", Dock: Etalase },
  admin: { title: "Bagaimana kalau cukup satu kali input?", line: "Pesanan, stok, dan laporan dalam satu alur.", Dock: Admin },
  sales: { title: "Siapa yang pegang calon pelanggan ini?", line: "Enam langkah PLCRM, dari janji temu sampai disetujui supervisor.", Dock: Sales },
  gudang: { title: "AI bisa bikin website. Siapa yang dapat stok terakhir?", line: "Kami bantu menentukan aturannya dan menguji transaksi yang gagal.", Dock: Gudang },
  karya: { title: "Di balik setiap fitur, ada pekerjaan nyata.", Dock: Karya },
};

export function Rooms({ floors, first }: { floors: RoomId[]; first: ProjectId }) {
  return floors.map((id, i) => {
    const { title, line, Dock } = rooms[id];
    return (
      <section key={id} id={id} className="room" data-stop data-side={i % 2 ? "right" : "left"} aria-labelledby={`${id}-judul`}>
        <div className="wrap" data-copy>
          <div className="room-top">
            <h2 id={`${id}-judul`}>{title}</h2>
            {line && <p className="lead">{line}</p>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- cadangan tanpa WebGL, disembunyikan lewat CSS */}
          <img className="still" src={`/ruko/lantai-${id}.webp`} alt="" width={780} height={607} loading="lazy" />
          <div className="dock"><Dock first={first} /></div>
        </div>
      </section>
    );
  });
}
