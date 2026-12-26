/**
 * Keadaan yang diubah kontrol di halaman dan dibaca scene 3D setiap frame.
 * Objek biasa, bukan state React, supaya scene bisa dimuat belakangan tanpa merender ulang halaman.
 */
export const world = {
  linen: "#8a6a55",
  size: 1,
  orders: 0,
  step: 0,
  race: { a: 0, b: 0, owner: "" as "" | "a" | "b", sold: false },
  door: -1,
  seen: new Set<number>(),
};

export const DOOR_EVENT = "ph:door";
