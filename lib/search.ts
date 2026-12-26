import { services, type Service } from "./content.ts";

const STOP = new Set(["yang", "dan", "di", "ke", "saya", "kami", "sering", "tidak", "mau", "butuh", "ingin", "untuk", "buat", "bikin", "jadi", "bisa", "dengan", "tim", "sistem"]);

const words = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s-]/g, "").split(/[\s-]+/).filter(Boolean);

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** 0 = tidak cocok, 1 = mirip (salah ketik), 2 = awalan sama, 3 = persis. */
function wordScore(query: string, word: string) {
  if (query === word) return 3;
  if (query.length >= 3 && (word.startsWith(query) || (word.length >= 4 && query.startsWith(word)))) return 2;
  const allowed = query.length >= 6 ? 2 : query.length >= 4 ? 1 : 0;
  return allowed && query[0] === word[0] && distance(query, word) <= allowed ? 1 : 0;
}

const best = (query: string, text: string) => Math.max(0, ...words(text).map((w) => wordScore(query, w)));

export type Match = { service: Service; items: string[] };

/** Pencarian yang memaafkan salah ketik dan istilah sehari-hari. Hasil terbaik di urutan pertama. */
export function searchServices(query: string): Match[] {
  const all = words(query);
  const terms = all.filter((w) => !STOP.has(w));
  return Object.values(services)
    .map((service) => {
      const score = terms.reduce(
        (sum, t) => sum + Math.max(...[service.title, ...service.items, ...service.keywords].map((text) => best(t, text))),
        0,
      );
      return { service, score, items: service.items.filter((item) => terms.some((t) => best(t, item) > 0)) };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
}
