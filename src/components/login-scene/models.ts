import * as THREE from "three";

// Warna mengikuti ilustrasi login lama: hijau segar, krem hangat, oranye tanah.
export const PALETTE = {
  islandTop: 0xdcebc4,
  islandSide: 0xc9a97a,
  road: 0xf1e6cc,
  roadLine: 0xffffff,
  soil: 0x9a7350,
  leaf: 0x4caf50,
  leafDark: 0x2e7d32,
  trunk: 0x8d6e4f,
  white: 0xfbfaf5,
  green: 0x2e9e4f,
  greenDark: 0x23803f,
  orange: 0xf5a623,
  tomato: 0xe5533d,
  carrot: 0xf28c28,
  cabbage: 0x9ccc65,
  wood: 0xb98552,
  woodDark: 0x7a5236,
  glass: 0x7fb3d5,
  tire: 0x3a3a3a,
  steel: 0xb8c2cc,
  warehouse: 0xf4e3c1,
  roofOrange: 0xd9822b,
  post: 0xe9b872,
} as const;

const materials = new Map<string, THREE.MeshStandardMaterial>();

// Material dipakai bersama per warna supaya jumlah material tetap sedikit.
export function mat(color: number, options: { emissive?: number; transparent?: boolean } = {}) {
  const key = `${color}-${options.emissive ?? ""}-${options.transparent ? "t" : ""}`;
  let material = materials.get(key);
  if (!material) {
    material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0,
      flatShading: true,
      emissive: options.emissive ?? 0x000000,
      emissiveIntensity: options.emissive ? 0.35 : 0,
      transparent: options.transparent ?? false,
    });
    materials.set(key, material);
  }
  return material;
}

export function clearMaterialCache() {
  materials.forEach((material) => material.dispose());
  materials.clear();
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, castShadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

export function box(w: number, h: number, d: number, color: number, castShadow = true) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat(color), castShadow);
}

// Atap pelana: prisma segitiga memanjang di sumbu Z.
function gableRoof(width: number, height: number, depth: number, color: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return mesh(geometry, mat(color));
}

// Papan nama dari canvas 2D, dipakai untuk "DAPUR MBG" dan "GUDANG TANI".
export function createSign(text: string, background: string, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const ctx = canvas.getContext("2d")!;
  const radius = canvas.height * 0.22;
  ctx.fillStyle = background;
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, radius);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${Math.round(canvas.height * 0.52)}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + canvas.height * 0.03);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
}

export function createTree(scale = 1, round = false) {
  const tree = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 6), mat(PALETTE.trunk));
  trunk.position.y = 0.2;
  tree.add(trunk);
  if (round) {
    const crown = mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(PALETTE.leaf));
    crown.position.y = 0.72;
    tree.add(crown);
  } else {
    const lower = mesh(new THREE.ConeGeometry(0.42, 0.7, 7), mat(PALETTE.leafDark));
    lower.position.y = 0.65;
    const upper = mesh(new THREE.ConeGeometry(0.3, 0.55, 7), mat(PALETTE.leaf));
    upper.position.y = 1.0;
    tree.add(lower, upper);
  }
  tree.scale.setScalar(scale);
  return tree;
}

// Peti kayu berisi hasil panen; isinya bergantian tomat, kol, wortel.
export function createCrate(produce: "tomato" | "cabbage" | "carrot") {
  const crate = new THREE.Group();
  const body = box(0.4, 0.22, 0.3, PALETTE.wood);
  body.position.y = 0.11;
  crate.add(body);
  const color = produce === "tomato" ? PALETTE.tomato : produce === "cabbage" ? PALETTE.cabbage : PALETTE.carrot;
  const geometry =
    produce === "cabbage"
      ? new THREE.IcosahedronGeometry(0.075, 0)
      : produce === "carrot"
        ? new THREE.ConeGeometry(0.04, 0.16, 5)
        : new THREE.SphereGeometry(0.065, 7, 5);
  const positions: [number, number][] = [
    [-0.11, -0.06],
    [0, -0.06],
    [0.11, -0.06],
    [-0.06, 0.06],
    [0.06, 0.06],
  ];
  for (const [x, z] of positions) {
    const item = mesh(geometry, mat(color), false);
    item.position.set(x, 0.27, z);
    if (produce === "carrot") item.rotation.z = Math.PI / 2;
    crate.add(item);
  }
  return crate;
}

export interface TruckModel {
  group: THREE.Group;
  cargo: THREE.Group;
  wheels: THREE.Mesh[];
}

// Pikap putih menghadap +Z; muatan dipisah supaya bisa disembunyikan saat kosong.
export function createTruck(): TruckModel {
  const group = new THREE.Group();
  const chassis = box(0.86, 0.16, 1.9, PALETTE.tire);
  chassis.position.y = 0.3;
  group.add(chassis);

  const cab = box(0.88, 0.58, 0.66, PALETTE.white);
  cab.position.set(0, 0.67, 0.58);
  const windshield = box(0.78, 0.24, 0.02, PALETTE.glass);
  windshield.position.set(0, 0.78, 0.92);
  const sideLeft = box(0.02, 0.22, 0.38, PALETTE.glass);
  sideLeft.position.set(0.45, 0.78, 0.6);
  const sideRight = sideLeft.clone();
  sideRight.position.x = -0.45;
  const stripe = box(0.9, 0.06, 0.68, PALETTE.green);
  stripe.position.set(0, 0.5, 0.58);
  group.add(cab, windshield, sideLeft, sideRight, stripe);

  for (const x of [0.3, -0.3]) {
    const light = mesh(new THREE.BoxGeometry(0.14, 0.07, 0.02), mat(0xfff3b0, { emissive: 0xffe08a }), false);
    light.position.set(x, 0.5, 0.92);
    group.add(light);
  }

  const bed = box(0.88, 0.07, 1.16, PALETTE.white);
  bed.position.set(0, 0.42, -0.36);
  const wallLeft = box(0.04, 0.24, 1.16, PALETTE.white);
  wallLeft.position.set(0.42, 0.57, -0.36);
  const wallRight = wallLeft.clone();
  wallRight.position.x = -0.42;
  const tailgate = box(0.88, 0.24, 0.04, PALETTE.white);
  tailgate.position.set(0, 0.57, -0.92);
  group.add(bed, wallLeft, wallRight, tailgate);

  const wheels: THREE.Mesh[] = [];
  const wheelGeometry = new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12);
  wheelGeometry.rotateZ(Math.PI / 2);
  const hubGeometry = new THREE.CylinderGeometry(0.07, 0.07, 0.13, 8);
  hubGeometry.rotateZ(Math.PI / 2);
  for (const [x, z] of [
    [0.45, 0.55],
    [-0.45, 0.55],
    [0.45, -0.55],
    [-0.45, -0.55],
  ]) {
    const wheel = mesh(wheelGeometry, mat(PALETTE.tire));
    wheel.add(mesh(hubGeometry, mat(PALETTE.steel), false));
    wheel.position.set(x, 0.16, z);
    wheels.push(wheel);
    group.add(wheel);
  }

  const cargo = new THREE.Group();
  const layout: [number, number, "tomato" | "cabbage" | "carrot"][] = [
    [-0.19, -0.1, "cabbage"],
    [0.19, -0.1, "tomato"],
    [-0.19, -0.55, "carrot"],
    [0.19, -0.55, "cabbage"],
  ];
  for (const [x, z, produce] of layout) {
    const crate = createCrate(produce);
    crate.position.set(x, 0.46, z);
    crate.rotation.y = Math.PI / 2;
    cargo.add(crate);
  }
  const sack = mesh(new THREE.SphereGeometry(0.17, 7, 5), mat(PALETTE.warehouse));
  sack.scale.set(1, 0.8, 1.2);
  sack.position.set(0, 0.8, -0.32);
  cargo.add(sack);
  group.add(cargo);

  group.scale.setScalar(0.85);
  return { group, cargo, wheels };
}

// Gudang tengkulak + ladang di sisi kiri pulau.
export function createFarm() {
  const farm = new THREE.Group();

  const warehouse = new THREE.Group();
  const walls = box(1.7, 0.95, 1.25, PALETTE.warehouse);
  walls.position.y = 0.475;
  const roof = gableRoof(1.95, 0.55, 1.45, PALETTE.roofOrange);
  roof.position.y = 0.95;
  const door = box(0.55, 0.65, 0.03, PALETTE.woodDark);
  door.position.set(0, 0.33, 0.64);
  const sign = createSign("GUDANG TANI", "#d9822b", 1.1, 0.24);
  sign.position.set(0, 0.8, 0.645);
  warehouse.add(walls, roof, door, sign);
  farm.add(warehouse);

  const crates: ["tomato" | "cabbage" | "carrot", number, number, number][] = [
    ["tomato", 0.95, 0.35, 0],
    ["cabbage", 1.35, 0.35, 0.2],
    ["carrot", 1.15, 0.0, 0.1],
    ["cabbage", 1.15, 0.35, 0.22],
  ];
  crates.forEach(([produce, x, z, y]) => {
    const crate = createCrate(produce);
    crate.position.set(x, y, 0.55 + z);
    farm.add(crate);
  });

  // Petak ladang di belakang gudang.
  const field = new THREE.Group();
  const soil = box(2.3, 0.06, 1.5, PALETTE.soil, false);
  soil.position.y = 0.03;
  field.add(soil);
  const plantGeometry = new THREE.IcosahedronGeometry(0.11, 0);
  const tomatoGeometry = new THREE.SphereGeometry(0.045, 6, 4);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 7; col++) {
      const plant = mesh(plantGeometry, mat(row % 2 === 0 ? PALETTE.leaf : PALETTE.cabbage));
      plant.position.set(-0.96 + col * 0.32, 0.15, -0.5 + row * 0.33);
      field.add(plant);
      if (row % 2 === 1 && col % 2 === 0) {
        const fruit = mesh(tomatoGeometry, mat(PALETTE.tomato), false);
        fruit.position.set(plant.position.x + 0.06, 0.2, plant.position.z + 0.06);
        field.add(fruit);
      }
    }
  }
  field.position.set(0.3, 0, -1.6);
  farm.add(field);

  return farm;
}

export interface KitchenModel {
  group: THREE.Group;
  steamOrigin: THREE.Vector3;
  dropTarget: THREE.Vector3;
}

// Dapur MBG: dinding putih, atap & papan nama hijau, cerobong berasap.
export function createKitchen(): KitchenModel {
  const group = new THREE.Group();
  const base = box(3.1, 0.1, 2.3, 0xe6e2d6, false);
  base.position.y = 0.05;
  const walls = box(2.7, 1.25, 1.9, PALETTE.white);
  walls.position.y = 0.72;
  const roof = box(3.1, 0.14, 2.3, PALETTE.green);
  roof.position.y = 1.42;
  const roofTop = box(2.8, 0.08, 2.0, PALETTE.greenDark);
  roofTop.position.y = 1.53;
  group.add(base, walls, roof, roofTop);

  const awning = box(2.9, 0.06, 0.62, PALETTE.green);
  awning.position.set(0, 0.99, 1.25);
  awning.rotation.x = 0.12;
  group.add(awning);
  for (const x of [-1.3, 1.3]) {
    const post = box(0.08, 0.9, 0.08, PALETTE.post);
    post.position.set(x, 0.5, 1.5);
    group.add(post);
  }

  const windowPane = box(1.05, 0.5, 0.03, PALETTE.glass);
  windowPane.position.set(0.55, 0.72, 0.96);
  windowPane.material = mat(PALETTE.glass, { emissive: 0xcfe8ff });
  const door = box(0.5, 0.8, 0.03, PALETTE.woodDark);
  door.position.set(-0.7, 0.5, 0.96);
  const sign = createSign("DAPUR MBG", "#2e9e4f", 1.5, 0.32);
  sign.position.set(0, 1.18, 0.97);
  group.add(windowPane, door, sign);

  // Meja saji dengan nampan makanan di samping pintu.
  const counter = box(0.9, 0.42, 0.42, PALETTE.steel);
  counter.position.set(0.55, 0.26, 1.25);
  group.add(counter);
  for (const x of [0.25, 0.55, 0.85]) {
    const tray = box(0.22, 0.04, 0.16, 0xd8dde3);
    tray.position.set(x, 0.49, 1.25);
    const food = box(0.16, 0.03, 0.1, PALETTE.carrot, false);
    food.position.set(x, 0.52, 1.25);
    group.add(tray, food);
  }

  const chimney = box(0.26, 0.55, 0.26, PALETTE.steel);
  chimney.position.set(0.9, 1.8, -0.4);
  group.add(chimney);

  return {
    group,
    steamOrigin: new THREE.Vector3(0.9, 2.1, -0.4),
    dropTarget: new THREE.Vector3(-0.7, 0.45, 1.05),
  };
}

// Pin lokasi melayang seperti pada ilustrasi lama.
export function createPin(color: number) {
  const pin = new THREE.Group();
  const head = mesh(new THREE.SphereGeometry(0.26, 12, 10), mat(color, { emissive: color }), false);
  head.position.y = 0.42;
  const tip = mesh(new THREE.ConeGeometry(0.19, 0.42, 12), mat(color, { emissive: color }), false);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.16;
  const dot = mesh(new THREE.SphereGeometry(0.1, 10, 8), mat(PALETTE.white), false);
  dot.position.set(0, 0.44, 0.2);
  pin.add(head, tip, dot);
  return pin;
}

export function createLeaf() {
  const leaf = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.09),
    new THREE.MeshStandardMaterial({ color: PALETTE.leaf, side: THREE.DoubleSide, roughness: 0.9, flatShading: true }),
  );
  return leaf;
}
