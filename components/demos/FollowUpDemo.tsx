"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { useContact } from "../Contact";

export function FollowUpDemo() {
  const { route } = useContact();
  const [recorded, setRecorded] = useState(false);

  return (
    <figure className="illustration followup">
      <div role="status">
        <dl>
          <div><dt>Prospek</dt><dd>Prospek 018</dd></div>
          <div><dt>Hari ke-4</dt><dd><span className="hit" data-on={recorded}>{recorded ? "Tercatat" : "Perlu dihubungi"}</span></dd></div>
          <div data-dim={!recorded}><dt>Hari ke-8</dt><dd>{recorded ? "Dijadwalkan" : "Menunggu hari ke-4"}</dd></div>
        </dl>
      </div>
      <button
        type="button"
        className="button quiet"
        onClick={() => {
          if (!recorded) track("demo_complete", { route, placement: "karya", project: "plcrm" });
          setRecorded(!recorded);
        }}
      >
        {recorded ? "Reset ilustrasi" : "Catat follow-up"}
      </button>
      <figcaption>Ilustrasi alur, data fiktif</figcaption>
    </figure>
  );
}
