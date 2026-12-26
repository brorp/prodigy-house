"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_KEY, readStore, subscribeStore, trackingEnabled, writeStore } from "@/lib/track";

export function Consent() {
  const choice = useSyncExternalStore(subscribeStore, () => readStore(CONSENT_KEY), () => "");
  if (!trackingEnabled) return null;
  return (
    <div className="wrap consent">
      <p>
        {choice === "yes" && "Statistik kunjungan aktif. "}
        {choice === "no" && "Statistik kunjungan nonaktif. "}
        Boleh kami mencatat bagian yang Anda buka untuk memperbaiki halaman ini? Isi pesan tidak ikut tercatat.
      </p>
      <div className="actions">
        <button className="link" type="button" aria-pressed={choice === "yes"} onClick={() => writeStore(CONSENT_KEY, "yes")}>Izinkan</button>
        <button className="link" type="button" aria-pressed={choice === "no"} onClick={() => writeStore(CONSENT_KEY, "no")}>Jangan catat</button>
      </div>
    </div>
  );
}
