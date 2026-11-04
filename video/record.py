"""Grava o site da Aquarius em ação para o vídeo.
Uso: python record.py assets/rec   (o site precisa estar em http://localhost:4178 -> node server.js)
Saída: mobile.webm, desktop.webm, marks.json e stills PNG."""
import sys, json, time, os, glob, shutil
from playwright.sync_api import sync_playwright

URL = "http://localhost:4178/"
out = sys.argv[1]
marks = {}

SMOOTH = """(args) => new Promise(res => {
  const [target, dur] = args; const y0 = scrollY; const t0 = performance.now();
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  function step(now){ const t = Math.min(1,(now-t0)/dur); scrollTo(0, y0 + (target-y0)*ease(t)); t<1 ? requestAnimationFrame(step) : res(); }
  requestAnimationFrame(step);
})"""

def scroll_to(pg, selector, offset, dur):
    y = pg.evaluate(f"document.querySelector('{selector}').getBoundingClientRect().top + scrollY - {offset}")
    pg.evaluate(SMOOTH, [y, dur])

def record(p, name, viewport, fn, touch):
    tmp = os.path.join(out, f"_rec_{name}")
    os.makedirs(tmp, exist_ok=True)
    # Chrome instalado + GPU real: o fundo de água (WebGL) roda liso; o Chromium do Playwright cai em SwiftShader (~3 fps)
    b = p.chromium.launch(channel="chrome", args=["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"])
    ctx = b.new_context(viewport=viewport, is_mobile=touch, has_touch=touch, device_scale_factor=1,
                        reduced_motion="no-preference", locale="pt-BR", timezone_id="America/Sao_Paulo",
                        record_video_dir=tmp, record_video_size=viewport)
    ctx.route("https://wa.me/**", lambda r: r.abort())
    ctx.route("**/maps**", lambda r: r.abort())  # mapa embutido fica cinza; não aparece no vídeo
    pg = ctx.new_page()
    pg.add_init_script("window.open = () => null;")
    t0 = time.time()
    mk = lambda k: marks.setdefault(name, {}).__setitem__(k, round(time.time() - t0, 2))
    pg.goto(URL)
    fn(pg, mk)
    mk("end")
    vid = pg.video.path()   # a página principal (links target=_blank abrem abas que também gravam)
    ctx.close(); b.close()
    shutil.move(vid, os.path.join(out, f"{name}.webm"))
    shutil.rmtree(tmp, ignore_errors=True)

def mobile(pg, mk):
    pg.wait_for_timeout(1500); mk("load")
    pg.wait_for_timeout(5500); mk("hero")
    scroll_to(pg, "#modalidades .section-head", 70, 2600); pg.wait_for_timeout(500); mk("turmas")
    pg.wait_for_timeout(900)
    scroll_to(pg, "#agePicker", 90, 1200); pg.wait_for_timeout(700); mk("turmas_tabs")
    pg.screenshot(path=os.path.join(out, "still-turmas.png"))
    for tab in ["#tab-crianca", "#tab-adulto", "#tab-senior"]:
        pg.tap(tab); pg.wait_for_timeout(1700)
    mk("turmas_end")
    scroll_to(pg, "#localizacao", 80, 2600); pg.wait_for_timeout(1600); mk("local")
    pg.screenshot(path=os.path.join(out, "still-local.png"))
    scroll_to(pg, "#hoursTable", 140, 1400); pg.wait_for_timeout(2000); mk("local_end")
    scroll_to(pg, "#galeria .gallery-grid", 90, 2400); pg.wait_for_timeout(700); mk("gallery")
    pg.tap(".gallery-item.g-wide"); pg.wait_for_timeout(1500)
    pg.tap("#lightboxNext"); pg.wait_for_timeout(1300)
    pg.tap("#lightboxNext"); pg.wait_for_timeout(1300)
    pg.tap("#lightboxClose"); pg.wait_for_timeout(500); mk("gallery_end")
    # volta para as turmas, escolhe Bebê e toca no botão da turma (gera a mensagem com a modalidade)
    scroll_to(pg, "#agePicker", 90, 2600); pg.wait_for_timeout(500)
    pg.tap("#tab-bebe"); pg.wait_for_timeout(1400); mk("cta")
    pg.tap("#panel-bebe .btn"); pg.wait_for_timeout(2500)

def desktop(pg, mk):
    pg.mouse.move(1200, 500)
    pg.wait_for_timeout(1500); mk("load")
    pg.mouse.move(1500, 300, steps=40)
    pg.wait_for_timeout(4500); mk("hero")
    scroll_to(pg, "#modalidades", 70, 2200); pg.wait_for_timeout(500); mk("turmas")
    for tab in ["#tab-crianca", "#tab-adulto", "#tab-senior"]:
        pg.hover(tab); pg.wait_for_timeout(250); pg.click(tab); pg.wait_for_timeout(1500)
    mk("turmas_end")
    scroll_to(pg, ".filosofia", 0, 1600); pg.wait_for_timeout(200)
    scroll_to(pg, "#inkReveal", 300, 3200); pg.wait_for_timeout(800); mk("filosofia")
    scroll_to(pg, "#localizacao", 80, 2600); pg.wait_for_timeout(2200); mk("local")

only = sys.argv[2] if len(sys.argv) > 2 else None   # "mobile" ou "desktop" para regravar só um
mpath = os.path.join(out, "marks.json")
if only and os.path.exists(mpath):
    marks.update(json.load(open(mpath)))
with sync_playwright() as p:
    if only in (None, "mobile"):
        record(p, "mobile", {"width": 430, "height": 932}, mobile, True)
    if only in (None, "desktop"):
        record(p, "desktop", {"width": 1920, "height": 1080}, desktop, False)
json.dump(marks, open(mpath, "w"), indent=2)
print(json.dumps(marks, indent=2))
