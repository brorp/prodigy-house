import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DOOR_EVENT, world } from "./world";

export type RoomId = "etalase" | "admin" | "sales" | "gudang" | "karya";

const W = 9;
const H = 5;
const D = 5;
const GOLD = "#e5c49b";
const IVORY = "#f4f2e9";
const CHAR = "#2b2b2b";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Pegas teredam yang selalu berangkat dari posisi sekarang, jadi bisa disela kapan saja. */
class Spring {
  v = 0;
  constructor(public x: number, private response = 0.45, private damping = 1) {}
  to(target: number, dt: number) {
    const w = (2 * Math.PI) / this.response;
    const steps = Math.ceil(dt / 0.008);
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.v += (w * w * (target - this.x) - 2 * this.damping * w * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

const matte = (color: string, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness, envMapIntensity: 0.55 });

function materials() {
  return {
    ivory: matte(IVORY),
    cream: matte("#e6dcc8"),
    sand: matte("#cdb08a"),
    cocoa: matte("#7d6248"),
    brown: matte("#4d3c2d"),
    char: matte("#33302c", 0.6),
    paper: matte("#fbf9f2", 0.95),
    gold: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.92, roughness: 0.26, envMapIntensity: 1.5 }),
    glow: new THREE.MeshStandardMaterial({ color: GOLD, emissive: "#b07a35", emissiveIntensity: 0.4, metalness: 0.35, roughness: 0.32 }),
    linen: matte(world.linen, 0.95),
  };
}
type Mats = ReturnType<typeof materials>;

const shadowed = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
};
/** Balok bersudut lembut. y adalah alasnya, bukan titik tengah. */
const box = (m: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.06) =>
  shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m), x, y + h / 2, z);
const cyl = (m: THREE.Material, top: number, bottom: number, h: number, x = 0, y = 0, z = 0, seg = 32) =>
  shadowed(new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, seg), m), x, y + h / 2, z);
const ball = (m: THREE.Material, r: number, x = 0, y = 0, z = 0) => shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m), x, y, z);
const group = (...items: THREE.Object3D[]) => (items.length ? new THREE.Group().add(...items) : new THREE.Group());
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => (o.position.set(x, y, z), o);

function painted(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const paint = () => {
    draw(canvas.getContext("2d")!);
    texture.needsUpdate = true;
  };
  paint();
  return { texture, paint };
}
const screen = (texture: THREE.Texture, w: number, h: number) =>
  new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));

const person = (m: THREE.Material, s = 1) => {
  const g = group(cyl(m, 0.16, 0.42, 1.05, 0, 0, 0), ball(m, 0.32, 0, 1.28, 0));
  g.scale.setScalar(s);
  return g;
};

function cat(m: Mats) {
  const head = group(ball(m.brown, 0.3), box(m.brown, 0.13, 0.2, 0.08, -0.16, 0.16, 0, 0.03), box(m.brown, 0.13, 0.2, 0.08, 0.16, 0.16, 0, 0.03), ball(m.gold, 0.035, -0.1, 0.04, 0.28), ball(m.gold, 0.035, 0.1, 0.04, 0.28));
  head.position.set(-0.52, 0.34, 0.16);
  const body = ball(m.brown, 0.46, 0, 0.3, 0);
  body.scale.set(1.25, 0.72, 0.85);
  const tail = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 12, 24, 2.6), m.brown), 0.42, 0.1, 0.12);
  tail.rotation.set(-Math.PI / 2, 0, -0.5);
  return { root: group(body, head, tail), head, tail };
}

type Room = { group: THREE.Group; wall: string; focus: [number, number]; land: [number, number, number]; update(dt: number, time: number, on: number): void };

function etalase(m: Mats): Room {
  const phoneScreen = painted(420, 860, (c) => {
    c.fillStyle = IVORY;
    c.fillRect(0, 0, 420, 860);
    c.fillStyle = "#e6dcc8";
    c.fillRect(0, 0, 420, 400);
    c.fillStyle = world.linen;
    c.beginPath();
    c.roundRect(50, 190, 320, 150, 26);
    c.fill();
    c.fillStyle = "rgb(255 255 255 / .35)";
    c.beginPath();
    c.roundRect(78, 160, 120, 74, 24);
    c.roundRect(222, 160, 120, 74, 24);
    c.fill();
    c.fillStyle = CHAR;
    c.font = "64px " + getComputedStyle(document.documentElement).getPropertyValue("--font-bebas");
    c.fillText("SPREI PILIHAN ANDA", 36, 490, 350);
    ["#8a6a55", "#c9b29f", "#4e3a2f"].forEach((color, i) => {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(36 + i * 86, 530, 66, 66, 8);
      c.fill();
      if (color === world.linen) {
        c.strokeStyle = CHAR;
        c.lineWidth = 6;
        c.stroke();
      }
    });
    c.fillStyle = GOLD;
    c.beginPath();
    c.roundRect(36, 690, 348, 96, 8);
    c.fill();
    c.fillStyle = CHAR;
    c.fillText("TANYA STOK", 100, 761, 220);
  });
  const phone = group(box(m.char, 2.2, 4.3, 0.28, 0, 0, 0, 0.13), at(screen(phoneScreen.texture, 1.98, 4.06), 0, 2.15, 0.146));
  phone.position.set(-2.25, 0.06, -0.5);
  phone.rotation.y = 0.24;

  const arrow = new THREE.Shape([[0, 0], [0, -1], [0.26, -0.76], [0.44, -1.14], [0.6, -1.06], [0.42, -0.7], [0.76, -0.68]].map(([x, y]) => new THREE.Vector2(x, y)));
  const cursor = new THREE.Mesh(new THREE.ExtrudeGeometry(arrow, { depth: 0.14, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), m.gold);
  cursor.castShadow = true;

  const mattress = group(box(m.paper, 3.3, 0.5, 2.7, 0, 0.55, 0, 0.18), box(m.linen, 3.42, 0.46, 2.1, 0, 0.68, 0.42, 0.2), box(m.linen, 1.35, 0.36, 0.66, -0.8, 1.06, -0.9, 0.17), box(m.linen, 1.35, 0.36, 0.66, 0.8, 1.06, -0.9, 0.17));
  const bed = group(box(m.cocoa, 3.6, 0.42, 2.9, 0, 0.16, 0), box(m.cocoa, 3.6, 2.1, 0.24, 0, 0, -1.5, 0.1), mattress);
  bed.position.set(1.45, 0, 0.1);
  bed.rotation.y = -0.2;
  const slippers = group(box(m.gold, 0.24, 0.09, 0.56, -0.17, 0, 0, 0.04), box(m.gold, 0.24, 0.09, 0.56, 0.2, 0, 0.1, 0.04));
  slippers.position.set(-0.55, 0, 1.75);
  slippers.rotation.y = 0.5;
  const lamp = group(cyl(m.char, 0.04, 0.04, 1.4, 0, 3.6, 0), cyl(m.glow, 0.24, 0.62, 0.5, 0, 3.12, 0));
  lamp.position.set(1.45, 0, 0.2);

  const width = new Spring(1, 0.45, 0.72);
  const tint = new THREE.Color();
  let shown = world.linen;
  return {
    group: group(phone, cursor, bed, slippers, lamp),
    wall: "#d9c3a3",
    focus: [0, 7.4],
    land: [-1.35, 2.5, 1.2],
    update(dt, time) {
      m.linen.color.lerp(tint.set(world.linen), 1 - Math.exp(-dt * 7));
      if (shown !== world.linen) {
        shown = world.linen;
        phoneScreen.paint();
        width.v += 1.4;
      }
      const s = width.to(world.size, dt);
      bed.scale.set(s, 1, 1);
      lamp.rotation.z = Math.sin(time * 1.1) * 0.05;
      const tap = Math.pow(Math.max(0, Math.sin(time * 1.7)), 8);
      cursor.position.set(-1.75, 1.35 + Math.sin(time * 0.85) * 0.12, 0.62 - tap * 0.28);
      cursor.rotation.set(0, 0.2, 0.12);
    },
  };
}

function admin(m: Mats): Room {
  const names = ["CHAT", "STOK", "LAPORAN"];
  let filled = 0;
  const screens = names.map((name, i) =>
    painted(360, 260, (c) => {
      c.fillStyle = filled ? GOLD : "#1f1d1b";
      c.fillRect(0, 0, 360, 260);
      c.fillStyle = filled ? CHAR : GOLD;
      c.font = "54px " + getComputedStyle(document.documentElement).getPropertyValue("--font-bebas");
      c.fillText(name, 26, 66);
      const text = filled ? [`ORDER ${17 + filled}`, `SISA ${12 - filled}`, `${6 + filled} ORDER`][i] : ["ORDER 18", "KETIK LAGI", "KETIK LAGI"][i];
      c.font = "84px " + getComputedStyle(document.documentElement).getPropertyValue("--font-bebas");
      c.fillText(text, 26, 160, 310);
      c.globalAlpha = 0.45;
      for (let r = 0; r < 3; r++) c.fillRect(26, 188 + r * 20, 300 - ((r * 83 + i * 47) % 170), 8);
      c.globalAlpha = 1;
    }),
  );
  const monitors = screens.map(({ texture }, i) => {
    const g = group(box(m.char, 1.9, 1.42, 0.2, 0, 0.42, 0, 0.09), at(screen(texture, 1.74, 1.26), 0, 1.13, 0.106), cyl(m.char, 0.09, 0.09, 0.45, 0, 0.02, -0.05), cyl(m.char, 0.4, 0.44, 0.07));
    g.position.set((i - 1) * 2.12, 1.52, i === 1 ? -0.75 : -0.5);
    g.rotation.y = (1 - i) * 0.26;
    return g;
  });
  const desk = group(box(m.cocoa, 6.9, 0.2, 2.1, 0, 1.32, -0.2), box(m.brown, 0.2, 1.32, 1.9, -3.2, 0, -0.2), box(m.brown, 0.2, 1.32, 1.9, 3.2, 0, -0.2));
  const kitty = cat(m);
  kitty.root.position.set(1.9, 1.52, 0.42);
  const paper = group();
  for (let i = 0; i < 11; i++) {
    const sheet = box(i % 4 === 3 ? m.sand : m.paper, 0.98, 0.075, 1.24, 0, i * 0.08, 0, 0.02);
    sheet.rotation.y = Math.sin(i * 5.3) * 0.22;
    paper.add(sheet);
  }
  paper.position.set(-2.35, 1.52, 0.42);
  const galon = group(cyl(m.cream, 0.5, 0.5, 1.5), cyl(m.gold, 0.4, 0.46, 0.85, 0, 1.55, 0), ball(m.gold, 0.4, 0, 2.4, 0));
  galon.position.set(-3.85, 0, 0.9);
  const blades = group(...[0, 1, 2].map((i) => {
    const arm = group(box(m.brown, 1.5, 0.05, 0.34, 0.9, 0, 0, 0.02));
    arm.rotation.y = (i * Math.PI * 2) / 3;
    return arm;
  }), cyl(m.gold, 0.2, 0.2, 0.16));
  const fan = group(cyl(m.char, 0.05, 0.05, 0.6, 0, 4.4, 0), at(blades, 0, 4.3, 0));
  const flying = [0, 1, 2].map(() => box(m.glow, 0.3, 0.3, 0.3, 0, 0, 0, 0.05));
  let seenOrders = 0;
  let flight = 2;

  return {
    group: group(desk, ...monitors, kitty.root, paper, galon, fan, ...flying),
    wall: "#bfa27c",
    focus: [0, 8],
    land: [0, 1.9, 0.75],
    update(dt, time) {
      blades.rotation.y = time * 2.6;
      kitty.root.scale.y = 1 + Math.sin(time * 1.6) * 0.035;
      kitty.tail.rotation.z = -0.5 + Math.sin(time * 1.3) * 0.16;
      kitty.head.rotation.z = mix(0.22, 0, smooth(0, 0.3, flight) * (1 - smooth(1.2, 1.9, flight)));
      if (seenOrders !== world.orders) {
        seenOrders = world.orders;
        flight = 0;
      }
      flight = Math.min(2, flight + dt * 1.15);
      const arrived = flight > 0.82 && world.orders > 0 ? world.orders : 0;
      if (arrived && arrived !== filled) {
        filled = arrived;
        screens.forEach((s) => s.paint());
      } else if (!world.orders && filled) {
        filled = 0;
        screens.forEach((s) => s.paint());
      }
      flying.forEach((c, i) => {
        const t = clamp(flight * 1.15 - i * 0.08);
        c.visible = t > 0 && t < 1;
        const e = 1 - Math.pow(1 - t, 2.4);
        c.position.set(mix(0, (i - 1) * 2.12, e), mix(2, 2.7, e) + Math.sin(e * Math.PI) * 1.1, mix(0.75, -0.4, e));
        c.rotation.set(t * 5, t * 7, 0);
      });
      paper.children.forEach((sheet, i) => {
        const gone = world.orders ? smooth(0.4 + i * 0.05, 1.3 + i * 0.05, flight) : 0;
        const keep = i > 3 ? gone : 0;
        sheet.scale.setScalar(Math.max(0.001, 1 - keep));
      });
    },
  };
}

function sales(m: Mats): Room {
  const mats = Array.from({ length: 6 }, () => matte("#e9e1d0", 0.7));
  const stairs = mats.map((mat, i) => box(mat, 1.16, 0.46 + i * 0.46, 2.3, -3 + i * 1.18, 0, 0.1, 0.05));
  const walker = person(m.gold, 0.92);
  const boss = person(m.brown, 1.18);
  boss.position.set(3.95, 0, -1.35);
  const bell = group(cyl(m.gold, 0.12, 0.42, 0.44, 0, 0.1, 0), ball(m.gold, 0.1, 0, 0.6, 0), cyl(m.char, 0.5, 0.5, 0.1));
  bell.position.set(3.72, 2.76, -0.55);
  const x = new Spring(-3, 0.5, 0.9);
  const y = new Spring(0.46, 0.5, 0.9);
  const hop = new Spring(0, 0.34, 0.55);
  let last = 0;
  const gold = new THREE.Color(GOLD);
  const pale = new THREE.Color("#e9e1d0");
  return {
    group: group(...stairs, walker, boss, bell),
    wall: "#8f7354",
    focus: [0.1, 7.8],
    land: [-3, 2.3, 0.2],
    update(dt, time) {
      const at = Math.min(world.step, 5);
      if (last !== world.step) {
        hop.v = 11;
        last = world.step;
      }
      walker.position.set(x.to(-3 + at * 1.18, dt), y.to(0.46 + at * 0.46, dt) + Math.max(0, hop.to(0, dt)), 0.2);
      walker.scale.y = 0.92 * (1 + clamp(hop.v * 0.014, -0.12, 0.16));
      const done = world.step >= 6;
      mats.forEach((mat, i) => {
        const on = i < world.step;
        mat.color.lerp(on ? gold : pale, 1 - Math.exp(-dt * 9));
        mat.metalness = mix(mat.metalness, on ? 0.7 : 0, 1 - Math.exp(-dt * 9));
        mat.roughness = mix(mat.roughness, on ? 0.32 : 0.7, 1 - Math.exp(-dt * 9));
        stairs[i].scale.y = 1 + (done ? Math.max(0, Math.sin(time * 6 - i * 0.7)) * 0.05 : 0);
      });
      bell.rotation.z = done ? Math.sin(time * 16) * 0.16 : 0;
      boss.rotation.z = Math.sin(time * 1.2) * 0.03;
      if (done) walker.position.y += Math.abs(Math.sin(time * 7)) * 0.3;
    },
  };
}

function cart(m: Mats, rider: THREE.Material) {
  const bars: THREE.Object3D[] = [];
  for (let i = 0; i < 6; i++) bars.push(box(m.gold, 0.045, 0.62, 0.045, -0.55 + i * 0.22, 0.62, 0.42, 0.02), box(m.gold, 0.045, 0.62, 0.045, -0.55 + i * 0.22, 0.62, -0.42, 0.02));
  for (const y of [0.6, 0.92, 1.24]) for (const z of [0.42, -0.42]) bars.push(box(m.gold, 1.22, 0.05, 0.05, 0, y, z, 0.02));
  const wheels = [-0.45, 0.45].flatMap((x) => [0.35, -0.35].map((z) => {
    const w = cyl(m.char, 0.15, 0.15, 0.09, x, 0, z, 20);
    w.rotation.x = Math.PI / 2;
    w.position.y = 0.15;
    return w;
  }));
  const pusher = person(rider, 1.12);
  pusher.position.x = -1.3;
  return { root: group(...bars, ...wheels, box(m.gold, 1.2, 0.05, 0.86, 0, 0.56, 0, 0.02), box(m.char, 0.5, 0.07, 0.9, -0.78, 1.28, 0, 0.03), pusher), pusher };
}

function gudang(m: Mats): Room {
  const racks = [-1, 1].map((side) => {
    const rack = group(...[0.7, 1.9, 3.1].map((y) => box(m.sand, 2.5, 0.1, 1, 0, y, 0, 0.02)), ...[-1.2, 1.2].flatMap((x) => [-0.45, 0.45].map((z) => box(m.char, 0.09, 3.7, 0.09, x, 0, z, 0.02))));
    rack.position.set(side * 2.95, 0, -1.85);
    return rack;
  });
  const plinth = group(cyl(m.char, 0.95, 1.05, 0.5, 0, 0, 0, 48), cyl(m.gold, 0.97, 0.97, 0.06, 0, 0.46, 0, 48));
  const parcel = group(box(m.sand, 1, 0.8, 1), box(m.gold, 0.22, 0.82, 1.02, 0, -0.01, 0, 0.01));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(0, 2.7, 0);
  const a = cart(m, m.ivory);
  const b = cart(m, m.brown);
  b.root.rotation.y = Math.PI;
  const ax = new Spring(-3.1, 0.55, 0.62);
  const bx = new Spring(3.1, 0.55, 0.62);
  const px = new Spring(0, 0.5, 0.75);
  const py = new Spring(0.52, 0.5, 0.75);
  return {
    group: group(...racks, plinth, parcel, beam, a.root, b.root),
    wall: "#a98a63",
    focus: [0, 8.4],
    land: [0, 2.1, 0.4],
    update(dt, time) {
      const { race } = world;
      a.root.position.set(ax.to(-3.1 + race.a * 1.45, dt), 0, 0.55);
      b.root.position.set(bx.to(3.1 - race.b * 1.45, dt), 0, 0.55);
      a.pusher.rotation.z = -clamp(ax.v * 0.05, -0.3, 0.3);
      b.pusher.rotation.z = -clamp(-bx.v * 0.05, -0.3, 0.3);
      const target = race.owner === "a" ? ax.x : race.owner === "b" ? bx.x : 0;
      const taken = race.owner && race.sold;
      parcel.position.set(px.to(taken ? target : race.owner ? target * 0.18 : 0, dt), py.to(taken ? 0.72 : race.owner ? 0.95 : 0.52, dt), taken ? 0.55 : 0);
      parcel.rotation.y = race.owner ? parcel.rotation.y * 0.94 : Math.sin(time * 0.6) * 0.35;
      parcel.scale.setScalar(taken ? 0.8 : 1);
    },
  };
}

function trinkets(m: Mats) {
  const house = group(box(m.gold, 0.6, 0.5, 0.5), shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.4, 4), m.char), 0, 0.7, 0));
  house.children[1].rotation.y = Math.PI / 4;
  const calendar = group(box(m.ivory, 0.7, 0.7, 0.12), box(m.gold, 0.7, 0.2, 0.14, 0, 0.52, 0), ...[0, 1, 2, 3, 4, 5].map((i) => box(m.char, 0.1, 0.1, 0.14, -0.2 + (i % 3) * 0.2, 0.3 - Math.floor(i / 3) * 0.18, 0.01, 0.02)));
  const chat = group(box(m.gold, 0.8, 0.52, 0.2, 0, 0.2, 0, 0.09), box(m.gold, 0.18, 0.18, 0.18, -0.24, 0.08, 0, 0.03), ...[-0.2, 0, 0.2].map((x) => ball(m.char, 0.055, x, 0.46, 0.1)));
  const comb = group(box(m.gold, 0.9, 0.2, 0.12, 0, 0.44, 0), ...Array.from({ length: 9 }, (_, i) => box(m.gold, 0.05, 0.4, 0.08, -0.4 + i * 0.1, 0.08, 0, 0.02)));
  const pillow = box(m.ivory, 1, 0.66, 0.34, 0, 0.05, 0, 0.16);
  pillow.rotation.z = 0.16;
  const bowl = group(cyl(m.ivory, 0.46, 0.22, 0.34), ball(m.gold, 0.18, -0.12, 0.42, 0), ball(m.sand, 0.2, 0.14, 0.42, 0.05), ball(m.cocoa, 0.15, 0.02, 0.5, -0.12));
  const vial = group(cyl(m.ivory, 0.22, 0.22, 0.55), cyl(m.gold, 0.13, 0.13, 0.12, 0, 0.55, 0), cyl(m.char, 0.17, 0.17, 0.12, 0, 0.66, 0));
  const blocks = group(box(m.gold, 0.4, 0.4, 0.4, -0.21, 0, 0), box(m.cocoa, 0.4, 0.4, 0.4, 0.21, 0, 0), box(m.ivory, 0.4, 0.4, 0.4, 0, 0.41, 0));
  return [house, calendar, chat, comb, group(pillow, box(m.gold, 1.03, 0.1, 0.36, 0, 0.33, 0, 0.04)), bowl, vial, blocks];
}

/** `ids` adalah posisi proyek yang tampil di `projects`, supaya tiap proyek selalu punya bendanya sendiri. */
function karya(m: Mats, ids: number[]): Room & { doors: THREE.Object3D[] } {
  const all = trinkets(m);
  const items = ids.map((id) => all[id % all.length]);
  const hits: THREE.Object3D[] = [];
  const root = group();
  const units = items.map((item, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const home = new THREE.Vector3(-3.09 + col * 2.06, row ? 0.12 : 2.52, -1.55);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.05), m.glow);
    back.position.set(0, 1.03, -0.05);
    const frame = group(box(m.brown, 0.12, 2.2, 0.26, -0.72, 0, 0, 0.03), box(m.brown, 0.12, 2.2, 0.26, 0.72, 0, 0, 0.03), box(m.brown, 1.56, 0.12, 0.26, 0, 2.1, 0, 0.03));
    const leaf = group(box([m.ivory, m.sand, m.cocoa, m.cream][(col + row) % 4], 1.28, 2.06, 0.1, 0.64, 0, 0, 0.03), ball(m.gold, 0.07, 1.12, 1, 0.1), box(m.gold, 0.3, 0.14, 0.04, 0.64, 1.6, 0.06, 0.02));
    leaf.position.set(-0.64, 0, 0.06);
    leaf.traverse((o) => (o.userData.door = i));
    hits.push(leaf);
    const unit = group(back, frame, leaf);
    unit.position.copy(home);
    root.add(unit, item);
    item.position.copy(home);
    return { leaf, item, home, swing: new Spring(0, 0.6, 0.7), out: new Spring(0, 0.6, 0.78) };
  });
  root.add(box(m.sand, 8.6, 0.1, 1.5, 0, 2.4, -1.2, 0.02));
  return {
    group: root,
    doors: hits,
    wall: "#6f5a43",
    focus: [0, 8.6],
    land: [0, 5.4, 2.4],
    update(dt, time) {
      units.forEach(({ leaf, item, home, swing, out }, i) => {
        const open = world.door === i;
        leaf.rotation.y = -swing.to(open ? 2 : world.seen.has(i) ? 0.45 : 0, dt);
        const o = out.to(open ? 1 : 0, dt);
        item.visible = o > 0.02;
        item.position.set(mix(home.x, 0, o), mix(home.y + 0.6, 1.5, o), mix(home.z, 1.7, o));
        item.scale.setScalar(Math.max(0.001, mix(0.7, 1.9, o)));
        item.rotation.y = time * 0.9 + i;
      });
    },
  };
}

function shell(m: Mats, wall: string) {
  const paint = matte(wall, 0.95);
  const slab = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const b = box(mat, w, h, d, x, y, z, 0.05);
    b.castShadow = false;
    return b;
  };
  return group(slab(paint, W, H, 0.2, 0, 0, -D / 2 - 0.1), slab(paint, 0.24, H, D, -W / 2 - 0.12, 0, 0), slab(paint, 0.24, H, D, W / 2 + 0.12, 0, 0), slab(m.brown, W + 0.48, 0.36, D + 0.5, 0, -0.36, 0.1), slab(m.gold, W + 0.56, 0.1, 0.1, 0, -0.23, D / 2 + 0.37));
}

const SLATS = 14;
function shutter(color: string) {
  const mat = matte(color, 0.55);
  mat.metalness = 0.25;
  const slats = new THREE.InstancedMesh(new RoundedBoxGeometry(W + 0.3, H / SLATS - 0.03, 0.12, 2, 0.05), mat, SLATS);
  slats.castShadow = slats.receiveShadow = true;
  slats.frustumCulled = false;
  const spot = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    slats,
    open(amount: number) {
      for (let i = 0; i < SLATS; i++) {
        const y = (i + 0.5) * (H / SLATS) + amount * H * 1.02;
        slats.setMatrixAt(i, y > H ? hidden : spot.makeTranslation(0, y, D / 2 + 0.18));
      }
      slats.instanceMatrix.needsUpdate = true;
    },
  };
}

function rooftop(m: Mats, logo: THREE.Texture) {
  const deck = box(m.brown, W + 0.48, 0.36, D + 0.5, 0, -0.36, 0.1);
  logo.colorSpace = THREE.SRGBColorSpace;
  logo.anisotropy = 8;
  logo.repeat.set(0.86, 0.54);
  logo.offset.set(0.07, 0.23);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.5), new THREE.MeshBasicMaterial({ map: logo, toneMapped: false }));
  face.position.set(0, 1.83, 0.17);
  const sign = group(box(m.gold, 5.86, 3.76, 0.24, 0, -0.05, 0, 0.08), face, box(m.char, 0.16, 1.2, 0.16, -2, -1, 0), box(m.char, 0.16, 1.2, 0.16, 2, -1, 0));
  sign.position.set(-1.1, 1.0, 1.5);
  const tank = group(cyl(m.gold, 0.95, 0.95, 1.7, 0, 1, 0, 40), cyl(m.gold, 0.2, 0.95, 0.35, 0, 2.7, 0, 40), ...[0.5, 0.95, 1.4].map((y) => cyl(m.gold, 0.985, 0.985, 0.07, 0, 1 + y - 0.1, 0, 40)), ...[-0.6, 0.6].flatMap((x) => [-0.6, 0.6].map((z) => box(m.char, 0.12, 1, 0.12, x, 0, z, 0.02))));
  tank.position.set(3.1, 0, -0.7);
  const shirts = [m.ivory, m.sand, m.cocoa].map((mat, i) => {
    const s = group(box(mat, 0.56, 0.72, 0.06, 0, -0.76, 0, 0.03), box(mat, 0.92, 0.24, 0.06, 0, -0.28, 0, 0.03));
    s.position.set(2.55 + i * 0.78, 1.55, 2.1);
    s.scale.setScalar(0.72);
    return s;
  });
  const line = group(box(m.char, 0.05, 1.7, 0.05, 2.05, 0, 2.1), box(m.char, 0.05, 1.7, 0.05, 4.6, 0, 2.1), box(m.ivory, 2.55, 0.02, 0.02, 3.32, 1.55, 2.1, 0.005), ...shirts);
  const wall = [box(m.ivory, W + 0.5, 0.5, 0.18, 0, 0, D / 2 + 0.24), box(m.ivory, 0.18, 0.5, D, -W / 2 - 0.15, 0, 0), box(m.ivory, 0.18, 0.5, D, W / 2 + 0.15, 0, 0)];
  return {
    group: group(deck, sign, tank, line, ...wall),
    update: (time: number) => shirts.forEach((s, i) => (s.rotation.x = Math.sin(time * 2.1 + i * 0.8) * 0.22 + 0.08)),
  };
}

type Options = { canvas: HTMLCanvasElement; order: RoomId[]; doors: number[]; reduced: boolean; logo: string; onReady(): void };

/**
 * Ruko 3D di belakang halaman. Posisi kamera sepenuhnya mengikuti gulir: setiap elemen [data-stop]
 * adalah satu perhentian, dari atap (0), tampak depan (1), tiap lantai, sampai ruko utuh di penutup.
 */
export async function startRuko({ canvas, order, doors, reduced, logo, onReady }: Options) {
  const sign = await new THREE.TextureLoader().loadAsync(logo);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 260);

  const m = materials();
  const makers = { etalase, admin, sales, gudang, karya: (mats: Mats) => karya(mats, doors) };
  const colors = ["#d8c7ab", "#b79a74", "#e8e2d3", "#8f7354", "#cdb08a"];
  const floors = order.map((id, i) => {
    const room = makers[id](m);
    const door = shutter(colors[i]);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.3, H), new THREE.MeshBasicMaterial({ color: CHAR, transparent: true, depthWrite: false }));
    shade.position.set(0, H / 2, D / 2 + 0.08);
    shade.renderOrder = 2;
    const all = group(shell(m, room.wall), room.group, door.slats, shade);
    const ac = group(box(m.ivory, 0.6, 0.8, 1.3, 0, 0, 0), cyl(m.char, 0.3, 0.3, 0.05, 0.31, 0.38, 0));
    ac.children[1].rotation.z = Math.PI / 2;
    // Selalu di sisi yang menjauhi teks, karena teks bergantian kiri dan kanan.
    const outer = i % 2 ? -1 : 1;
    ac.rotation.y = outer < 0 ? Math.PI : 0;
    ac.position.set(outer * (W / 2 + 0.55), 2.4, 0.8);
    all.add(ac);
    scene.add(all);
    return { room, door, shade, all };
  });
  const roof = rooftop(m, sign);
  scene.add(roof.group);
  // Tangga piksel khas PH menempel di sisi kanan ruko.
  const pixels = group(...[0, 1, 2, 3, 4, 5].map((i) => box(m.gold, 0.9, 0.9, 0.9, 5.5 + (5 - i) * 0.9, -4.6 + i * 0.9, 1.6, 0.03)));
  scene.add(pixels);

  const cube = box(m.glow, 0.62, 0.62, 0.62, 0, 0, 0, 0.09);
  scene.add(cube);

  const sun = new THREE.DirectionalLight("#ffedd2", 2.15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  const lamp = new THREE.PointLight("#ffdca8", 26, 14, 1.6);
  scene.add(sun, sun.target, lamp, new THREE.HemisphereLight("#fff4e2", "#3a2e24", 0.55));

  const stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
  const copies = stops.map((s) => s.querySelector<HTMLElement>("[data-copy]"));
  const last = stops.length - 1;
  let width = 0;
  let height = 0;
  let portrait = false;
  let heroShift = 0;
  let gaps: { fit: number; shift: number }[] = [];
  const heroText = document.querySelector("[data-hero-cta]")!;
  let ratio = Math.min(devicePixelRatio, 2);

  function resize() {
    // Tinggi kanvas dikunci ke lvh lewat CSS, jadi bilah alamat ponsel tidak memicu ukuran ulang.
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    portrait = width / height < 0.95;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Di ponsel, papan nama selalu mulai tepat di bawah tombol hero, setinggi apa pun teksnya.
    const textEnd = heroText.getBoundingClientRect().bottom - stops[0].getBoundingClientRect().top;
    heroShift = (height / 2 - textEnd - 34 - 7.7 * (width / 12.2)) / height;
    // Ruangan mengisi celah antara judul dan kontrol, supaya peraganya tidak pernah tertutup.
    gaps = copies.slice(2, last).map((copy) => {
      const base = copy!.getBoundingClientRect().top;
      const top = copy!.querySelector(".room-top")!.getBoundingClientRect().bottom - base + 8;
      const bottom = copy!.querySelector(".dock")!.getBoundingClientRect().top - base;
      return { fit: Math.min(15, (5.7 * width) / Math.max(60, bottom - top)), shift: (height / 2 - (top + bottom) / 2) / height };
    });
  }

  /** Posisi gulir sebagai angka pecahan: 2.0 tepat di perhentian kedua, 2.5 di tengah perjalanan. */
  function progress() {
    const vh = innerHeight;
    let t = 0;
    for (let i = 0; i < stops.length; i++) {
      const { top, height: h } = stops[i].getBoundingClientRect();
      if (top <= 0) t = i + (i < last ? smooth(0, 1, clamp((vh - (top + h)) / vh)) : 0);
    }
    return t;
  }

  type View = { x: number; y: number; w: number; yaw: number; pitch: number; sx: number; sy: number };
  const spacing = (e: number) => mix(5.42, portrait ? 14 : 11.5, e);
  function view(stop: number, S: number): View {
    if (stop <= 0)
      return portrait ? { x: 0.2, y: 2.6, w: 12.2, yaw: -0.38, pitch: 0.1, sx: 0, sy: heroShift } : { x: 0.6, y: 2.5, w: 28.5, yaw: -0.42, pitch: 0.12, sx: 0.275, sy: -0.02 };
    if (stop === 1)
      return portrait ? { x: 0, y: -2 * S + 4.5, w: 37, yaw: 0.5, pitch: 0.2, sx: 0, sy: -0.165 } : { x: 0, y: -2 * S + 4.6, w: 86, yaw: 0.6, pitch: 0.2, sx: 0.22, sy: 0.03 };
    if (stop >= last)
      return portrait ? { x: 0, y: -2 * S + 4.6, w: 33, yaw: -0.5, pitch: 0.12, sx: 0, sy: -0.09 } : { x: 0, y: -2 * S + 4.6, w: 60, yaw: -0.55, pitch: 0.12, sx: -0.25, sy: 0 };
    const i = stop - 2;
    const side = i % 2 ? 1 : -1;
    const [fx, fw] = floors[i].room.focus;
    const { fit, shift } = gaps[i];
    return { x: fx, y: -i * S + H / 2, w: portrait ? Math.max(fw + 0.5, fit) : fw * 1.95, yaw: side * (portrait ? 0.16 : 0.28), pitch: 0.13, sx: portrait ? 0 : -side * 0.235, sy: portrait ? shift : 0.02 };
  }

  const pointer = { x: 0, y: 0 };
  const yawSpring = new Spring(0, 0.9);
  const pitchSpring = new Spring(0, 0.9);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
  };

  const ray = new THREE.Raycaster();
  const clickable = floors.flatMap(({ room }) => ("doors" in room ? (room.doors as THREE.Object3D[]) : []));
  function doorAt(e: MouseEvent) {
    if (e.target !== canvas) return null;
    ray.setFromCamera(new THREE.Vector2((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2), camera);
    return ray.intersectObjects(clickable, true)[0]?.object.userData.door as number | undefined;
  }
  const onClick = (e: MouseEvent) => {
    const door = Math.abs(current - (order.indexOf("karya") + 2)) < 0.4 ? doorAt(e) : null;
    if (door != null) window.dispatchEvent(new CustomEvent(DOOR_EVENT, { detail: door }));
  };

  let current = progress();
  let time = 0;
  let before = 0;
  let slow = 0;
  let frame = 0;
  let ready = false;
  const intro = new Spring(0, 1.5, 1);
  const eye = new THREE.Vector3();
  const focus = new THREE.Vector3();

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    // Kurangi resolusi hanya jika perangkat benar-benar kewalahan selama sekitar setengah detik.
    slow = now - before > 26 && now - before < 200 ? slow + 1 : Math.max(0, slow - 1);
    before = now;
    if (slow > 30 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.35);
      slow = 0;
      width = 0;
    }
    resize();

    const target = progress();
    // Bagian denah dan struk menutupi kanvas, jadi tidak perlu digambar.
    const covered = stops[last].getBoundingClientRect().top > innerHeight && stops[last - 1].getBoundingClientRect().bottom < 0;
    if (covered && ready) {
      current = target;
      return;
    }
    current = reduced ? Math.round(target) : mix(current, target, 1 - Math.exp(-dt * 9));
    if (!reduced) time += dt;

    const apart = smooth(0.1, 1, current) * (1 - smooth(last - 0.9, last - 0.1, current));
    const S = spacing(apart * mix(portrait ? 0.24 : 0.36, 1, smooth(1, 1.6, current)));
    const finale = smooth(last - 0.6, last, current);
    const opened = intro.to(reduced || ready ? 1 : 0, dt);

    floors.forEach(({ room, door, shade, all }, i) => {
      const near = 1 - Math.min(1, Math.abs(current - (i + 2)));
      all.position.y = -i * S;
      const open = Math.max(i === 0 ? opened * 0.94 : 0, smooth(i + 1.05, i + 1.85, current), i < 3 ? smooth(0.3, 1, current) * 0.55 : 0, finale);
      door.open(open);
      const lit = Math.max(smooth(0, 0.7, near), i === 0 ? 1 - smooth(1.2, 2, current) * (1 - smooth(1.3, 2, current)) : 0, finale, current < 1.6 ? 0.75 : 0);
      (shade.material as THREE.MeshBasicMaterial).opacity = (1 - lit) * 0.82;
      shade.visible = lit < 0.99;
      const y = -i * S;
      const visible = Math.abs(y + H / 2 - focus.y) < (camera.userData.half ?? 99) + 6;
      all.visible = visible || !ready;
      if (visible) room.update(dt, time, near);
    });
    roof.group.position.y = 5.42 + apart * (S > 9 ? 9 : 4);
    roof.update(time);
    pixels.position.y = roof.group.position.y + 0.1;
    pixels.children.forEach((p, i) => (p.position.y = -4.15 + i * 0.9 + Math.max(0, Math.sin(time * 1.5 - i * 0.55)) * 0.14));

    // Satu order jatuh dari atap, lewat depan tiap lantai, lalu mendarat di peraga berikutnya.
    const leg = clamp(current - 1, 0, order.length);
    const from = Math.floor(leg);
    const f = leg - from;
    const spot = (n: number): [number, number, number] => {
      if (n === 0) return [3.6, roof.group.position.y + 4.6, 3];
      const { land } = floors[Math.min(n, floors.length) - 1].room;
      return [land[0], land[1] - (n - 1) * S, land[2]];
    };
    const p = spot(from);
    const q = spot(from + 1);
    const fall = f < 0.18 ? -Math.sin((f / 0.18) * Math.PI) * 0.05 : Math.pow((f - 0.18) / 0.82, 1.8);
    cube.position.set(mix(p[0], q[0], smooth(0.1, 0.9, f)), mix(p[1], q[1], fall) + Math.sin(time * 1.8) * 0.08 * (1 - Math.min(1, f * 5)), mix(p[2], q[2], f) + Math.sin(f * Math.PI) * 2.6);
    cube.rotation.set(f * 9 + time * 0.25, f * 7 + time * 0.6, 0);
    cube.visible = finale < 0.5;

    const i0 = Math.floor(clamp(current, 0, last - 0.0001));
    const k = clamp(current - i0);
    const A = view(i0, S);
    const B = view(i0 + 1, S);
    const v = Object.fromEntries((Object.keys(A) as (keyof View)[]).map((key) => [key, mix(A[key], B[key], k)])) as View;
    const yaw = v.yaw + yawSpring.to(pointer.x * -0.22, dt) + (reduced ? 0 : Math.sin(time * 0.35) * 0.035);
    const pitch = v.pitch + pitchSpring.to(pointer.y * 0.1, dt);
    const tall = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = v.w / camera.aspect / tall + D / 2;
    camera.userData.half = v.w / camera.aspect / 2;
    focus.set(v.x, v.y, 0);
    eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance).add(focus);
    camera.position.copy(eye);
    camera.lookAt(focus);
    camera.setViewOffset(width, height, -v.sx * width, -v.sy * height * -1, width, height);

    const reach = clamp(v.w * 0.9, 9, 34);
    if (Math.abs(sun.shadow.camera.right - reach) > 0.5) {
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
      sun.shadow.camera.updateProjectionMatrix();
    }
    sun.target.position.copy(focus);
    sun.position.set(focus.x - 7, focus.y + 11, 17);
    lamp.position.set(focus.x + 0.5, focus.y + 1.3, 1.6);
    lamp.intensity = 26 * smooth(1.4, 2, current) * (1 - finale);

    copies.forEach((copy, i) => {
      if (!copy || i === 0) return;
      const o = i === last ? smooth(last - 0.6, last - 0.05, current) : 1 - smooth(0.16, 0.42, Math.abs(current - i));
      copy.style.opacity = String(o);
      copy.style.visibility = o < 0.02 ? "hidden" : "visible";
    });

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  const onVisibility = () => {
    cancelAnimationFrame(frame);
    if (!document.hidden) {
      before = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibility);
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("pointermove", onMove);
    removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", onVisibility);
    copies.forEach((c) => c?.removeAttribute("style"));
    renderer.dispose();
  };
}
