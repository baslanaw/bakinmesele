# kapak_yaz.py — Gemini tabanli kapagi 1920x1080 yap + kalin kisa yazi bindir.
#   python tools/kapak_yaz.py base.png out.jpg "SATIR1|SATIR2" [renk_hex]
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, text = sys.argv[1], sys.argv[2], sys.argv[3]
col = sys.argv[4] if len(sys.argv) > 4 else '#FFD400'
im = Image.open(src).convert('RGB').resize((1920, 1080), Image.LANCZOS)
# sol-alt okunurluk icin yumusak karartma
sh = Image.new('L', im.size, 0); d = ImageDraw.Draw(sh)
d.rectangle((0, 560, 1250, 1080), fill=150); sh = sh.filter(ImageFilter.GaussianBlur(160))
im = Image.composite(Image.new('RGB', im.size, (10, 4, 20)), im, sh)
f = None
for p in ['/System/Library/Fonts/Supplemental/Arial Black.ttf', '/Library/Fonts/Arial Black.ttf']:
    try: f = ImageFont.truetype(p, 190); break
    except Exception: pass
lines = text.split('|'); d = ImageDraw.Draw(im); y = 1080 - 70 - len(lines) * 205
for ln in lines:
    d.text((70, y), ln, font=f, fill=col, stroke_width=14, stroke_fill=(20, 6, 30)); y += 205
im.save(out, quality=93)
