import math, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.reverseContourPen import ReverseContourPen

SRC = '/tmp/fontwork/Nunito2.ttf'
OUT = '/tmp/fontwork/out'

def circle(pen, cx, cy, r, n=8):
    # clockwise circle from quadratic segments (TrueType outer = clockwise)
    pts = []
    for i in range(n):
        a = -2 * math.pi * i / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    k = 1 / math.cos(math.pi / n)
    offs = []
    for i in range(n):
        a = -2 * math.pi * (i + .5) / n
        offs.append((cx + r * k * math.cos(a), cy + r * k * math.sin(a)))
    pen.moveTo(rnd(pts[0]))
    for i in range(n):
        pen.qCurveTo(rnd(offs[i]), rnd(pts[(i + 1) % n]))
    pen.closePath()

def rnd(p): return (round(p[0]), round(p[1]))

def stroke(pen, p0, p1, w):
    # thick straight segment as a clockwise quad + round caps
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy)
    nx, ny = -dy / L * w / 2, dx / L * w / 2
    quad = [(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny), (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)]
    # ensure clockwise (negative signed area)
    area = sum(quad[i][0] * quad[(i + 1) % 4][1] - quad[(i + 1) % 4][0] * quad[i][1] for i in range(4))
    if area > 0: quad.reverse()
    pen.moveTo(rnd(quad[0]))
    for q in quad[1:]: pen.lineTo(rnd(q))
    pen.closePath()
    circle(pen, p0[0], p0[1], w / 2); circle(pen, p1[0], p1[1], w / 2)

def bounds(font, name):
    gs = font.getGlyphSet(); bp = BoundsPen(gs); gs[name].draw(bp); return bp.bounds

def contours_of(font, name):
    gs = font.getGlyphSet(); rp = DecomposingRecordingPen(gs); gs[name].draw(rp); return rp

def stem_of(font):
    # vertical stem of 'l'
    b = bounds(font, 'I'); return b[2] - b[0]

def set_glyph(font, name, draw):
    gs = font.getGlyphSet()
    pen = TTGlyphPen(gs)
    draw(pen)
    g = pen.glyph(); g.recalcBounds(font['glyf'])
    font['glyf'][name] = g
    adv, _ = font['hmtx'][name]
    font['hmtx'][name] = (adv, g.xMin if hasattr(g, 'xMin') else 0)

def make_Q(font, name, base):
    rp = contours_of(font, base)
    ob = bounds(font, base)
    qb = bounds(font, name)
    s = stem_of(font)
    w = s * 0.9
    x0, y0, x1, y1 = ob
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    start = (cx + (x1 - x0) * 0.10, cy - (y1 - y0) * 0.10)
    fork = (x1 + (x1 - x0) * 0.02, y0 - (y1 - y0) * 0.02)
    end_up = (fork[0] + s * 1.7, fork[1] + s * 0.7)
    end_dn = (fork[0] + s * 0.7, fork[1] - s * 1.3)
    def draw(pen):
        rp.replay(pen)
        stroke(pen, start, fork, w)
        stroke(pen, fork, end_up, w * 0.6)
        stroke(pen, fork, end_dn, w * 0.6)
        circle(pen, end_up[0], end_up[1], w * 0.8)
        circle(pen, end_dn[0], end_dn[1], w * 0.8)
    set_glyph(font, name, draw)
    # widen advance so balls don't collide
    adv, lsb = font['hmtx'][name]
    newx = end_up[0] + w * 0.8 + s * 0.3
    if newx > adv: font['hmtx'][name] = (round(newx), lsb)

def ball_descender(font, name):
    # round "drop" terminal at the bottom of the Kazakh descender (ң Ң қ Қ)
    rp = contours_of(font, name)
    b = bounds(font, name); s = stem_of(font)
    # descender sits at right side bottom
    r = s * 0.62
    cx, cy = b[2] - r * 0.85, b[1] + r * 0.75
    def draw(pen):
        rp.replay(pen); circle(pen, cx, cy, r)
    set_glyph(font, name, draw)

def ball_bar(font, name, base):
    # round terminal on the right end of the crossbar (ғ Ғ ұ Ұ)
    rp = contours_of(font, name)
    gb = bounds(font, name); bb = bounds(font, base); s = stem_of(font)
    # bar y: find vertical middle of the extra area; approximate as given fraction
    cy = {'uni0493': 0.40, 'uni0492': 0.47, 'uni04B1': 0.30, 'uni04B0': 0.33}[name] * (gb[3]) if name in ('uni0493','uni0492') else None
    if name == 'uni0493': y = bb[3] * 0.48
    elif name == 'uni0492': y = bb[3] * 0.47
    elif name == 'uni04B1': y = bb[3] * 0.0 + (-0.0)
    else: y = 0
    return  # replaced below by measured version

def measure_bar_y(font, name, base):
    # scan horizontal lines: the row where glyph is wider than its base letter = crossbar
    from fontTools.pens.pointInsidePen import PointInsidePen
    gs = font.getGlyphSet(); gb = bounds(font, name)
    best = None
    for y in range(int(gb[1]), int(gb[3]), 6):
        inside = []
        for x in range(int(gb[0]) - 5, int(gb[2]) + 5, 4):
            p = PointInsidePen(gs, (x, y)); gs[name].draw(p)
            if p.getResult(): inside.append(x)
        if not inside: continue
        # crossbar rows: inside spans that reach far right of stem
        right = max(inside)
        if best is None or right > best[1] + 2: best = (y, right, [y])
        elif abs(right - best[1]) <= 2: best[2].append(y)
    ys = best[2]; return (min(ys) + max(ys)) / 2, best[1]

def ball_bar2(font, name, base):
    rp = contours_of(font, name)
    y, right = measure_bar_y(font, name, base); s = stem_of(font)
    def draw(pen):
        rp.replay(pen); circle(pen, right - s * 0.25, y, s * 0.72)
    set_glyph(font, name, draw)

def rename(font, weight_name, weight):
    fam = 'Qalai Sans'
    nm = font['name']
    for rec in list(nm.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 25): nm.removeNames(nameID=rec.nameID)
    style = 'Regular' if weight_name == 'Regular' else weight_name
    full = f'{fam} {style}' if style != 'Regular' else fam
    ps = f'QalaiSans-{style}'
    for pid, eid, lid in ((3, 1, 0x409), (1, 0, 0)):
        nm.setName(fam, 1, pid, eid, lid); nm.setName('Regular', 2, pid, eid, lid)
        nm.setName(f'1.000;QALAI;{ps}', 3, pid, eid, lid); nm.setName(full, 4, pid, eid, lid)
        nm.setName(ps, 6, pid, eid, lid); nm.setName(fam, 16, pid, eid, lid); nm.setName(style, 17, pid, eid, lid)
    nm.setName('Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito). Qalai Sans modifications 2026 by the Qalai team.', 0, 3, 1, 0x409)
    font['OS/2'].usWeightClass = weight

import os; os.makedirs(OUT, exist_ok=True)
for wname, w in (('Regular', 500), ('SemiBold', 650), ('Bold', 760), ('ExtraBold', 860)):
    f = TTFont(SRC)
    f = instantiateVariableFont(f, {'wght': w}, updateFontNames=False)
    # make_Q(f, 'Q', 'O')  # Isko 2026-12-08: Q обычная, как в Nunito
    for g in ('uni04A3', 'uni04A2', 'uni049B', 'uni049A'): ball_descender(f, g)
    print('stem', stem_of(f))
    rename(f, wname, w if w != 650 else 600)
    for t in ('STAT', 'MVAR', 'HVAR', 'avar'):
        if t in f: del f[t]
    f.save(f'{OUT}/QalaiSans-{wname}.ttf')
    f.flavor = 'woff2'; f.save(f'{OUT}/QalaiSans-{wname}.woff2')
    print('built', wname)
