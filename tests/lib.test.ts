import assert from "node:assert/strict";
import { test } from "node:test";
import { doors, routes } from "../lib/content.ts";
import { race, raceScene } from "../lib/race.ts";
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

test("tiap rute punya lima lantai dan pintu pertama yang tampil", () => {
  for (const { floors, first } of Object.values(routes)) {
    assert.deepEqual([...floors].sort(), ["admin", "etalase", "gudang", "karya", "sales"]);
    assert.ok(doors.some((d) => d.id === first));
  }
});

test("barang terakhir hanya berpindah ke satu pembeli", () => {
  const end = (steps: (typeof race)["tahan"]["gagal"]) => raceScene(steps.at(-1));
  assert.deepEqual(end(race.tahan.berhasil), { a: 1, b: 0.15, owner: "a", sold: true });
  assert.deepEqual(end(race.tahan.gagal), { a: 0.15, b: 1, owner: "b", sold: false });
  assert.deepEqual(end(race.bayar.gagal), { a: 0.15, b: 1, owner: "b", sold: true });
  assert.equal(raceScene(race.bayar.berhasil[1]).owner, "");
});
