"use client";

/**
 * AquariusHeroBackground.tsx
 * Fundo animado premium para o Hero da Aquarius Escola de Natação.
 *
 * Ambiente aquático de luxo: superfície d'água dinâmica, cáusticas de luz,
 * raios de sol, partículas flutuantes, profundidade e parallax sutil de mouse.
 * Foco: transmitir confiança, saúde, segurança e profissionalismo.
 *
 * Stack: React + TypeScript + three + @react-three/fiber + framer-motion + Tailwind.
 * Instale: npm i three @react-three/fiber framer-motion  (e -D @types/three)
 *
 * Uso (lazy / code-split recomendado):
 *   const AquariusHeroBackground = React.lazy(() => import("./AquariusHeroBackground"));
 *   // ou Next.js:
 *   const AquariusHeroBackground = dynamic(() => import("./AquariusHeroBackground"), { ssr: false });
 *
 *   <section className="relative isolate min-h-screen overflow-hidden">
 *     <Suspense fallback={null}><AquariusHeroBackground /></Suspense>
 *     <div className="relative z-10 ..."> ...headline, subheadline e botoes do Hero... </div>
 *   </section>
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion } from "framer-motion";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */

const WATER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2  uMouse;      // 0..1, y para cima
  uniform float uAspect;     // largura / altura
  uniform float uIntensity;  // 0..1 (mobile/reduced-motion reduz)

  // Paleta de fundo (profundidade) e destaques
  const vec3 DEEP   = vec3(0.000, 0.122, 0.247); // #001F3F
  const vec3 MID    = vec3(0.000, 0.357, 0.588); // #005B96
  const vec3 TOP    = vec3(0.000, 0.467, 0.800); // #0077CC
  const vec3 ACCENT = vec3(0.490, 0.827, 0.988); // #7DD3FC
  const vec3 SECON  = vec3(0.000, 0.651, 1.000); // #00A6FF
  const vec3 VIOLET = vec3(0.545, 0.451, 0.851); // violeta da logo Aquarius

  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }

  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++){ v += a * noise(p); p = m * p; a *= 0.5; }
    return v;
  }

  // Cáustica clássica (3 iterações) — luz refratada na água
  float caustic(vec2 uv, float t){
    vec2 p = mod(uv * 6.2831, 6.2831) - 250.0;
    vec2 i = p;
    float c = 1.0;
    float inten = 0.005;
    for (int n = 0; n < 3; n++){
      float tt = t * 0.5 * (1.0 - (3.5 / float(n + 1)));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 3.0;
    c = 1.17 - pow(c, 1.4);
    return clamp(pow(abs(c), 8.0), 0.0, 1.0);
  }

  // rastro de nadador — glint de luz cruzando uma raia (eco do nadador da logo)
  float swimmerTrail(vec2 uv, float t){
    float PERIOD = 11.0;
    float lap = floor(t / PERIOD);
    float ph = fract(t / PERIOD);
    float vis = smoothstep(0.0, 0.04, ph) * smoothstep(0.80, 0.66, ph);
    float dir = mod(lap, 2.0) < 1.0 ? 1.0 : -1.0;
    float prog = clamp(ph / 0.7, 0.0, 1.0);
    float hx = (dir > 0.0) ? mix(-0.14, 1.14, prog) : mix(1.14, -0.14, prog);
    float hy = 0.80 + 0.012 * sin(t * 6.0);
    vec2 d = (uv - vec2(hx, hy)) * vec2(uAspect, 1.0);
    float head = exp(-dot(d, d) / (2.0 * 0.0016));
    float along = -dir * d.x;
    float trail = exp(-(d.y * d.y) / (2.0 * 0.0011)) * exp(-max(along, 0.0) * 4.5) * step(0.0, along);
    return (head * 1.3 + trail * 0.8) * vis;
  }

  void main(){
    vec2 uv = vUv;
    vec2 auv = vec2((uv.x - 0.5) * uAspect, uv.y - 0.5); // centrado, corrigido por aspecto

    // parallax muito sutil
    vec2 m = (uMouse - 0.5);
    vec2 puv = uv + m * 0.012 * uIntensity;

    // ---- gradiente de profundidade ----
    vec3 col = mix(DEEP, MID, smoothstep(0.0, 0.55, uv.y));
    col = mix(col, TOP, smoothstep(0.5, 1.0, uv.y));
    col += SECON * 0.03 * fbm(vec2(uv.x * 3.0, uv.y * 2.0 - uTime * 0.05));

    // ---- máscara central (protege o texto do Hero) ----
    float dCenter = length(auv / vec2(0.62, 0.46));   // elipse central
    float safe = smoothstep(0.55, 1.05, dCenter);     // 0 no centro -> 1 nas bordas

    // ---- cáusticas (mais fortes perto da superfície, suaves no centro) ----
    float depthFade = smoothstep(0.05, 0.95, uv.y);
    vec2 cuv = puv * vec2(uAspect, 1.0) * 1.4;

    // distorção sutil pelo mouse
    float md = length((uv - uMouse) * vec2(uAspect, 1.0));
    float ripple = sin(md * 22.0 - uTime * 1.6) * exp(-md * 7.0);
    cuv += ripple * 0.01 * uIntensity;

    float ca = caustic(cuv * 0.5, uTime);
    ca += caustic(cuv * 0.85 + 5.0, uTime * 1.15) * 0.6;
    ca *= depthFade * safe * 0.9;
    col += mix(ACCENT, vec3(1.0), 0.4) * ca * (0.55 * uIntensity + 0.25);

    // ---- raios de sol vindos de cima ----
    float band = fbm(vec2((uv.x * uAspect) * 2.2 - uTime * 0.04, uv.y * 0.6));
    float rays = smoothstep(0.2, 1.0, uv.y) * pow(band, 2.0);
    rays *= safe * 0.5 * uIntensity;
    col += SECON * rays * 0.35 + vec3(1.0) * rays * 0.12;

    // ---- onda-assinatura da marca (eco da logo Aquarius) ----
    float wx = uv.x + m.x * 0.01 * uIntensity;
    float baseY = 0.155 + m.y * 0.012 * uIntensity;
    float amp = 0.022 + 0.006 * sin(uTime * 0.2);
    float yC = baseY + amp * sin(wx * 6.0 + uTime * 0.6) + amp * 0.5 * sin(wx * 11.0 - uTime * 0.9 + 1.7);
    float wd = uv.y - yC;
    float ribbon = exp(-(wd * wd) / (2.0 * 0.017 * 0.017));
    ribbon *= 0.7 + 0.5 * fbm(vec2(wx * 5.0 - uTime * 0.3, uv.y * 4.0)); // shimmer de água
    float core = exp(-(wd * wd) / (2.0 * 0.0045 * 0.0045));              // núcleo luminoso
    float sideFade = smoothstep(0.0, 0.12, wx) * smoothstep(1.0, 0.88, wx);
    vec3 waveCol = mix(SECON, VIOLET, smoothstep(0.12, 0.9, wx));
    waveCol = mix(waveCol, vec3(1.0), 0.22);
    col += waveCol * ribbon * sideFade * (0.55 * uIntensity);
    col += vec3(1.0) * core * sideFade * (0.28 * uIntensity);

    // ---- vinheta de profundidade ----
    float vig = smoothstep(1.25, 0.2, length(auv));
    col *= 0.82 + 0.18 * vig;
    col *= 0.9 + 0.1 * smoothstep(0.0, 0.4, uv.y); // fundo mais profundo

    col = clamp(col, 0.0, 1.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  precision highp float;

  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSize;

  uniform float uTime;
  uniform vec2  uMouse;
  uniform vec2  uExtent;     // meia-largura/meia-altura do viewport (world units)
  uniform float uPixelRatio;
  uniform float uMotion;     // 0 = parado (reduced motion)

  varying float vAlpha;

  void main(){
    vec2 n = position.xy; // -1..1 normalizado
    float y = mod(n.y + uTime * aSpeed * 0.03 * uMotion + 1.0, 2.0) - 1.0;
    float x = n.x + sin(uTime * 0.15 * uMotion + aPhase) * 0.03;

    vec2 world = vec2(x, y) * uExtent;
    world += (uMouse - 0.5) * uExtent * 0.04 * aSpeed; // parallax sutil

    // some nas bordas (topo/fundo) e enfraquece no centro (proteção do texto)
    float edge = smoothstep(1.0, 0.7, abs(y));
    float center = mix(0.35, 1.0, smoothstep(0.2, 0.6, length(vec2(x, y))));
    vAlpha = edge * center;

    vec4 mv = modelViewMatrix * vec4(world, 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * 3.0 * uPixelRatio;
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  varying float vAlpha;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.0, length(c)); // círculo suave
    gl_FragColor = vec4(uColor, a * vAlpha * 0.5);
  }
`;

/* ------------------------------------------------------------------ */
/* Plano de água (fundo)                                              */
/* ------------------------------------------------------------------ */

function WaterPlane({ intensity }: { intensity: number }) {
  const { viewport } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAspect: { value: 1 },
      uIntensity: { value: intensity },
    }),
    [] // criado uma única vez
  );

  return (
    <mesh scale={[viewport.width, viewport.height, 1]} renderOrder={0} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={WATER_VERTEX}
        fragmentShader={WATER_FRAGMENT}
        depthTest={false}
        depthWrite={false}
      />
      <UniformDriver matRef={matRef} kind="water" intensity={intensity} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Partículas flutuantes                                              */
/* ------------------------------------------------------------------ */

function Particles({ count, motion: motionOn }: { count: number; motion: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const phase = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = Math.random() * 2 - 1;
      pos[i * 3 + 1] = Math.random() * 2 - 1;
      pos[i * 3 + 2] = 0;
      speed[i] = 0.3 + Math.random() * 0.9;
      phase[i] = Math.random() * Math.PI * 2;
      size[i] = 0.6 + Math.random() * 1.1;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    return geo;
  }, [count]);

  // dispose explícito do geometry no unmount
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uExtent: { value: new THREE.Vector2(1, 1) },
      uPixelRatio: { value: 1 },
      uMotion: { value: motionOn },
      uColor: { value: new THREE.Color(0.62, 0.88, 1.0) },
    }),
    []
  );

  return (
    <points geometry={geometry} renderOrder={1} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={PARTICLE_VERTEX}
        fragmentShader={PARTICLE_FRAGMENT}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
      <UniformDriver matRef={matRef} kind="particles" motion={motionOn} />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Driver de uniforms (anima tempo, mouse, aspecto) por frame          */
/* ------------------------------------------------------------------ */

type DriverProps = {
  matRef: React.MutableRefObject<THREE.ShaderMaterial>;
  kind: "water" | "particles";
  intensity?: number;
  motion?: number;
};

// Estado de mouse e visibilidade compartilhado em escopo de módulo (leve)
const sharedPointer = new THREE.Vector2(0.5, 0.5);
const smoothedPointer = new THREE.Vector2(0.5, 0.5);
let pageHidden = false;

function UniformDriver({ matRef, kind, intensity = 1, motion: motionOn = 1 }: DriverProps) {
  const { viewport, gl, clock } = useThree();
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = () => (reducedRef.current = mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useFrame(() => {
    if (pageHidden) return;
    const mat = matRef.current;
    if (!mat) return;

    // suavização do mouse (lerp lento => movimento elegante e calmo)
    smoothedPointer.lerp(sharedPointer, 0.045);

    const t = reducedRef.current ? 0 : clock.elapsedTime;
    const u = mat.uniforms;
    u.uTime.value = t;
    (u.uMouse.value as THREE.Vector2).copy(smoothedPointer);

    if (kind === "water") {
      u.uAspect.value = viewport.width / viewport.height;
      u.uIntensity.value = intensity;
    } else {
      (u.uExtent.value as THREE.Vector2).set(viewport.width / 2, viewport.height / 2);
      u.uPixelRatio.value = gl.getPixelRatio();
      u.uMotion.value = reducedRef.current ? 0 : motionOn;
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Cena                                                               */
/* ------------------------------------------------------------------ */

function Scene({ intensity, particleCount, motion: motionOn }: { intensity: number; particleCount: number; motion: number }) {
  return (
    <>
      <WaterPlane intensity={intensity} />
      <Particles count={particleCount} motion={motionOn} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Componente exportado                                               */
/* ------------------------------------------------------------------ */

export interface AquariusHeroBackgroundProps {
  className?: string;
}

export default function AquariusHeroBackground({ className = "" }: AquariusHeroBackgroundProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 768px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsMobile(mqMobile.matches);
      setReduced(mqReduced.matches);
    };
    sync();
    mqMobile.addEventListener?.("change", sync);
    mqReduced.addEventListener?.("change", sync);

    const onMove = (e: PointerEvent) => {
      sharedPointer.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    };
    const onLeave = () => sharedPointer.set(0.5, 0.5);
    const onVisibility = () => (pageHidden = document.hidden);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mqMobile.removeEventListener?.("change", sync);
      mqReduced.removeEventListener?.("change", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const intensity = reduced ? 0.55 : isMobile ? 0.75 : 1;
  const particleCount = reduced ? 40 : isMobile ? 60 : 130;
  const motionOn = reduced ? 0 : 1;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, ease: "easeOut" }}
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={{ background: "linear-gradient(180deg, #0077CC 0%, #005B96 55%, #001F3F 100%)" }}
    >
      <Canvas
        className="h-full w-full"
        dpr={[1, isMobile ? 1.5 : 2]}
        frameloop="always"
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor("#001F3F", 1)}
      >
        <Scene intensity={intensity} particleCount={particleCount} motion={motionOn} />
      </Canvas>

      {/* reforço de legibilidade no centro (sob o texto do Hero) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,31,63,0.35) 0%, rgba(0,31,63,0.12) 45%, rgba(0,31,63,0) 75%)",
        }}
      />
    </motion.div>
  );
}
