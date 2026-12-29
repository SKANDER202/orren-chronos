import { useEffect, useRef } from "react";

// Frostfury-inspired interactive GLSL crystalline frost-vapor & cold sapphire specular shader.
// Moving the pointer warms and clears a crisp lens directly through the mist over the watch.
const VERT = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uFrost;

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.06 + vec2(4.2, 9.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

    // Cold vapor drifting across wet basalt frame edges
    float edge = smoothstep(0.18, 0.85, length(p * vec2(0.88, 1.05)));
    float n1 = fbm(p * 2.4 + vec2(uTime * 0.03, -uTime * 0.02));
    float n2 = fbm(p * 5.2 - vec2(uTime * 0.045, uTime * 0.015));

    // Pointer clears mist right over the sapphire crystal while casting an icy edge glint
    float dMouse = length(p - m);
    float clearLens = smoothstep(0.11, 0.36, dMouse);
    float mist = (n1 * 0.65 + n2 * 0.35) * (0.28 + 0.72 * edge) * clearLens * uFrost;

    // Sparse razor-sharp crystalline frost micro-sparks
    vec2 cell = floor(p * 28.0);
    vec2 frac = fract(p * 28.0) - 0.5;
    float r = hash(cell);
    float spark = 0.0;
    if (r > 0.965) {
      float twinkle = pow(0.5 + 0.5 * sin(uTime * 2.1 + r * 80.0), 6.0);
      spark = smoothstep(0.08, 0.0, length(frac)) * twinkle * 0.65 * (0.4 + 0.6 * uFrost);
    }

    // Subtle cold ice-blue rim halo around cursor
    float rim = exp(-abs(dMouse - 0.21) * 18.0) * 0.14;

    vec3 ice = vec3(0.76, 0.86, 0.96);
    vec3 col = ice * (mist * 0.42 + spark + rim);
    float alpha = clamp(mist * 0.36 + spark + rim, 0.0, 0.52);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function FrostShader({ intensity = 0.8 }: { intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const frostRef = useRef(intensity);
  frostRef.current = intensity;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uFrost = gl.getUniformLocation(prog, "uFrost");

    const mouse = { tx: 0.52, ty: 0.5, x: 0.52, y: 0.5 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const t0 = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 0 : (now - t0) * 0.001);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uFrost, frostRef.current);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
