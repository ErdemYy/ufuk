"""Ufuk marka SVG'lerini üretir.

Girdi : scripts/brand/ufuk-wordmark.path (extract-wordmark.py çıktısı;
        Source Serif 4, wght 500, opsz 48 — SIL OFL 1.1)
Çıktı : public/brand/*.svg, public/favicon.svg, src/assets/brand/*.svg
Sadece Python standart kütüphanesi gerekir.
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
raw = (ROOT / 'scripts/brand/ufuk-wordmark.path').read_text().strip().split('\n')
path_d, bounds = raw[0], [float(v) for v in raw[1].split()]
path_d = re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), path_d)
xmin, ymin, xmax, ymax = bounds

BRONZE_LIGHT = '#D3AB7C'
BRONZE = '#A8794B'
BRONZE_DEEP = '#8A6440'
INK = '#3A2C23'
CANVAS = '#FBF5F0'
CANVAS_DEEP = '#F2E4D6'

def symbol_group(stroke=3.0, sun_r=24, uid='s'):
    """Güneş yayı + açık kitap / ufuk çizgisi. viewBox: 0 0 120 64"""
    return f'''<defs>
    <linearGradient id="{uid}-sun" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="{BRONZE_LIGHT}"/>
      <stop offset="0.55" stop-color="{BRONZE}"/>
      <stop offset="1" stop-color="{BRONZE_LIGHT}"/>
    </linearGradient>
    <linearGradient id="{uid}-land" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="{BRONZE_DEEP}"/>
      <stop offset="0.5" stop-color="{BRONZE}"/>
      <stop offset="1" stop-color="{BRONZE_DEEP}"/>
    </linearGradient>
  </defs>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M{60-sun_r} 41 A{sun_r} {sun_r*0.78:.1f} 0 0 1 {60+sun_r} 41" stroke="url(#{uid}-sun)" stroke-width="{stroke}"/>
    <path d="M10 51 C 30 40.5, 50 41, 68 52" stroke="url(#{uid}-land)" stroke-width="{stroke}"/>
    <path d="M52 47.5 C 68 38, 92 38.5, 110 45.5" stroke="url(#{uid}-land)" stroke-width="{stroke*0.92:.2f}"/>
  </g>'''

def symbol_svg(stroke=3.0, title='Ufuk'):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 14 112 42" role="img" aria-label="{title}">
  <title>{title}</title>
  {symbol_group(stroke)}
</svg>
'''

def wordmark_svg(color=INK):
    w = xmax - xmin; h = ymax - ymin
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{xmin:.0f} {ymin:.0f} {w:.0f} {h:.0f}" role="img" aria-label="Ufuk">
  <title>Ufuk</title>
  <path fill="{color}" d="{path_d}"/>
</svg>
'''

def logo_svg():
    # Sembol üstte, wordmark altta (referans görselin üst bölümündeki dikey kilit)
    w = xmax - xmin; h = ymax - ymin
    scale = 220 / w  # wordmark genişliği 220
    sym_w = 120
    sym_scale = 1.15
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 170" role="img" aria-label="Ufuk — Öğren, keşfet, derinleş.">
  <title>Ufuk</title>
  <g transform="translate({130 - 60*sym_scale:.1f} {-12*sym_scale:.1f}) scale({sym_scale})">
    {symbol_group(2.8, uid='l')}
  </g>
  <g transform="translate({20 - xmin*scale:.2f} {68 - ymin*scale:.2f}) scale({scale:.5f})">
    <path fill="{INK}" d="{path_d}"/>
  </g>
</svg>
'''

def app_icon_svg(size=512, maskable=False, rounded=False):
    # Simge 0..120 x 14..56 alanında; ikon yüzeyinin ~%58'ini kaplar (maskable: ~%50)
    frac = 0.56 if maskable else 0.68
    s = size * frac / 112
    tx = size / 2 - 60 * s
    ty = size / 2 - 42 * s
    stroke = 5.2 if size >= 180 else 8.5
    rx = f' rx="{size*0.225:.0f}"' if rounded else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">
  <defs>
    <radialGradient id="bg" cx="0.5" cy="0.38" r="0.75">
      <stop offset="0" stop-color="#FFFAF5"/>
      <stop offset="0.6" stop-color="{CANVAS}"/>
      <stop offset="1" stop-color="{CANVAS_DEEP}"/>
    </radialGradient>
  </defs>
  <rect width="{size}" height="{size}"{rx} fill="url(#bg)"/>
  <g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">
    {symbol_group(stroke, uid='i')}
  </g>
</svg>
'''

def favicon_svg():
    size = 64; s = size * 0.8 / 112; tx = size/2 - 60*s; ty = size/2 - 43*s
    g = symbol_group(9, uid='f').replace('url(#f-sun)', '#FFF3E4').replace('url(#f-land)', '#FBE9D3')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B58859"/><stop offset="1" stop-color="#83613F"/></linearGradient></defs>
  <rect width="64" height="64" rx="14" fill="url(#fb)"/>
  <g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">{g}</g>
</svg>
'''

out_pub = ROOT / 'public'; (out_pub / 'brand').mkdir(parents=True, exist_ok=True)
out_src = ROOT / 'src/assets/brand'; out_src.mkdir(parents=True, exist_ok=True)
(out_pub / 'favicon.svg').write_text(favicon_svg(), encoding='utf-8')
(out_pub / 'brand/ufuk-logo.svg').write_text(logo_svg(), encoding='utf-8')
(out_pub / 'brand/ufuk-symbol.svg').write_text(symbol_svg(), encoding='utf-8')
(out_pub / 'brand/ufuk-wordmark.svg').write_text(wordmark_svg(), encoding='utf-8')
(out_pub / 'brand/icon-source.svg').write_text(app_icon_svg(1024), encoding='utf-8')
(out_pub / 'brand/icon-maskable-source.svg').write_text(app_icon_svg(1024, maskable=True), encoding='utf-8')
(out_src / 'ufuk-wordmark.svg').write_text(wordmark_svg(), encoding='utf-8')
(out_src / 'ufuk-symbol.svg').write_text(symbol_svg(), encoding='utf-8')
print('brand svgs written')
