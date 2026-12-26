"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { useContact } from "../Contact";

const colors = { Mocha: "#8A6A55", Pasir: "#C9B29F", Kopi: "#4E3A2F" };
const sizes = ["160 × 200", "180 × 200", "200 × 200"];

export function ProductDemo() {
  const { route } = useContact();
  const [color, setColor] = useState<keyof typeof colors>("Mocha");
  const [size, setSize] = useState("");
  const [asked, setAsked] = useState(false);

  return (
    <figure className="demo product-demo" style={{ "--linen": colors[color] } as React.CSSProperties}>
      <div className="product">
        <svg viewBox="0 0 480 230" role="img" aria-label={`Ilustrasi tempat tidur dengan sprei warna ${color}`}>
          <path className="wall" d="M0 0h480v230H0z" />
          <path className="floor" d="M0 184h480v46H0z" />
          <path className="head" d="M92 38h296v120H92z" />
          <path className="linen" d="M70 128q170-26 340 0l14 66q-184 14-368 0z" />
          <path className="fold" d="M64 158q176-20 352 0M150 122l-14 78M330 122l14 78" />
          <path className="pillow" d="M112 92q58-16 116 0 8 22 0 40-58 10-116 0-8-20 0-40zM252 92q58-16 116 0 8 22 0 40-58 10-116 0-8-20 0-40z" />
        </svg>
        <div className="product-form">
          <h2>Sprei {color}</h2>
          <fieldset>
            <legend>Warna</legend>
            <div className="choices">
              {(Object.keys(colors) as (keyof typeof colors)[]).map((name) => (
                <label key={name} className="choice"><input type="radio" name="warna" checked={color === name} onChange={() => { setColor(name); setAsked(false); }} /><span><i style={{ background: colors[name] }} />{name}</span></label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Ukuran</legend>
            <div className="choices">
              {sizes.map((name) => (
                <label key={name} className="choice"><input type="radio" name="ukuran" checked={size === name} onChange={() => { setSize(name); setAsked(false); }} /><span>{name}</span></label>
              ))}
            </div>
          </fieldset>
          <button type="button" className="button quiet" aria-disabled={!size} aria-describedby="tanya-hint" onClick={() => { if (size && !asked) { setAsked(true); track("demo_complete", { route, placement: "hero" }); } }}>
            Tanya stok
          </button>
          <div id="tanya-hint" className="chat" role="status">
            {asked ? <q key={color + size}>Halo, sprei {color} ukuran {size} masih ada?</q> : <p className="hint">{size ? "Pilihan Anda ikut terbawa ke chat." : "Pilih ukuran dulu supaya admin tahu stok mana yang dicek."}</p>}
          </div>
        </div>
      </div>
      <figcaption>Ilustrasi halaman produk, data fiktif</figcaption>
    </figure>
  );
}
