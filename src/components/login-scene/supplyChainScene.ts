import * as THREE from "three";
import {
  PALETTE,
  clearMaterialCache,
  createFarm,
  createKitchen,
  createLeaf,
  createPin,
  createTree,
  createTruck,
  mat,
  type TruckModel,
} from "./models";

export interface SupplyChainSceneOptions {
  // true: tampilkan satu frame diam tanpa animasi (prefers-reduced-motion).
  reducedMotion: boolean;
  onReady?: () => void;
}

export interface SupplyChainSceneHandle {
  dispose: () => void;
}

// Rute melingkar: lajur depan (bermuatan) dari gudang ke dapur, lajur belakang (kosong) kembali.
const ROUTE_POINTS: [number, number][] = [
  [-4.8, 0.6],
  [-4.1, 2.0],
  [-1.5, 2.6],
  [1.5, 2.4],
  [4.1, 2.0],
  [4.8, 0.6],
  [4.0, -0.7],
  [1.5, -1.0],
  [-1.5, -0.8],
  [-4.0, -0.6],
];
const KITCHEN_STOP_INDEX = 5;
const TRUCK_SPEED = 2.1; // satuan per detik
const LOOK_AT = new THREE.Vector3(0, 0.4, 0.3);
const BASE_POLAR = 1.02; // sudut kamera dari sumbu vertikal
const SCENE_HALF_WIDTH = 10.4;
const FARM_POSITION = new THREE.Vector3(-7.4, 0, 0.3);
const KITCHEN_POSITION = new THREE.Vector3(7.6, 0, 0.2);

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

function circularDistance(a: number, b: number) {
  const d = Math.abs(a - b) % 1;
  return Math.min(d, 1 - d);
}

// Pita jalan datar mengikuti kurva, dengan marka putus-putus di tengah.
function createRoad(curve: THREE.CatmullRomCurve3) {
  const road = new THREE.Group();
  const samples = 220;
  const halfWidth = 0.55;
  const positions: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const point = curve.getPointAt(u % 1);
    const tangent = curve.getTangentAt(u % 1);
    const side = new THREE.Vector3().crossVectors(up, tangent).normalize().multiplyScalar(halfWidth);
    positions.push(point.x + side.x, 0.03, point.z + side.z, point.x - side.x, 0.03, point.z - side.z);
    if (i < samples) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: PALETTE.road, roughness: 1, side: THREE.DoubleSide }));
  surface.receiveShadow = true;
  road.add(surface);

  const dashGeometry = new THREE.BoxGeometry(0.06, 0.01, 0.28);
  const dashCount = 46;
  for (let i = 0; i < dashCount; i++) {
    const u = i / dashCount;
    const point = curve.getPointAt(u);
    const dash = new THREE.Mesh(dashGeometry, mat(PALETTE.roadLine));
    dash.position.set(point.x, 0.045, point.z);
    dash.lookAt(curve.getPointAt((u + 0.002) % 1).setY(0.045));
    road.add(dash);
  }
  return road;
}

function createIsland() {
  const island = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(10, 9.4, 0.6, 48), mat(PALETTE.islandSide));
  side.position.y = -0.3;
  const top = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshStandardMaterial({ color: PALETTE.islandTop, roughness: 1 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.005;
  top.receiveShadow = true;
  island.add(side, top);

  const treeSpots: [number, number, number, boolean][] = [
    [-6.2, -3.4, 1.1, false],
    [-8.0, 1.8, 0.9, true],
    [-3.2, -3.4, 1.0, false],
    [-1.0, -3.8, 0.8, true],
    [2.6, -3.6, 1.1, false],
    [7.8, -2.4, 0.9, true],
    [8.2, 2.2, 1.0, false],
    [-6.6, 4.2, 0.8, true],
    [6.4, 4.4, 0.85, false],
    [0.2, 4.6, 0.7, true],
    [-2.8, 4.4, 0.75, false],
    [3.4, 4.3, 0.7, true],
  ];
  for (const [x, z, scale, round] of treeSpots) {
    const tree = createTree(scale, round);
    tree.position.set(x, 0, z);
    tree.rotation.y = x * 1.7;
    island.add(tree);
  }
  return island;
}

interface Truck extends TruckModel {
  u: number;
  loaded: boolean;
  cargoScale: number;
}

interface Hop {
  mesh: THREE.Object3D;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
}

export function createSupplyChainScene(container: HTMLElement, options: SupplyChainSceneOptions): SupplyChainSceneHandle {
  // Melempar error kalau WebGL tidak tersedia; pemanggil menampilkan gambar statis sebagai gantinya.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xfff8e7, 0xb5c99a, 1.25));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.7);
  sun.position.set(6, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -11;
  sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 11;
  sun.shadow.camera.bottom = -11;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);
  world.add(createIsland());

  const curve = new THREE.CatmullRomCurve3(
    ROUTE_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    "catmullrom",
    0.5,
  );
  world.add(createRoad(curve));
  const routeLength = curve.getLength();

  // Posisi u (0..1) dapur di kurva, dicari dari titik rute terdekat.
  const kitchenStopPoint = new THREE.Vector3(ROUTE_POINTS[KITCHEN_STOP_INDEX][0], 0, ROUTE_POINTS[KITCHEN_STOP_INDEX][1]);
  let kitchenU = 0.5;
  let best = Infinity;
  for (let i = 0; i < 400; i++) {
    const d = curve.getPointAt(i / 400).distanceToSquared(kitchenStopPoint);
    if (d < best) {
      best = d;
      kitchenU = i / 400;
    }
  }

  const farm = createFarm();
  farm.position.copy(FARM_POSITION);
  farm.rotation.y = Math.PI / 4;
  world.add(farm);

  const kitchen = createKitchen();
  kitchen.group.position.copy(KITCHEN_POSITION);
  kitchen.group.rotation.y = -Math.PI / 4;
  world.add(kitchen.group);
  kitchen.group.updateMatrixWorld(true);
  const steamOrigin = kitchen.steamOrigin.clone().applyMatrix4(kitchen.group.matrixWorld);
  const dropTarget = kitchen.dropTarget.clone().applyMatrix4(kitchen.group.matrixWorld);

  const farmPin = createPin(PALETTE.green);
  farmPin.position.set(FARM_POSITION.x, 2.4, FARM_POSITION.z);
  const kitchenPin = createPin(PALETTE.orange);
  kitchenPin.position.set(KITCHEN_POSITION.x, 2.9, KITCHEN_POSITION.z);
  world.add(farmPin, kitchenPin);

  // Busur putus-putus di udara antara kedua pin, dengan titik "pesanan" yang bergerak.
  const arc = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(FARM_POSITION.x, 2.9, FARM_POSITION.z),
    new THREE.Vector3(0, 5.8, 0.6),
    new THREE.Vector3(KITCHEN_POSITION.x, 3.4, KITCHEN_POSITION.z),
  );
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arc.getPoints(60)),
    new THREE.LineDashedMaterial({ color: PALETTE.green, dashSize: 0.28, gapSize: 0.22, transparent: true, opacity: 0.7 }),
  );
  arcLine.computeLineDistances();
  const orderDot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(PALETTE.orange, { emissive: PALETTE.orange }));
  world.add(arcLine, orderDot);

  const trucks: Truck[] = [0, 0.5].map((u) => {
    const model = createTruck();
    world.add(model.group);
    const loaded = u < kitchenU;
    model.cargo.visible = loaded;
    return { ...model, u, loaded, cargoScale: loaded ? 1 : 0 };
  });

  const steam = Array.from({ length: 5 }, (_, i) => {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, flatShading: true, roughness: 1 }),
    );
    world.add(puff);
    return { puff, offset: i / 5 };
  });

  const leaves = Array.from({ length: 12 }, (_, i) => {
    const leaf = createLeaf();
    const seed = i * 12.9898;
    const state = {
      leaf,
      x: -9 + ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 * 18,
      y: 1 + (i % 4) * 0.9,
      z: -3 + (i % 5) * 1.6,
      speed: 0.35 + (i % 3) * 0.15,
      phase: i * 0.7,
    };
    world.add(leaf);
    return state;
  });

  const hops: Hop[] = [];
  const hopGeometry = new THREE.BoxGeometry(0.3, 0.18, 0.24);

  // Kamera: goyangan pelan + parallax mengikuti posisi mouse.
  const pointer = { x: 0, y: 0 };
  const view = { yaw: 0, polar: BASE_POLAR };
  let distance = 20;

  const resize = () => {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    const aspect = width / height;
    camera.aspect = aspect;
    // Jarak kamera disesuaikan supaya seluruh pulau muat di lebar panel.
    const halfV = THREE.MathUtils.degToRad(camera.fov / 2);
    distance = Math.max(17, SCENE_HALF_WIDTH / (Math.tan(halfV) * aspect) + 3);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const placeCamera = () => {
    const sinPolar = Math.sin(view.polar);
    camera.position.set(
      LOOK_AT.x + distance * sinPolar * Math.sin(view.yaw),
      LOOK_AT.y + distance * Math.cos(view.polar),
      LOOK_AT.z + distance * sinPolar * Math.cos(view.yaw),
    );
    camera.lookAt(LOOK_AT);
  };

  const placeTruck = (truck: Truck) => {
    const point = curve.getPointAt(truck.u);
    const ahead = curve.getPointAt((truck.u + 0.004) % 1);
    truck.group.position.copy(point);
    truck.group.lookAt(ahead);
  };

  const spawnDeliveryHops = (truck: Truck) => {
    for (let i = 0; i < 2; i++) {
      const crate = new THREE.Mesh(hopGeometry, mat(i === 0 ? PALETTE.wood : PALETTE.cabbage));
      crate.castShadow = true;
      const from = truck.group.position.clone().add(new THREE.Vector3(0, 0.7, 0));
      world.add(crate);
      hops.push({ mesh: crate, from, to: dropTarget.clone(), t: -i * 0.25 });
    }
  };

  const update = (dt: number, elapsed: number) => {
    for (const truck of trucks) {
      // Melambat saat mendekati gudang dan dapur, seperti sedang bongkar muat.
      const nearStop = Math.min(circularDistance(truck.u, 0), circularDistance(truck.u, kitchenU));
      const pace = 0.22 + 0.78 * smoothstep(0, 0.07, nearStop);
      const previous = truck.u;
      truck.u = (truck.u + (TRUCK_SPEED * pace * dt) / routeLength) % 1;

      if (truck.loaded && previous < kitchenU && truck.u >= kitchenU) {
        truck.loaded = false;
        spawnDeliveryHops(truck);
      }
      if (!truck.loaded && truck.u < previous) {
        truck.loaded = true; // lewat gudang: muat ulang
      }
      truck.cargoScale = THREE.MathUtils.damp(truck.cargoScale, truck.loaded ? 1 : 0, 6, dt);
      truck.cargo.visible = truck.cargoScale > 0.02;
      truck.cargo.scale.setScalar(Math.max(truck.cargoScale, 0.001));

      placeTruck(truck);
      const spin = (TRUCK_SPEED * pace * dt) / 0.16;
      truck.wheels.forEach((wheel) => (wheel.rotation.x += spin));
      truck.group.position.y = Math.sin(elapsed * 9 + truck.u * 40) * 0.012 * pace;
    }

    for (let i = hops.length - 1; i >= 0; i--) {
      const hop = hops[i];
      hop.t += dt / 0.9;
      const t = Math.min(Math.max(hop.t, 0), 1);
      hop.mesh.visible = hop.t >= 0;
      hop.mesh.position.lerpVectors(hop.from, hop.to, t);
      hop.mesh.position.y += Math.sin(t * Math.PI) * 1.2;
      hop.mesh.rotation.y = t * Math.PI;
      hop.mesh.scale.setScalar(t > 0.8 ? (1 - t) / 0.2 + 0.001 : 1);
      if (hop.t >= 1) {
        world.remove(hop.mesh);
        hops.splice(i, 1);
      }
    }

    farmPin.position.y = 2.4 + Math.sin(elapsed * 1.6) * 0.12;
    kitchenPin.position.y = 2.9 + Math.sin(elapsed * 1.6 + 1.4) * 0.12;
    farmPin.rotation.y = elapsed * 0.8;
    kitchenPin.rotation.y = -elapsed * 0.8;
    orderDot.position.copy(arc.getPoint((elapsed * 0.16) % 1));

    for (const { puff, offset } of steam) {
      const t = (elapsed * 0.35 + offset) % 1;
      puff.position.set(steamOrigin.x + Math.sin(t * 6 + offset * 10) * 0.12, steamOrigin.y + t * 1.3, steamOrigin.z);
      puff.scale.setScalar(0.6 + t * 1.6);
      (puff.material as THREE.MeshStandardMaterial).opacity = 0.65 * (1 - t);
    }

    for (const s of leaves) {
      s.x += s.speed * dt;
      if (s.x > 10) s.x = -10;
      s.leaf.position.set(s.x, s.y + Math.sin(elapsed * 1.3 + s.phase) * 0.35, s.z + Math.cos(elapsed * 0.9 + s.phase) * 0.3);
      s.leaf.rotation.set(elapsed * 1.1 + s.phase, elapsed * 0.7, s.phase);
    }

    const sway = Math.sin(elapsed * 0.12) * 0.09;
    view.yaw = THREE.MathUtils.damp(view.yaw, pointer.x * 0.24 + sway, 2.5, dt);
    view.polar = THREE.MathUtils.damp(view.polar, BASE_POLAR - pointer.y * 0.07, 2.5, dt);
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  };
  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
  };

  // Hanya menggambar saat panel terlihat dan tab aktif, supaya tidak membebani perangkat.
  let frame = 0;
  let visible = true;
  let running = false;
  let readyCalled = false;
  const clock = new THREE.Clock(false);
  let elapsed = 0;

  const render = () => {
    placeCamera();
    renderer.render(scene, camera);
    if (!readyCalled) {
      readyCalled = true;
      options.onReady?.();
    }
  };

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    update(dt, elapsed);
    render();
  };

  const start = () => {
    if (running || options.reducedMotion || !visible || document.hidden) return;
    running = true;
    clock.start();
    clock.getDelta();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
    clock.stop();
  };

  const observer = new ResizeObserver(() => {
    resize();
    if (!running) render();
  });
  observer.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  visibility.observe(container);
  const onVisibilityChange = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibilityChange);

  resize();
  trucks[0].u = options.reducedMotion ? 0.22 : trucks[0].u;
  trucks[1].u = options.reducedMotion ? 0.72 : trucks[1].u;
  trucks.forEach((truck) => {
    truck.loaded = truck.u < kitchenU;
    truck.cargo.visible = truck.loaded;
    truck.cargo.scale.setScalar(truck.loaded ? 1 : 0.001);
    placeTruck(truck);
  });
  update(0, 0);
  render();

  if (!options.reducedMotion) {
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    start();
  }

  return {
    dispose: () => {
      stop();
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse((object) => {
        const meshObject = object as THREE.Mesh;
        meshObject.geometry?.dispose();
        const material = meshObject.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        list.forEach((m) => {
          (m as THREE.MeshBasicMaterial).map?.dispose();
          m.dispose();
        });
      });
      hopGeometry.dispose();
      clearMaterialCache();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
