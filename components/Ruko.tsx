"use client";

import { useEffect, useRef } from "react";
import { doors, routes, type RouteKey } from "@/lib/content";

/** Kanvas 3D di belakang halaman. Gambar ruko yang masih tutup tampil sampai scene siap, atau seterusnya jika WebGL tidak ada. */
export function Ruko({ route }: { route: RouteKey }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let stop: (() => void) | undefined;
    let gone = false;
    const mark = (scene: string) => (root.dataset.scene = scene);
    (async () => {
      try {
        // Judul berhuruf Bebas juga digambar ke layar-layar di dalam ruko.
        const [{ startRuko }] = await Promise.all([import("@/lib/ruko"), document.fonts.ready]);
        if (gone) return;
        const end = await startRuko({
          canvas: canvas.current!,
          order: routes[route].floors,
          doors: doors.map((d) => d.slot),
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          logo: "/PH-Matte-cut-persegi-5cm.webp",
          onReady: () => mark("on"),
        });
        if (gone) end();
        else stop = end;
      } catch {
        mark("off");
      }
    })();
    return () => {
      gone = true;
      stop?.();
      delete root.dataset.scene;
    };
  }, [route]);

  return (
    <div className="stage" aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 95/100)" srcSet="/ruko/tutup-hp.webp" width={780} height={1688} />
        <img src="/ruko/tutup.webp" alt="" width={1440} height={900} />
      </picture>
      <canvas ref={canvas} />
    </div>
  );
}
