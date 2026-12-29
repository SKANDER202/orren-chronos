import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Snowflake } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FrostShader } from "./FrostShader";
import { useMusignScroll } from "./useMusignScroll";
import { WatchExplosion3D } from "./WatchExplosion3D";

const EASE = [0.16, 1, 0.3, 1] as const;

const CALIBER_LAYERS = [
  {
    code: "01",
    title: "Hand-Beveled Rhodium Bridges",
    spec: "Côtes de Genève · 45° Anglage",
    note: "Parallel Geneva striping catches cold directional studio light across beveled internal angles finished by hand with gentian wood.",
  },
  {
    code: "02",
    title: "Free-Sprung Gold Balance Wheel",
    spec: "28,800 A/h · 4.0 Hz Oscillation",
    note: "Variable-inertia balance wheel paired with a blued steel overcoil hairspring for chronometric stability in extreme temperatures.",
  },
  {
    code: "03",
    title: "Brass Escapement Train",
    spec: "32 Synthetic Ruby Bearings",
    note: "Circular-grained brass gears set inside polished gold chatons minimize friction across a 72-hour twin-barrel power reserve.",
  },
];

const EDITIONS = [
  {
    id: "glacial",
    code: "01",
    name: "Glacial Platinum",
    detail: "950 Brushed Platinum · Frost Basalt Tone",
    filter: "contrast(1.06) brightness(1) saturate(0.92)",
    frost: 0.85,
  },
  {
    id: "obsidian",
    code: "02",
    name: "Obsidian Stealth",
    detail: "Dark DLC Titanium · High-Contrast Chiaroscuro",
    filter: "contrast(1.22) brightness(0.84) saturate(0.75)",
    frost: 0.55,
  },
  {
    id: "champagne",
    code: "03",
    name: "Warm Rhodium",
    detail: "Subtle Gold Specular Grading · Atelier Light",
    filter: "sepia(0.18) contrast(1.08) brightness(0.98) saturate(1.1)",
    frost: 0.35,
  },
];

const SPECS = [
  ["Reference", "OC-01 Glacial Chronograph"],
  ["Case Material", "950 Brushed Platinum · 40.5 mm"],
  ["Crystal", "Domed Anti-Reflective Sapphire"],
  ["Movement", "In-House Cal. OC-28 · Manual Wind"],
  ["Frequency", "28,800 vph (4 Hz) · 72 h Reserve"],
  ["Water Rating", "5 ATM · Basalt Cryo-Tested"],
];

function formatClock(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    utc: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
    tenths: String(Math.floor(d.getUTCMilliseconds() / 100)),
  };
}

export default function App() {
  useMusignScroll();
  const { scrollYProgress: pageProgress } = useScroll();
  const progressScale = useSpring(pageProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const heroRef = useRef<HTMLElement>(null);
  const utcRef = useRef<HTMLSpanElement>(null);
  const tenthsRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.72], [0, -64]);

  const [editionId, setEditionId] = useState("glacial");
  const [layerIdx, setLayerIdx] = useState(0);
  const [frostBoost, setFrostBoost] = useState(true);

  const edition = EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[0];
  const layer = CALIBER_LAYERS[layerIdx];

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= 100) {
        last = now;
        const t = formatClock(new Date());
        if (utcRef.current) utcRef.current.textContent = t.utc;
        if (tenthsRef.current) tenthsRef.current.textContent = `.${t.tenths}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050506] text-[#F2F4F7]">
      {/* Musign-style top scroll progress hairline */}
      <motion.div
        style={{ scaleX: progressScale }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#9FC2E0]"
      />
      <div className="monograph-grain pointer-events-none fixed inset-0 z-50 opacity-[0.028] mix-blend-overlay" />

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-[#DCE6F2]/10 bg-[#050506]/72 px-6 backdrop-blur-md md:px-12">
        <a href="#top" className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9FC2E0]" />
          <span className="font-mono text-[11px] tracking-[0.26em] uppercase">
            Chronos · OC-01
          </span>
        </a>
        <nav className="hidden items-center gap-8 font-mono text-[11px] tracking-[0.18em] text-[#F2F4F7]/62 uppercase md:flex">
          <a href="#decompose" className="transition-colors hover:text-[#F2F4F7]">
            3D Explode
          </a>
          <a href="#caliber" className="transition-colors hover:text-[#F2F4F7]">
            Caliber
          </a>
          <a href="#editions" className="transition-colors hover:text-[#F2F4F7]">
            Editions
          </a>
          <a href="#dossier" className="transition-colors hover:text-[#F2F4F7]">
            Specs
          </a>
        </nav>
        <button
          type="button"
          onClick={() => setFrostBoost((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#DCE6F2]/22 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors hover:border-[#9FC2E0]"
        >
          <Snowflake size={12} className={frostBoost ? "text-[#9FC2E0]" : "text-[#F2F4F7]/40"} />
          {frostBoost ? "Frost On" : "Frost Clear"}
        </button>
      </header>

      {/* HERO — Platinum chronograph on wet volcanic basalt + interactive GLSL Frostfury mist shader */}
      <section
        id="top"
        ref={heroRef}
        className="relative flex h-screen min-h-[680px] flex-col justify-between overflow-hidden"
      >
        <motion.div
          style={{ scale: bgScale }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <img
            src="/images/hero-watch.jpg"
            alt="Brushed platinum mechanical chronograph resting on wet dark volcanic basalt stone"
            className="h-full w-full object-cover transition-[filter] duration-700"
            style={{ filter: edition.filter }}
          />
        </motion.div>

        {/* Cursor-clearing GLSL frost & crystalline spark overlay */}
        <div className="absolute inset-0 z-[2]">
          <FrostShader intensity={frostBoost ? edition.frost : 0.08} />
        </div>

        <div className="pointer-events-none absolute inset-0 z-[3] bg-[linear-gradient(90deg,rgba(5,5,6,0.88)_0%,rgba(5,5,6,0.38)_44%,rgba(5,5,6,0.18)_78%,rgba(5,5,6,0.68)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-40 bg-gradient-to-t from-[#050506] to-transparent" />

        <div className="relative z-10 h-20" />

        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-6 md:px-12"
        >
          <div className="max-w-lg">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="font-mono text-[11px] tracking-[0.26em] text-[#9FC2E0] uppercase"
            >
              Haute Horlogerie · Move cursor to thaw mist
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE }}
              className="mt-4 font-serif text-[clamp(3.6rem,8.4vw,7.4rem)] leading-[0.88] font-normal tracking-[-0.025em]"
            >
              Glacial
              <span className="block italic text-[#C4D8EC]">Chronos.</span>
            </motion.h1>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#F2F4F7]/72 md:text-base">
              Brushed 950 platinum forged against wet basalt, crowned with domed
              sapphire and regulated to four hertz inside an obsidian chamber.
            </p>

            {/* Live UTC Telemetry */}
            <div className="mt-8 inline-flex items-baseline gap-6 border-y border-[#DCE6F2]/16 py-3.5">
              <div>
                <span className="block font-mono text-[10px] tracking-[0.2em] text-[#9FC2E0]/80 uppercase">
                  Live UTC Reference
                </span>
                <span className="mt-1 block font-mono text-2xl tabular-nums">
                  <span ref={utcRef}>00:00:00</span>
                  <span ref={tenthsRef} className="text-[#9FC2E0]">
                    .0
                  </span>
                </span>
              </div>
              <div className="border-l border-[#DCE6F2]/14 pl-6">
                <span className="block font-mono text-[10px] tracking-[0.2em] text-[#F2F4F7]/50 uppercase">
                  Beat Rate
                </span>
                <span className="mt-1 block font-mono text-sm tabular-nums text-[#F2F4F7]/85">
                  28,800 A/h
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pb-8 font-mono text-[11px] tracking-[0.2em] text-[#F2F4F7]/68 uppercase md:px-12">
          <span>Basalt Study · 950 Pt</span>
          <a
            href="#caliber"
            className="inline-flex items-center gap-2 transition-colors hover:text-[#9FC2E0]"
          >
            Inspect Caliber <ArrowDown size={13} />
          </a>
        </div>
      </section>

      {/* CHAPTER 01B — Full 3D Scroll-Exploded Watch Caliber Decomposition */}
      <WatchExplosion3D />

      {/* CHAPTER 02 — Extreme Macro Mechanical Caliber Study */}
      <section
        id="caliber"
        className="border-t border-[#DCE6F2]/10 bg-[#08090C] px-6 py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-6 border-b border-[#DCE6F2]/12 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#9FC2E0] uppercase">
                02 — Cal. OC-28 Architecture
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-none md:text-6xl">
                Hand-finished <span className="italic">in steel &amp; brass.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#9BA3B0]">
              312 individual components beveled, circular-grained, and assembled
              under cold magnification.
            </p>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="overflow-hidden border border-[#DCE6F2]/12 bg-[#050506] lg:col-span-7">
              <img
                src="/images/caliber-macro.jpg"
                alt="Extreme macro view of Geneva-striped Swiss watch movement with ruby bearings and gold balance wheel"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-[#9FC2E0] uppercase">
                  Assembly {layer.code} / 03
                </p>
                <h3 className="mt-3 font-serif text-4xl leading-tight">
                  {layer.title}
                </h3>
                <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-[#9BA3B0] uppercase">
                  {layer.spec}
                </p>
                <p className="mt-5 text-base leading-relaxed text-[#F2F4F7]/74">
                  {layer.note}
                </p>
              </div>
              <div className="mt-8 divide-y divide-[#DCE6F2]/12 border-t border-[#DCE6F2]/12">
                {CALIBER_LAYERS.map((item, idx) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLayerIdx(idx)}
                    className={`flex w-full cursor-pointer items-center justify-between py-3.5 text-left transition-colors ${
                      idx === layerIdx
                        ? "text-[#F2F4F7]"
                        : "text-[#9BA3B0] hover:text-[#F2F4F7]"
                    }`}
                  >
                    <span className="font-mono text-[11px] tracking-[0.14em] uppercase">
                      {item.code} — {item.title}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        idx === layerIdx ? "bg-[#9FC2E0]" : "bg-transparent"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 03 — Metal & Light Editions */}
      <section
        id="editions"
        className="border-t border-[#DCE6F2]/10 bg-[#050506] px-6 py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#9FC2E0] uppercase">
              03 — Optical Grading
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">
              Case tone &amp; <span className="italic">atmosphere.</span>
            </h2>
            <div className="mt-8 divide-y divide-[#DCE6F2]/12 border-y border-[#DCE6F2]/12">
              {EDITIONS.map((item) => {
                const selected = item.id === editionId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEditionId(item.id)}
                    aria-pressed={selected}
                    className={`flex w-full cursor-pointer items-center justify-between py-4 text-left transition-colors ${
                      selected
                        ? "text-[#F2F4F7]"
                        : "text-[#9BA3B0] hover:text-[#F2F4F7]"
                    }`}
                  >
                    <div>
                      <span className="block font-mono text-[11px] tracking-[0.14em] uppercase">
                        {item.code} {item.name}
                      </span>
                      <span className="mt-1 block text-xs text-[#9BA3B0]">
                        {item.detail}
                      </span>
                    </div>
                    <span
                      className={`h-1.5 w-1.5 shrink-0 ${
                        selected ? "bg-[#9FC2E0]" : "bg-transparent"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden border border-[#DCE6F2]/12 lg:col-span-8">
            <img
              src="/images/hero-watch.jpg"
              alt={`Chronos OC-01 ${edition.name} edition`}
              className="aspect-[16/9] w-full object-cover transition-[filter] duration-700"
              style={{ filter: edition.filter }}
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 04 — Specifications */}
      <section
        id="dossier"
        className="border-t border-[#DCE6F2]/10 bg-[#08090C] px-6 py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#9FC2E0] uppercase">
              04 — Technical Specification
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-tight md:text-6xl">
              Precision measured in <span className="italic">frost &amp; gold.</span>
            </h2>
            <a
              href="https://github.com/SKANDER202/orren-chronos"
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-3 bg-[#F2F4F7] px-7 py-4 font-mono text-[11px] tracking-[0.18em] text-[#050506] uppercase transition-colors hover:bg-[#9FC2E0]"
            >
              Inspect Source <ArrowUpRight size={14} />
            </a>
          </div>
          <div className="lg:col-span-7">
            <dl className="divide-y divide-[#DCE6F2]/12 border-y border-[#DCE6F2]/12">
              {SPECS.map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-2">
                  <dt className="font-mono text-[11px] tracking-[0.18em] text-[#9BA3B0] uppercase">
                    {label}
                  </dt>
                  <dd className="text-base font-medium tabular-nums sm:text-right">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#DCE6F2]/10 bg-[#050506] px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 font-mono text-[11px] tracking-[0.16em] text-[#9BA3B0] uppercase sm:flex-row">
          <span>© 2026 Orren Studio · Chronos OC-01 Monograph</span>
          <a
            href="https://github.com/SKANDER202/orren-chronos"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#F2F4F7]"
          >
            Source · SKANDER202/orren-chronos
          </a>
        </div>
      </footer>
    </div>
  );
}
