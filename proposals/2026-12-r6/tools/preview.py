#!/usr/bin/env python3
"""Pure-Python geometry preview (no browser, no PIL).

Ports the arch outlines (arch.js) and the Hankin girih (girih.js) and
rasterises them to PNG, so the shapes can be checked in a sandbox without a
browser:

    python3 proposals/2026-12-r6/tools/preview.py
      -> shots/arches-sheet.png   all seven arch outlines, with a girih inside
      -> shots/girih-sheet.png    the two tilings at three contact angles

The JS is the source of truth; keep these ports in step with it.
"""
import math
import pathlib
import re
import struct
import zlib

R6 = pathlib.Path(__file__).resolve().parent.parent
OUT = R6 / "shots"

NIGHT = (10, 20, 48)
NIGHT2 = (16, 31, 71)
LAPIS = (29, 58, 134)
COBALT = (42, 85, 194)
KHAKI = (217, 196, 139)
FIROOZEH = (53, 194, 193)


# ---------------------------------------------------------------- raster
class Canvas:
    def __init__(self, w, h, bg):
        self.w, self.h = w, h
        self.px = bytearray(bytes(bg) * (w * h))

    def fill(self, polys, col, clip=None):
        """Even-odd scanline fill of one or more closed polylines."""
        edges = []
        for pts in polys:
            n = len(pts)
            for i in range(n):
                (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
                if y0 != y1:
                    edges.append((x0, y0, x1, y1))
        if not edges:
            return
        ymin = max(0, int(min(min(e[1], e[3]) for e in edges)))
        ymax = min(self.h - 1, int(max(max(e[1], e[3]) for e in edges)) + 1)
        for y in range(ymin, ymax + 1):
            yc = y + 0.5
            xs = []
            for x0, y0, x1, y1 in edges:
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[0::2], xs[1::2]):
                for x in range(max(0, int(a + 0.5)), min(self.w, int(b + 0.5))):
                    if clip and not clip(x + 0.5, yc):
                        continue
                    i = (y * self.w + x) * 3
                    self.px[i:i + 3] = bytes(col)

    def stroke(self, pts, col, width, closed=True, clip=None):
        n = len(pts)
        segs = range(n if closed else n - 1)
        quads = []
        for i in segs:
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            dx, dy = x1 - x0, y1 - y0
            L = math.hypot(dx, dy) or 1
            nx, ny = -dy / L * width / 2, dx / L * width / 2
            ex, ey = dx / L * width / 2, dy / L * width / 2
            quads.append([(x0 + nx - ex, y0 + ny - ey), (x1 + nx + ex, y1 + ny + ey), (x1 - nx + ex, y1 - ny + ey), (x0 - nx - ex, y0 - ny - ey)])
        for q in quads:   # each quad separately so overlaps don't cancel
            self.fill([q], col, clip)

    def save(self, path):
        raw = b"".join(b"\x00" + bytes(self.px[y * self.w * 3:(y + 1) * self.w * 3]) for y in range(self.h))
        def chunk(t, d):
            c = struct.pack(">I", len(d)) + t + d
            return c + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
        png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", self.w, self.h, 8, 2, 0, 0, 0))
        png += chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
        path.write_bytes(png)


def inside(pts, w=2000, h=1000):
    """Rasterise a polygon once into a mask; return a clip function."""
    m = Canvas(w, h, (0, 0, 0))
    m.fill([pts], (1, 1, 1))
    px = m.px
    def f(x, y):
        xi, yi = int(x), int(y)
        return 0 <= xi < w and 0 <= yi < h and px[(yi * w + xi) * 3] == 1
    return f


# ---------------------------------------------------------------- arch.js port
def f2(n):
    return round(n * 100) / 100


def arch_path(sid, w, h):
    if sid == "four-centred":
        r1, th, r2 = .25 * w, math.radians(55), 1.1 * w
        px, pyo = r1 - r1 * math.cos(th), -r1 * math.sin(th)
        c2x, c2yo = px + r2 * math.cos(th), pyo + r2 * math.sin(th)
        rise = -(c2yo - math.sqrt(r2 * r2 - (w / 2 - c2x) ** 2))
        s = min(rise, h * .9)
        return (f"M0,{h} L0,{s} A{r1},{r1} 0 0 1 {px},{s + pyo} A{r2},{r2} 0 0 1 {w / 2},{s - rise} "
                f"A{r2},{r2} 0 0 1 {w - px},{s + pyo} A{r1},{r1} 0 0 1 {w},{s} L{w},{h} Z")
    if sid == "ogee":
        s = .86 * w
        return (f"M0,{h} L0,{s} C0,{s - .46 * w} {.4 * w},{s - .5 * w} {w / 2},0 "
                f"C{.6 * w},{s - .5 * w} {w},{s - .46 * w} {w},{s} L{w},{h} Z")
    if sid == "horseshoe":
        R, d = w / 2, .09 * w
        yj = R + math.sqrt(R * R - (R - d) ** 2)
        return f"M{d},{h} L{d},{yj} A{R},{R} 0 1 1 {w - d},{yj} L{w - d},{h} Z"
    if sid == "mihrab":
        R = w / 2
        return f"M0,{h} L0,{R} A{R},{R} 0 0 1 {w},{R} L{w},{h} Z"
    if sid == "rect":
        return f"M0,0 L{w},0 L{w},{h} L0,{h} Z"
    if sid == "cusped":
        r = .6 * w
        a = math.sqrt(r * r - (r - w / 2) ** 2)
        s = a
        t0, t1 = math.pi, math.pi + math.acos((r - w / 2) / r)
        pts = [(r + r * math.cos(t0 + (t1 - t0) * i / 4), s + r * math.sin(t0 + (t1 - t0) * i / 4)) for i in range(5)]
        d = f"M0,{h} L0,{s}"
        def lobe(p, q):
            L = math.hypot(q[0] - p[0], q[1] - p[1]) * .56
            return f" A{L},{L} 0 0 1 {q[0]},{q[1]}"
        for i in range(1, 5):
            d += lobe(pts[i - 1], pts[i])
        mirror = [(w - p[0], p[1]) for p in pts][::-1]
        for i in range(1, 5):
            d += lobe(mirror[i - 1], mirror[i])
        return d + f" L{w},{h} Z"
    r = .6 * w
    a = math.sqrt(r * r - (r - w / 2) ** 2)
    s = a
    return f"M0,{h} L0,{s} A{r},{r} 0 0 1 {w / 2},0 A{r},{r} 0 0 1 {w},{s} L{w},{h} Z"


def layer_shape(sid, layer):
    if sid == "iwan":
        return "pointed" if layer == "ai" else "rect"
    return sid


def arc_points(x1, y1, rx, ry, large, sweep, x2, y2, steps=24):
    """SVG endpoint arc -> points (rx == ry, no rotation)."""
    r = rx
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    lam = (dx * dx + dy * dy) / (r * r)
    if lam > 1:
        r *= math.sqrt(lam)
    sign = -1 if large == sweep else 1
    num = r * r * r * r - r * r * (dy * dy) - r * r * (dx * dx)
    co = sign * math.sqrt(max(0, num / (r * r * (dy * dy) + r * r * (dx * dx))))
    cxp, cyp = co * dy, -co * dx
    cx, cy = cxp + (x1 + x2) / 2, cyp + (y1 + y2) / 2
    a1 = math.atan2(y1 - cy, x1 - cx)
    a2 = math.atan2(y2 - cy, x2 - cx)
    da = a2 - a1
    if sweep and da < 0:
        da += 2 * math.pi
    if not sweep and da > 0:
        da -= 2 * math.pi
    return [(cx + r * math.cos(a1 + da * i / steps), cy + r * math.sin(a1 + da * i / steps)) for i in range(1, steps + 1)]


def path_points(d):
    toks = re.findall(r"[MLACZ]|-?\d*\.?\d+(?:e-?\d+)?", d)
    pts, i, cur, cmd = [], 0, (0, 0), None
    def num():
        nonlocal i
        v = float(toks[i]); i += 1
        return v
    while i < len(toks):
        t = toks[i]
        if t in "MLACZ":
            cmd = t; i += 1
            if cmd == "Z":
                continue
        if cmd in ("M", "L"):
            cur = (num(), num()); pts.append(cur)
        elif cmd == "A":
            rx, ry, _, large, sweep, x, y = num(), num(), num(), num(), num(), num(), num()
            pts += arc_points(cur[0], cur[1], rx, ry, int(large), int(sweep), x, y)
            cur = (x, y)
        elif cmd == "C":
            c1, c2, e = (num(), num()), (num(), num()), (num(), num())
            for k in range(1, 25):
                t_ = k / 24
                mt = 1 - t_
                pts.append((mt ** 3 * cur[0] + 3 * mt * mt * t_ * c1[0] + 3 * mt * t_ * t_ * c2[0] + t_ ** 3 * e[0],
                            mt ** 3 * cur[1] + 3 * mt * mt * t_ * c1[1] + 3 * mt * t_ * t_ * c2[1] + t_ ** 3 * e[1]))
            cur = e
    return pts


# ---------------------------------------------------------------- girih.js port
def regular(cx, cy, R, n, a0):
    return [(cx + R * math.cos(a0 + k * 2 * math.pi / n), cy + R * math.sin(a0 + k * 2 * math.pi / n)) for k in range(n)]


def tiling488(a, W, H):
    P = a * (1 + math.sqrt(2))
    R8, R4 = a / (2 * math.sin(math.pi / 8)), a / math.sqrt(2)
    out = []
    for i in range(-1, int(W / P) + 2):
        for j in range(-1, int(H / P) + 2):
            out.append(((i * P, j * P), regular(i * P, j * P, R8, 8, math.radians(22.5))))
            out.append((((i + .5) * P, (j + .5) * P), regular((i + .5) * P, (j + .5) * P, R4, 4, 0)))
    return out


def tiling_hex(a, W, H):
    dx, dy = a * math.sqrt(3), 1.5 * a
    out = []
    for j in range(-1, int(H / dy) + 2):
        for i in range(-1, int(W / dx) + 2):
            cx, cy = dx * (i + (.5 if j & 1 else 0)), dy * j
            out.append(((cx, cy), regular(cx, cy, a, 6, math.radians(-90))))
    return out


def hankin(c, v, theta):
    n = len(v)
    ct, st = math.cos(theta), math.sin(theta)
    mids, r0, r1 = [], [], []
    for i in range(n):
        a, b = v[i], v[(i + 1) % n]
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy)
        dx, dy = dx / L, dy / L
        nx, ny = -dy, dx
        if (c[0] - mx) * nx + (c[1] - my) * ny < 0:
            nx, ny = -nx, -ny
        mids.append((mx, my))
        r1.append((dx * ct + nx * st, dy * ct + ny * st))
        r0.append((-dx * ct + nx * st, -dy * ct + ny * st))
    pts = []
    for k in range(n):
        m1, d1, m2, d2 = mids[k], r1[k], mids[(k + 1) % n], r0[(k + 1) % n]
        den = d1[0] * d2[1] - d1[1] * d2[0]
        t = 0 if den == 0 else ((m2[0] - m1[0]) * d2[1] - (m2[1] - m1[1]) * d2[0]) / den
        pts += [m1, (m1[0] + d1[0] * t, m1[1] + d1[1] * t)]
    return pts


def girih(cv, x0, y0, W, H, tiling="488", size=18, theta=67.5, clip=None, bg=NIGHT, line=KHAKI, fill8=COBALT, fill4=NIGHT2, band=4):
    tiles = tiling488(size, W + size * 4, H + size * 4) if tiling == "488" else tiling_hex(size, W + size * 4, H + size * 4)
    stars = []
    for c, v in tiles:
        c2 = (c[0] + x0, c[1] + y0)
        if c2[0] < x0 - size * 3 or c2[1] < y0 - size * 3 or c2[0] > x0 + W + size * 3 or c2[1] > y0 + H + size * 3:
            continue
        v2 = [(p[0] + x0, p[1] + y0) for p in v]
        stars.append((len(v), hankin(c2, v2, math.radians(theta))))
    for n, pts in stars:
        cv.fill([pts], fill4 if n == 4 else fill8, clip)
    for n, pts in stars:
        cv.stroke(pts, line, band, True, clip)
    for n, pts in stars:
        cv.stroke(pts, bg, max(1, band - 2.4), True, clip)


# ---------------------------------------------------------------- sheets
def arches_sheet():
    ids = ["pointed", "four-centred", "ogee", "horseshoe", "iwan", "mihrab", "cusped"]
    cw, ch, pad = 170, 272, 34
    cv = Canvas(pad + len(ids) * (cw + pad), ch + 2 * pad, NIGHT)
    for k, sid in enumerate(ids):
        ox, oy = pad + k * (cw + pad), pad
        layers = [("af", 0, KHAKI), ("ab", 7, LAPIS), ("ai", 13, NIGHT)]
        for name, inset, col in layers:
            w, h = cw - 2 * inset, ch - 2 * inset
            pts = [(x + ox + inset, y + oy + inset) for x, y in path_points(arch_path(layer_shape(sid, name), w, h))]
            cv.fill([pts], col)
            if name == "ai":
                girih(cv, ox + inset, oy + inset, w, h, "488" if k % 2 == 0 else "hex", 14, 67.5, clip=inside(pts))
                cv.stroke(pts, FIROOZEH, 1.6)
    OUT.mkdir(exist_ok=True)
    cv.save(OUT / "arches-sheet.png")
    print("wrote", (OUT / "arches-sheet.png").relative_to(R6))


def girih_sheet():
    cw, ch, pad = 260, 200, 20
    cv = Canvas(pad + 3 * (cw + pad), pad + 2 * (ch + pad), NIGHT)
    for r, tiling in enumerate(["488", "hex"]):
        for c, th in enumerate([55, 67.5, 80]):
            ox, oy = pad + c * (cw + pad), pad + r * (ch + pad)
            box = [(ox, oy), (ox + cw, oy), (ox + cw, oy + ch), (ox, oy + ch)]
            girih(cv, ox, oy, cw, ch, tiling, 26, th, clip=inside(box), band=5)
    cv.save(OUT / "girih-sheet.png")
    print("wrote", (OUT / "girih-sheet.png").relative_to(R6))


if __name__ == "__main__":
    arches_sheet()
    girih_sheet()
