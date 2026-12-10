import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
src, out, text, wght, opsz = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
f = TTFont(src)
f = instancer.instantiateVariableFont(f, {'wght': wght, 'opsz': opsz})
cmap = f.getBestCmap(); gs = f.getGlyphSet(); upm = f['head'].unitsPerEm
x = 0; d = []; bp = BoundsPen(gs)
for ch in text:
    g = cmap[ord(ch)]
    pen = SVGPathPen(gs)
    tp = TransformPen(pen, (1, 0, 0, -1, x, 0))
    gs[g].draw(tp); d.append(pen.getCommands())
    gs[g].draw(TransformPen(bp, (1, 0, 0, -1, x, 0)))
    x += gs[g].width
xmin, ymin, xmax, ymax = bp.bounds
pad = 0
print(xmin, ymin, xmax, ymax, upm)
open(out, 'w').write(' '.join(d) + '\n%s %s %s %s' % (xmin, ymin, xmax, ymax))
