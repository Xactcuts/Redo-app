"""Gör REDO:s appikoner från assets/brand/redo-ikon-1024.png (REDO_TEMA.md avsnitt 6).

Ikonen är en petrolfärgad sköld (#0E5E66) med gult R (#F2B544) på en ljus ruta (#EFEBDF).
Skriptet gör:
- Android, äldre ikoner: mipmap-*/ic_launcher.png (fyrkantig) och ic_launcher_round.png (rund).
- Android, adaptiv ikon (8.0 och senare): mipmap-*/ic_launcher_foreground.png med bara skölden på
  genomskinlig botten, högst 66 % av ytan, och mipmap-anydpi-v26/ic_launcher(_round).xml med
  bakgrunden @color/redo_icon_background (#EFEBDF).
- iOS: Images.xcassets/AppIcon.appiconset (utan alfakanal, som App Store kräver),
  LaunchShield.imageset och LaunchBackground.colorset till startskärmen.
Kör: python scripts/make-icon.py   (kräver Pillow)
"""
import json
import os
from PIL import Image, ImageChops, ImageDraw

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SRC = os.path.join(ROOT, 'assets', 'brand', 'redo-ikon-1024.png')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
IOS = os.path.join(ROOT, 'ios', 'MentalHealthApp', 'Images.xcassets')
BG = (239, 235, 223)  # #EFEBDF

LEGACY = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
ADAPTIVE = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
# Skölden får ta högst 66 % av den adaptiva ytan (108 dp). 0,50 ger luft runt skölden i launcherns cirkel.
SHIELD_SHARE = 0.50

src = Image.open(SRC).convert('RGB')
assert src.size == (1024, 1024), src.size


def shield_only(img):
    """Skölden på genomskinlig botten. Kanterna är redan blandade mot #EFEBDF, som också är den
    adaptiva bakgrunden, så det blir ingen ljus kant."""
    diff = ImageChops.difference(img, Image.new('RGB', img.size, BG)).convert('L')
    alpha = diff.point(lambda v: 255 if v > 24 else v * 10)
    out = img.convert('RGBA')
    out.putalpha(alpha)
    return out.crop(alpha.point(lambda v: 255 if v > 24 else 0).getbbox())


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print(os.path.relpath(path, ROOT), img.size[0])


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    print(os.path.relpath(path, ROOT))


# ---- Android, äldre ikoner -------------------------------------------------------------
mask = Image.new('L', (1024, 1024), 0)
ImageDraw.Draw(mask).ellipse([0, 0, 1023, 1023], fill=255)
round_icon = src.convert('RGBA')
round_icon.putalpha(mask)
for dpi, px in LEGACY.items():
    save(src.resize((px, px), Image.LANCZOS), os.path.join(RES, f'mipmap-{dpi}', 'ic_launcher.png'))
    save(round_icon.resize((px, px), Image.LANCZOS), os.path.join(RES, f'mipmap-{dpi}', 'ic_launcher_round.png'))

# ---- Android, adaptiv ikon ---------------------------------------------------------------
shield = shield_only(src)
for dpi, px in ADAPTIVE.items():
    h = round(px * SHIELD_SHARE)
    w = round(shield.size[0] * h / shield.size[1])
    canvas = Image.new('RGBA', (px, px), (0, 0, 0, 0))
    canvas.alpha_composite(shield.resize((w, h), Image.LANCZOS), ((px - w) // 2, (px - h) // 2))
    save(canvas, os.path.join(RES, f'mipmap-{dpi}', 'ic_launcher_foreground.png'))

ADAPTIVE_XML = """<?xml version="1.0" encoding="utf-8"?>
<!-- REDO: adaptiv ikon. Gjord av scripts/make-icon.py. -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/redo_icon_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
"""
for name in ('ic_launcher.xml', 'ic_launcher_round.xml'):
    write(os.path.join(RES, 'mipmap-anydpi-v26', name), ADAPTIVE_XML)

# ---- iOS ------------------------------------------------------------------------------------
appicon = os.path.join(IOS, 'AppIcon.appiconset')
with open(os.path.join(appicon, 'Contents.json'), encoding='utf-8') as f:
    contents = json.load(f)
for entry in contents['images']:
    pts = float(entry['size'].split('x')[0])
    px = round(pts * int(entry['scale'].rstrip('x')))
    entry['filename'] = f'icon-{px}.png'
    save(src.resize((px, px), Image.LANCZOS), os.path.join(appicon, entry['filename']))  # RGB, ingen alfakanal
write(os.path.join(appicon, 'Contents.json'), json.dumps(contents, indent=2) + '\n')

launch = os.path.join(IOS, 'LaunchShield.imageset')
for scale in (1, 2, 3):
    h = 148 * scale
    w = round(shield.size[0] * h / shield.size[1])
    save(shield.resize((w, h), Image.LANCZOS), os.path.join(launch, f'shield@{scale}x.png'))
write(os.path.join(launch, 'Contents.json'), json.dumps({
    'images': [{'idiom': 'universal', 'filename': f'shield@{s}x.png', 'scale': f'{s}x'} for s in (1, 2, 3)],
    'info': {'author': 'xcode', 'version': 1},
}, indent=2) + '\n')


# Startskärmens bakgrund: ljus #EFEBDF, mörk #0E110D – samma som Androids fönsterbakgrund.
def comp(h):
    return {'red': f'0x{h[0:2]}', 'green': f'0x{h[2:4]}', 'blue': f'0x{h[4:6]}', 'alpha': '1.000'}


write(os.path.join(IOS, 'LaunchBackground.colorset', 'Contents.json'), json.dumps({
    'colors': [
        {'idiom': 'universal', 'color': {'color-space': 'srgb', 'components': comp('EFEBDF')}},
        {'idiom': 'universal', 'appearances': [{'appearance': 'luminosity', 'value': 'dark'}],
         'color': {'color-space': 'srgb', 'components': comp('0E110D')}},
    ],
    'info': {'author': 'xcode', 'version': 1},
}, indent=2) + '\n')
print('klart')
