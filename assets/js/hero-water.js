/* ============================================================
   AQUARIUS — Hero water background (vanilla three.js)
   Ambiente aquático premium: superfície d'água, cáusticas,
   raios de sol, partículas (motes procedurais), parallax sutil.

   Script CLÁSSICO (não-módulo) usando o global `THREE`, carregado
   localmente em assets/vendor/three.min.js. Assim funciona tanto
   abrindo via http(s) quanto por duplo-clique (file://), sem CORS.

   Fallback: se três/WebGL falhar, o .hero-water mantém o gradiente
   CSS (styles.css) e registra no console.
   ============================================================ */
(function () {
  "use strict";

  var VERTEX = [
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = uv;",
    "  gl_Position = vec4(position.xy, 0.0, 1.0);", // quad full-screen em clip-space
    "}",
  ].join("\n");

  var FRAGMENT = [
    "precision highp float;",
    "varying vec2 vUv;",
    "uniform float uTime;",
    "uniform vec2  uMouse;",
    "uniform float uAspect;",
    "uniform float uIntensity;",
    "",
    "const vec3 DEEP   = vec3(0.000, 0.122, 0.247);",
    "const vec3 MID    = vec3(0.000, 0.357, 0.588);",
    "const vec3 TOP    = vec3(0.000, 0.467, 0.800);",
    "const vec3 ACCENT = vec3(0.490, 0.827, 0.988);",
    "const vec3 SECON  = vec3(0.000, 0.651, 1.000);",
    "const vec3 TILE_A = vec3(0.090, 0.380, 0.610);",
    "const vec3 TILE_B = vec3(0.020, 0.160, 0.320);",
    "const vec3 LANE   = vec3(0.010, 0.090, 0.200);",
    "",
    "float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }",
    "",
    "float noise(vec2 p){",
    "  vec2 i = floor(p), f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), u.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);",
    "}",
    "",
    "float fbm(vec2 p){",
    "  float v = 0.0, a = 0.5;",
    "  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);",
    "  for (int i = 0; i < 4; i++){ v += a * noise(p); p = m * p; a *= 0.5; }",
    "  return v;",
    "}",
    "",
    "float caustic(vec2 uv, float t){",
    "  vec2 p = mod(uv * 6.2831, 6.2831) - 250.0;",
    "  vec2 i = p;",
    "  float c = 1.0;",
    "  float inten = 0.005;",
    "  for (int n = 0; n < 3; n++){",
    "    float tt = t * 0.5 * (1.0 - (3.5 / float(n + 1)));",
    "    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));",
    "    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));",
    "  }",
    "  c /= 3.0;",
    "  c = 1.17 - pow(c, 1.4);",
    "  return clamp(pow(abs(c), 8.0), 0.0, 1.0);",
    "}",
    "",
    "void main(){",
    "  vec2 uv = vUv;",
    "  vec2 auv = vec2((uv.x - 0.5) * uAspect, uv.y - 0.5);",
    "  vec2 mo = (uMouse - 0.5);",
    "  vec2 puv = uv + mo * 0.014 * uIntensity;",
    "",
    "  // gradiente de profundidade (parede / agua ao fundo)",
    "  vec3 col = mix(DEEP, MID, smoothstep(0.0, 0.55, uv.y));",
    "  col = mix(col, TOP, smoothstep(0.5, 1.0, uv.y));",
    "  col += SECON * 0.035 * fbm(vec2(uv.x * 3.0, uv.y * 2.0 - uTime * 0.05));",
    "",
    "  // mascara central (protege o texto)",
    "  float dCenter = length(auv / vec2(0.60, 0.44));",
    "  float safe = mix(0.20, 1.0, smoothstep(0.22, 0.98, dCenter));",
    "",
    "  // causticas da agua (acima da linha d'agua)",
    "  float depthFade = 0.5 + 0.5 * smoothstep(0.0, 0.9, uv.y);",
    "  vec2 cuv = puv * vec2(uAspect, 1.0) * 1.3;",
    "  float ca = caustic(cuv * 0.34, uTime * 0.6);",
    "  ca += caustic(cuv * 0.6 + 5.0, uTime * 0.72) * 0.6;",
    "  ca *= depthFade * safe;",
    "  col += mix(vec3(0.30, 0.66, 1.0), vec3(0.78, 0.90, 1.0), 0.35) * ca * (0.7 * uIntensity + 0.22);",
    "",
    "  // ---- FUNDO DE PISCINA: azulejos + raias + causticas no chao (parte inferior) ----",
    "  float horizon = 0.46;",
    "  float fmask = smoothstep(0.0, 0.10, horizon - uv.y);     // 1 abaixo da linha d'agua",
    "  float z = 0.20 / max(horizon - uv.y, 0.001);             // profundidade (perspectiva)",
    "  float wx = (uv.x - 0.5) * z * 2.6 + mo.x * 0.12;         // posicao transversal (raias)",
    "  float wy = z * 1.5 - uTime * 0.22;                       // profundidade que flui ate o nadador",
    "  vec2 tf = abs(fract(vec2(wx, wy) * 3.0) - 0.5);          // azulejos (3 por unidade)",
    "  float grout = smoothstep(0.40, 0.48, max(tf.x, tf.y));   // rejunte",
    "  vec3 floorCol = mix(TILE_A, TILE_B, grout);",
    "  float fca = caustic(vec2(wx, wy) * 1.1, uTime * 0.8);    // causticas dancando no fundo",
    "  floorCol += mix(vec3(0.5, 0.8, 1.0), vec3(1.0), 0.4) * fca * 0.45;",
    "  float laneLine = smoothstep(0.07, 0.0, abs(fract(wx + 0.5) - 0.5)); // linhas de raia",
    "  floorCol = mix(floorCol, LANE, laneLine * 0.85);",
    "  float fog = smoothstep(0.0, 0.30, horizon - uv.y);       // nevoa: longe funde na agua",
    "  floorCol = mix(col, floorCol, fog);",
    "  col = mix(col, floorCol, fmask * 0.92);",
    "",
    "  // raios de sol (acima do horizonte)",
    "  float band = fbm(vec2((uv.x * uAspect) * 2.2 - uTime * 0.04, uv.y * 0.6));",
    "  float rays = smoothstep(0.45, 1.0, uv.y) * pow(band, 2.0);",
    "  rays *= safe * uIntensity;",
    "  col += SECON * rays * 0.45 + vec3(1.0) * rays * 0.15;",
    "",
    "  // brilho de superficie no topo",
    "  float surf = smoothstep(0.82, 1.0, uv.y);",
    "  col += mix(SECON, vec3(1.0), 0.5) * surf * 0.12 * safe;",
    "",
    "  // foco no texto + vinheta + profundidade",
    "  col *= mix(0.80, 1.0, smoothstep(0.0, 0.6, dCenter));",
    "  float vig = smoothstep(1.35, 0.15, length(auv));",
    "  col *= 0.82 + 0.18 * vig;",
    "",
    "  col = clamp(col, 0.0, 1.0);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function start(THREE, mount) {
    var isMobile = window.matchMedia("(max-width: 768px)").matches;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch (e) {
      console.error("[Aquarius] WebGL indisponível (mantendo gradiente):", e);
      return;
    }
    // resolução interna conservadora — fundo é suave, não precisa de 2x (evita timeout/TDR da GPU)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.0 : 1.25));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    mount.appendChild(renderer.domElement);

    // perda/recuperação de contexto WebGL (não trava nem fica preto)
    renderer.domElement.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      console.warn("[Aquarius] WebGL context lost (mostrando gradiente até recuperar).");
    }, false);
    renderer.domElement.addEventListener("webglcontextrestored", function () {
      console.info("[Aquarius] WebGL context restored.");
    }, false);

    var scene = new THREE.Scene();
    var camera = new THREE.Camera();

    var uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAspect: { value: 1 },
      uIntensity: { value: isMobile ? 0.85 : 1.0 },
    };

    var material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: uniforms,
      depthTest: false,
      depthWrite: false,
    });
    var geometry = new THREE.PlaneGeometry(2, 2);
    var mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    var target = new THREE.Vector2(0.5, 0.5);
    var smooth = new THREE.Vector2(0.5, 0.5);
    var onMove = function (e) { target.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight); };
    var onLeave = function () { target.set(0.5, 0.5); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onLeave, { passive: true });

    function resize() {
      var r = mount.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width));
      var h = Math.max(1, Math.round(r.height));
      renderer.setSize(w, h, false);
      uniforms.uAspect.value = w / h;
    }
    var ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    var hidden = false;
    var onVis = function () { hidden = document.hidden; };
    document.addEventListener("visibilitychange", onVis);

    // pausa o shader quando o hero sai da tela (economiza GPU/bateria)
    var offscreen = false;
    var vio = "IntersectionObserver" in window
      ? new IntersectionObserver(function (es) { offscreen = !es[0].isIntersecting; }, { threshold: 0 })
      : null;
    if (vio) vio.observe(mount);

    var speed = reduced ? 0.35 : 1.0; // reduced-motion: anima mais devagar (não congela)
    var clock = new THREE.Clock();
    var raf = 0;
    function loop() {
      raf = requestAnimationFrame(loop);
      if (hidden || offscreen) return;
      smooth.lerp(target, 0.045);
      uniforms.uTime.value = clock.getElapsedTime() * speed;
      uniforms.uMouse.value.copy(smooth);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
    console.info("[Aquarius] hero water iniciado.");

    window.addEventListener(
      "pagehide",
      function () {
        cancelAnimationFrame(raf);
        ro.disconnect();
        if (vio) vio.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerout", onLeave);
        document.removeEventListener("visibilitychange", onVis);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      },
      { once: true }
    );
  }

  function boot() {
    var mount = document.getElementById("heroWater");
    if (!mount) return;
    var THREE = window.THREE;
    if (!THREE) {
      console.error("[Aquarius] three.js não carregou (assets/vendor/three.min.js). Mantendo gradiente CSS.");
      return;
    }
    start(THREE, mount);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
