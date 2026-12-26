type EventName = "portfolio_open" | "demo_complete" | "whatsapp_click";
type Payload = { route: string; placement: string; project?: string };

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export const trackingEnabled = process.env.NEXT_PUBLIC_TRACKING === "true";
export const CONSENT_KEY = "ph:consent";

/** Hanya utm_source, utm_medium, dan utm_campaign dengan karakter aman. */
export function cleanUtm(search: string) {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    ["utm_source", "utm_medium", "utm_campaign"].flatMap((key) => {
      const value = params.get(key);
      return value && /^[\w.-]{1,64}$/.test(value) ? [[key, value]] : [];
    }),
  );
}

export function track(event: EventName, payload: Payload) {
  if (!trackingEnabled || readStore(CONSENT_KEY) !== "yes") return;
  (window.dataLayer ??= []).push({ event, ...payload, ...cleanUtm(location.search) });
}

/** localStorage bisa diblokir di browser dalam aplikasi, jadi kegagalan dianggap kosong. */
export function readStore(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event("ph:store"));
}

export function subscribeStore(callback: () => void) {
  window.addEventListener("ph:store", callback);
  return () => window.removeEventListener("ph:store", callback);
}
