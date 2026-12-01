# Agrega a KidDos las letras del español que no trae (á é í ó ú ñ ¿ ¡).
# Uso: pip install fonttools
#      python scripts/kiddos-acentos.py docs/fonts/KidDos-Regular-original.ttf public/fonts/KidDos.ttf
import math, sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent
from fontTools.pens.ttGlyphPen import TTGlyphPen

src, dst = sys.argv[1], sys.argv[2]
f = TTFont(src)
glyf, hmtx = f['glyf'], f['hmtx']
cm = f.getBestCmap()
GAP = 70

def bbox(name):
    g = glyf[name]; g.recalcBounds(glyf)
    return g.xMin, g.yMin, g.xMax, g.yMax

def capsule(x0, y0, x1, y1, r, steps=8):
    """Trazo recto con puntas redondeadas (como un marcador)."""
    a = math.atan2(y1 - y0, x1 - x0)
    pts = []
    for cx, cy, start in ((x1, y1, a - math.pi / 2), (x0, y0, a + math.pi / 2)):
        for i in range(steps + 1):
            t = start + math.pi * i / steps
            pts.append((round(cx + r * math.cos(t)), round(cy + r * math.sin(t))))
    pen = TTGlyphPen(None)
    pen.moveTo(pts[0])
    for p in pts[1:]: pen.lineTo(p)
    pen.closePath()
    return pen.glyph()

# Acento agudo propio: trazo diagonal del mismo grosor que las letras (~100 u)
glyf['acute.kd'] = capsule(0, 0, 95, 150, 46)
hmtx['acute.kd'] = (0, 0)

def comp(name, x, y):
    c = GlyphComponent(); c.glyphName = name; c.x = int(round(x)); c.y = int(round(y)); c.flags = 0
    return c

def add(char, components, advance_from):
    name = 'uni%04X' % ord(char)
    g = Glyph(); g.numberOfContours = -1; g.components = components
    glyf[name] = g
    hmtx[name] = hmtx[advance_from]
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(char)] = name

def accented(char, base_char, mark, gap=GAP):
    base = cm[ord(base_char)]
    bx0, by0, bx1, by1 = bbox(base)
    mx0, my0, mx1, my1 = bbox(mark)
    add(char, [comp(base, 0, 0), comp(mark, (bx0 + bx1) / 2 - (mx0 + mx1) / 2, by1 + gap - my0)], base)

for b, acc in zip('AEIOUaeiou', 'ÁÉÍÓÚáéíóú'):
    accented(acc, b, 'acute.kd')
tilde = cm[ord('˜')]
accented('Ñ', 'N', tilde, 40)
accented('ñ', 'n', tilde, 40)

# Signos de apertura: ! y ? rotados 180°, colgando bajo la línea base
xh = bbox(cm[ord('x')])[3]
for b, inv in (('!', '¡'), ('?', '¿')):
    base = cm[ord(b)]
    x0, y0, x1, y1 = bbox(base)
    c = comp(base, x0 + x1, xh + y0); c.transform = [[-1, 0], [0, -1]]
    add(inv, [c], base)

f.setGlyphOrder(glyf.glyphOrder)
f.save(dst)
print('ok', len(glyf.glyphOrder))
