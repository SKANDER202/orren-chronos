import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const WATCH_LAYERS = [
  { id: "01", name: "Sapphire Dome", spec: "AR coated · IOR 1.77" },
  { id: "02", name: "Platinum Bezel", spec: "Brushed 950 Pt flange" },
  { id: "03", name: "Skeleton Hands", spec: "Live UTC driven" },
  { id: "04", name: "Chapter & Batons", spec: "60 instanced markers" },
  { id: "05", name: "4 Hz Gear Train", spec: "Free-sprung balance" },
  { id: "06", name: "Rhodium Mainplate", spec: "Geneva-striped · rubies" },
  { id: "07", name: "Caseback & Crown", spec: "Exhibition ring · radial" },
];

function createGear(radius: number, teeth: number, thickness: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  const inner = radius * 0.85;
  const outer = radius;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.25) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.75) / teeth) * Math.PI * 2;
    const x0 = Math.cos(a0) * inner;
    const y0 = Math.sin(a0) * inner;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    shape.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    shape.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.28, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  geo.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(geo, mat);
}

export function WatchExplosion3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = canvasWrapRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.05;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 7.6);

    const iceKey = new THREE.DirectionalLight("#DCEBFF", 2.8);
    iceKey.position.set(5, 6, 7);
    scene.add(iceKey);

    const warmFill = new THREE.DirectionalLight("#FFD29B", 1.8);
    warmFill.position.set(-5, -3, 4);
    scene.add(warmFill);

    const rim = new THREE.DirectionalLight("#9FC2E0", 2.2);
    rim.position.set(-4, 5, -6);
    scene.add(rim);

    // Haute Horlogerie PBR Materials
    const matPt = new THREE.MeshStandardMaterial({ color: "#CFD4DC", metalness: 0.96, roughness: 0.16 });
    const matDarkSteel = new THREE.MeshStandardMaterial({ color: "#282D36", metalness: 0.9, roughness: 0.28 });
    const matBrass = new THREE.MeshStandardMaterial({ color: "#C9A155", metalness: 0.95, roughness: 0.2 });
    const matBlued = new THREE.MeshStandardMaterial({ color: "#2B5B9A", metalness: 0.92, roughness: 0.18 });
    const matRuby = new THREE.MeshPhysicalMaterial({ color: "#B81242", metalness: 0.1, roughness: 0.08, clearcoat: 1.0 });
    const matSapphire = new THREE.MeshPhysicalMaterial({
      color: "#E8F2FF",
      metalness: 0.0,
      roughness: 0.04,
      transmission: 0.9,
      transparent: true,
      opacity: 0.78,
      ior: 1.77,
      thickness: 0.18,
    });

    const root = new THREE.Group();
    scene.add(root);

    // 07 — Exhibition Caseback & Fluted Crown
    const lCaseback = new THREE.Group();
    lCaseback.add(new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.18, 24, 96), matPt));
    const backRing = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.08, 72), matDarkSteel);
    backRing.rotation.x = Math.PI / 2;
    backRing.position.z = -0.14;
    lCaseback.add(backRing);
    root.add(lCaseback);

    const crownGroup = new THREE.Group();
    const crownCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24), matPt);
    crownCyl.rotation.z = Math.PI / 2;
    crownCyl.position.x = 2.08;
    crownGroup.add(crownCyl);
    root.add(crownGroup);

    // 06 — Geneva-Striped Rhodium Mainplate & Rubies
    const lPlate = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.12, 72), matDarkSteel);
    plate.rotation.x = Math.PI / 2;
    lPlate.add(plate);
    const jewelPositions: [number, number][] = [[0, 0], [0.58, 0.5], [-0.62, 0.44], [0, -0.78], [0.56, -0.45], [-0.55, -0.45]];
    jewelPositions.forEach(([x, y]) => {
      const jewel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.15, 20), matRuby);
      jewel.rotation.x = Math.PI / 2;
      jewel.position.set(x, y, 0.02);
      lPlate.add(jewel);
      const chaton = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 10, 24), matBrass);
      chaton.position.set(x, y, 0.08);
      lPlate.add(chaton);
    });
    root.add(lPlate);

    // 05 — Meshed Brass Gear Train & Free-Sprung Balance Wheel
    const lGears = new THREE.Group();
    const gCenter = createGear(0.48, 28, 0.06, matBrass);
    const gBarrel = createGear(0.62, 36, 0.08, matPt);
    gBarrel.position.set(-0.62, 0.44, 0.02);
    const gThird = createGear(0.44, 24, 0.055, matBrass);
    gThird.position.set(0.58, 0.5, 0.01);
    const gEscape = createGear(0.32, 20, 0.05, matBlued);
    gEscape.position.set(0.56, -0.45, 0.03);
    const balanceWheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 16, 48), matBrass);
    balanceWheel.position.set(0, -0.78, 0.04);
    const balanceCross = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.03), matBrass);
    balanceWheel.add(balanceCross);
    lGears.add(gCenter, gBarrel, gThird, gEscape, balanceWheel);
    root.add(lGears);

    // 04 — Chapter Ring & 60 Precision Instanced Batons
    const lDial = new THREE.Group();
    lDial.add(new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.11, 20, 96), matDarkSteel));
    const batonGeo = new THREE.BoxGeometry(0.035, 0.16, 0.04);
    const batons = new THREE.InstancedMesh(batonGeo, matPt, 60);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      dummy.position.set(Math.sin(a) * 1.4, Math.cos(a) * 1.4, 0.05);
      dummy.rotation.set(0, 0, -a);
      dummy.scale.set(major ? 1.8 : 0.7, major ? 1.6 : 0.75, 1);
      dummy.updateMatrix();
      batons.setMatrixAt(i, dummy.matrix);
    }
    lDial.add(batons);
    root.add(lDial);

    // 03 — Live UTC Skeleton Hands
    const lHands = new THREE.Group();
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.03), matPt);
    hourHand.position.y = 0.36;
    const hourPivot = new THREE.Group();
    hourPivot.add(hourHand);

    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.025), matPt);
    minHand.position.y = 0.56;
    const minPivot = new THREE.Group();
    minPivot.position.z = 0.06;
    minPivot.add(minHand);

    const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.56, 0.02), matBlued);
    secHand.position.y = 0.54;
    const secPivot = new THREE.Group();
    secPivot.position.z = 0.11;
    secPivot.add(secHand);
    const pinion = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 24), matBrass);
    pinion.rotation.x = Math.PI / 2;
    pinion.position.z = 0.05;
    lHands.add(hourPivot, minPivot, secPivot, pinion);
    root.add(lHands);

    // 02 — Fluted Platinum Bezel
    const lBezel = new THREE.Group();
    lBezel.add(new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.14, 24, 96), matPt));
    root.add(lBezel);

    // 01 — Domed Sapphire Crystal
    const lSapphire = new THREE.Group();
    const domeGeo = new THREE.SphereGeometry(1.66, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.22);
    domeGeo.rotateX(Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, matSapphire);
    dome.position.z = -1.16;
    lSapphire.add(dome);
    root.add(lSapphire);

    // Optical center axis leader hairline
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -2.5),
      new THREE.Vector3(0, 0, 2.5),
    ]);
    const axisMat = new THREE.LineBasicMaterial({ color: "#9FC2E0", transparent: true, opacity: 0 });
    const axisLine = new THREE.Line(axisGeo, axisMat);
    root.add(axisLine);

    // Cold micro-frost dust
    const pCount = 180;
    const posArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      posArr[i * 3] = (Math.random() - 0.5) * 9;
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: "#CBE0F5", size: 0.032, transparent: true, opacity: 0.45 })
    );
    scene.add(dust);

    const resize = () => {
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let smoothP = 0;
    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;
      elapsed += dt;

      const rect = section.getBoundingClientRect();
      const maxDist = Math.max(section.offsetHeight - window.innerHeight, 1);
      const rawP = Math.max(0, Math.min(1, -rect.top / maxDist));
      smoothP += (rawP - smoothP) * (1 - Math.exp(-5.8 * dt));

      const e = Math.sin(Math.min(Math.max((smoothP - 0.04) / 0.88, 0), 1) * Math.PI * 0.5);
      const exp = Math.pow(e, 1.1);

      // Coaxial full watch decomposition along optical Z axis
      lCaseback.position.z = -exp * 2.35;
      crownGroup.position.x = exp * 0.95;
      crownGroup.position.z = -exp * 1.15;
      lPlate.position.z = -exp * 1.45;
      lGears.position.z = -exp * 0.62;
      lDial.position.z = exp * 0.25;
      lHands.position.z = exp * 0.95;
      lBezel.position.z = exp * 1.68;
      lSapphire.position.z = exp * 2.48;
      axisMat.opacity = Math.max(0, Math.min(0.42, (exp - 0.1) * 0.6));

      // Rotate rig from crisp frontal dial -> museum isometric profile showcasing all 7 separated planes!
      root.rotation.y = -0.25 - exp * 0.88 + pointerX * 0.16;
      root.rotation.x = 0.1 + exp * 0.18 + pointerY * 0.1;
      camera.position.z = 7.4 + exp * 2.5;

      // Live mechanical kinematics
      const d = new Date();
      const s = d.getSeconds() + d.getMilliseconds() / 1000;
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      secPivot.rotation.z = -(s / 60) * Math.PI * 2;
      minPivot.rotation.z = -(m / 60) * Math.PI * 2;
      hourPivot.rotation.z = -(h / 12) * Math.PI * 2;

      gCenter.rotation.z = -elapsed * 0.35;
      gBarrel.rotation.z = elapsed * 0.28;
      gThird.rotation.z = elapsed * 0.42;
      gEscape.rotation.z = -elapsed * 0.65;
      balanceWheel.rotation.z = Math.sin(elapsed * Math.PI * 2 * 4) * 1.05;
      dust.rotation.y = elapsed * 0.025;

      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(exp * 100)}%`;
      }
      const activeIdx = Math.min(WATCH_LAYERS.length - 1, Math.floor(exp * WATCH_LAYERS.length));
      layerRefs.current.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = i === activeIdx ? "1" : "0.4";
        el.style.borderColor = i === activeIdx ? "#9FC2E0" : "rgba(220,230,242,0.12)";
      });

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="decompose"
      ref={sectionRef}
      className="relative h-[260vh] border-t border-[#DCE6F2]/10 bg-[#050506]"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pt-24 pb-10 md:px-12">
        <div ref={canvasWrapRef} className="absolute inset-0 z-0" />

        <div className="pointer-events-none relative z-10 flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#9FC2E0] uppercase">
              3D Caliber Decomposition
            </p>
            <h2 className="mt-2 font-serif text-4xl leading-none md:text-6xl">
              Scroll to <span className="italic">explode timepiece.</span>
            </h2>
          </div>
          <div className="text-right font-mono">
            <span className="block text-[10px] tracking-[0.2em] text-[#9BA3B0] uppercase">
              Separation
            </span>
            <span ref={pctRef} className="mt-1 block text-2xl tabular-nums text-[#F2F4F7]">
              0%
            </span>
          </div>
        </div>

        <div className="pointer-events-none relative z-10 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-[#DCE6F2]/12 bg-[#050506]/72 pt-4 backdrop-blur-xs sm:grid-cols-4 lg:grid-cols-7">
          {WATCH_LAYERS.map((layer, i) => (
            <div
              key={layer.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className="border-t border-[#DCE6F2]/12 pt-2 transition-opacity duration-300"
            >
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#9FC2E0]">
                {layer.id}
              </span>
              <p className="mt-0.5 text-xs font-medium text-[#F2F4F7]">{layer.name}</p>
              <p className="text-[10px] text-[#9BA3B0]">{layer.spec}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
