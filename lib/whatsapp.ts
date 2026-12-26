import type { Topic } from "./content.ts";

export const DISPLAY_NUMBER = "+62 8XX XXXX XXXX";
export const MAX_PROBLEM = 400;

/** Digit internasional untuk wa.me, atau null jika nomor kosong, dummy, atau salah format. */
export function parseNumber(raw: string | undefined) {
  const digits = (raw ?? "").trim().replace(/^\+/, "").replace(/[\s-]/g, "");
  if (!/^628\d{8,11}$/.test(digits)) return null;
  const local = digits.slice(3);
  const isDummy = /^(\d)\1+$/.test(local) || "12345678901234567890".startsWith(local) || "23456789012345".startsWith(local);
  return isDummy ? null : digits;
}

export const whatsappNumber = parseNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

export function buildMessage(topic: Topic, problem: string) {
  return `Halo Prodigy House, saya ingin membahas ${topic}. Kendala kami saat ini ${problem.trim() || "…"}`;
}

export const whatsappUrl = (digits: string, message: string) =>
  `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

/** Pesan perbaikan untuk isi kendala, atau null jika sudah baik. */
export function checkProblem(problem: string): { blocking: boolean; text: string } | null {
  const over = problem.trim().length - MAX_PROBLEM;
  if (over > 0) return { blocking: true, text: `Kelebihan ${over} karakter. Ringkas jadi satu contoh dulu, detail lain bisa menyusul di chat.` };
  if (/\S+@\S+\.\S+|(?:\+?\d[\s-]?){9,}/.test(problem))
    return { blocking: false, text: "Sepertinya ada email atau nomor panjang. Samarkan data pelanggan, misalnya jadi “Pelanggan A”." };
  return null;
}
