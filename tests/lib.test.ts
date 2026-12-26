import assert from "node:assert/strict";
import { test } from "node:test";
import { groupedProjects, routes } from "../lib/content.ts";
import { searchServices } from "../lib/search.ts";
import { cleanUtm } from "../lib/track.ts";
import { buildMessage, checkProblem, parseNumber, whatsappUrl } from "../lib/whatsapp.ts";

test("nomor dummy, kosong, atau salah format tidak pernah dipakai", () => {
  for (const bad of [undefined, "", "+62 8XX XXXX XXXX", "6280000000000", "628123456789", "08123987654", "15551234567"])
    assert.equal(parseNumber(bad), null, String(bad));
  assert.equal(parseNumber("+62 813-9876-5021"), "6281398765021");
});

test("pesan di-encode utuh", () => {
  const message = buildMessage("sistem operasional", "stok & laporan #beda? 100%");
  const url = new URL(whatsappUrl("6281398765021", message));
  assert.equal(url.searchParams.get("text"), message);
  assert.match(buildMessage("website", "  "), /saat ini …$/);
});

test("pencarian memaafkan salah ketik dan istilah sehari-hari", () => {
  const top = (q: string) => searchServices(q)[0]?.service.id;
  assert.equal(top("kasir"), "penjualan");
  assert.equal(top("stok sering selisih"), "penjualan");
  assert.equal(top("webiste"), "pelanggan");
  assert.equal(top("otomatsi"), "berulang");
  assert.equal(top("admin lama balas chat"), "berulang");
  assert.equal(top("aplkasi langganan"), "produk");
  assert.deepEqual(searchServices("zzzqqq"), []);
  assert.deepEqual(searchServices("saya mau"), []);
});

test("peringatan data pribadi tidak menghalangi, teks kepanjangan menghalangi", () => {
  assert.equal(checkProblem("Admin menyalin 30 order ke 3 spreadsheet"), null);
  assert.equal(checkProblem("hubungi 0813 9876 5021")?.blocking, false);
  assert.equal(checkProblem("a".repeat(401))?.blocking, true);
});

test("utm disaring", () => {
  assert.deepEqual(cleanUtm("?utm_source=ig&utm_medium=<script>&fbclid=1"), { utm_source: "ig" });
});

test("proyek pilihan rute tampil pertama", () => {
  assert.equal(groupedProjects(routes.website.first)[0][1][0].id, "worthy");
  assert.deepEqual(groupedProjects(routes.sistem.first).map(([s]) => s), ["Pengembangan", "Rancangan", "Pengalaman lintas bisnis"]);
});
