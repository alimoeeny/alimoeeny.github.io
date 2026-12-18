#!/usr/bin/env python3
"""Pure-Python port of girih.js geometry that writes a PNG contact sheet.

Used to check the Hankin construction without a browser: every tiling at a
low (grid-like) and a high (star) contact angle. Standard library only.

    python3 proposals/2026-12-r5/tools/girih-preview.py out.png
"""
import math
import os
import struct
import sys
import zlib

DEG = math.pi / 180


def polygon(cx, cy, n, side, start, role=0):
    R = side / (2 * math.sin(math.pi / n))
    pts = [(cx + R * math.cos((start + k * 360 / n) * DEG), cy + R * math.sin((start + k * 360 / n) * DEG)) for k in range(n)]
    return {"n": n, "role": role, "c": (cx, cy), "pts": pts, "R": R}


def tiling(name, W, H, s):
    out = []
    if name == "4.8.8":
        a = s * (1 + math.sqrt(2))
        for i in range(-1, int(W / a) + 2):
            for j in range(-1, int(H / a) + 2):
                out.append(polygon(i * a, j * a, 8, s, 22.5, 0))
                out.append(polygon(i * a + a / 2, j * a + a / 2, 4, s, 0, 1))
    elif name == "6.6.6":
        dx, dy = 1.5 * s, math.sqrt(3) * s
        for i in range(-1, int(W / dx) + 2):
            for j in range(-1, int(H / dy) + 2):
                out.append(polygon(i * dx, j * dy + (dy / 2 if i & 1 else 0), 6, s, 0))
    elif name == "4.6.12":
        r12 = s / (2 * math.tan(math.pi / 12))
        d = 2 * r12 + s
        h = d * math.sqrt(3) / 2
        k3 = d / math.sqrt(3)
        for j in range(-1, int(H / h) + 2):
            off = d / 2 if j & 1 else 0
            for i in range(-1, int(W / d) + 2):
                px, py = i * d + off, j * h
                out.append(polygon(px, py, 12, s, 15, 0))
                for t in (0, 60, 120):
                    out.append(polygon(px + d / 2 * math.cos(t * DEG), py + d / 2 * math.sin(t * DEG), 4, s, t + 45, 1))
                for t in (30, 90):
                    out.append(polygon(px + k3 * math.cos(t * DEG), py + k3 * math.sin(t * DEG), 6, s, t + 30, 2))
    else:
        for i in range(-1, int(W / s) + 2):
            for j in range(-1, int(H / s) + 2):
                out.append(polygon(i * s + s / 2, j * s + s / 2, 4, s, 45))
    return out


def hankins(poly, angle, delta):
    P = poly["pts"]
    n = len(P)
    cx, cy = poly["c"]
    c, s = math.cos(angle * DEG), math.sin(angle * DEG)
    hs = []
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        ex, ey = b[0] - a[0], b[1] - a[1]
        L = math.hypot(ex, ey)
        ex, ey = ex / L, ey / L
        nx, ny = -ey, ex
        if (cx - mx) * nx + (cy - my) * ny < 0:
            nx, ny = -nx, -ny
        dl = delta * L / 2
        hs.append(dict(x=mx + ex * dl, y=my + ey * dl, dx=-ex * c + nx * s, dy=-ey * c + ny * s, edge=i))
        hs.append(dict(x=mx - ex * dl, y=my - ey * dl, dx=ex * c + nx * s, dy=ey * c + ny * s, edge=i))
    lim = poly["R"] * 2.2
    for h in hs:
        best, bx, by = float("inf"), h["x"], h["y"]
        for g in hs:
            if g["edge"] == h["edge"]:
                continue
            den = h["dx"] * g["dy"] - h["dy"] * g["dx"]
            if abs(den) < 1e-9:
                continue
            qx, qy = g["x"] - h["x"], g["y"] - h["y"]
            t = (qx * g["dy"] - qy * g["dx"]) / den
            u = (qx * h["dy"] - qy * h["dx"]) / den
            if 1e-6 < t < lim and 1e-6 < u < lim and t + u < best:
                best, bx, by = t + u, h["x"] + h["dx"] * t, h["y"] + h["dy"] * t
        h["ex"], h["ey"] = bx, by
    return hs


class Img:
    def __init__(self, w, h, bg):
        self.w, self.h = w, h
        self.px = bytearray(bytes(bg) * (w * h))
        self.clip = (0, 0, w, h)

    def put(self, x, y, c):
        cx0, cy0, cx1, cy1 = self.clip
        if cx0 <= x < cx1 and cy0 <= y < cy1:
            i = (y * self.w + x) * 3
            self.px[i:i + 3] = bytes(c)

    def line(self, x0, y0, x1, y1, c, r=0):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for k in range(n + 1):
            t = k / n
            x, y = int(x0 + (x1 - x0) * t), int(y0 + (y1 - y0) * t)
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    self.put(x + dx, y + dy, c)

    def fill(self, pts, c, ox, oy, W, H):
        ys = [p[1] for p in pts]
        for y in range(max(0, int(min(ys))), min(H, int(max(ys)) + 1)):
            xs = []
            for i in range(len(pts)):
                (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
                if (y0 <= y + .5 < y1) or (y1 <= y + .5 < y0):
                    xs.append(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(max(0, int(a)), min(W, int(b) + 1)):
                    self.put(ox + x, oy + y, c)

    def save(self, path):
        raw = b"".join(b"\x00" + bytes(self.px[y * self.w * 3:(y + 1) * self.w * 3]) for y in range(self.h))

        def chunk(t, d):
            return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with open(path, "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", self.w, self.h, 8, 2, 0, 0, 0))
                    + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


TILES = [(29, 63, 166), (31, 168, 160), (242, 165, 22), (200, 36, 58)]


def main(out):
    cw, ch = 300, 220
    names = ["4.8.8", "4.6.12", "6.6.6", "4.4"]
    angles = [8, 45, 66]
    img = Img(cw * len(angles), ch * len(names), (16, 22, 46))
    for r, name in enumerate(names):
        for col, ang in enumerate(angles):
            ox, oy = col * cw, r * ch
            img.clip = (ox + 3, oy + 3, ox + cw - 3, oy + ch - 3)
            polys = tiling(name, cw, ch, 26 if name != "4.4" else 44)
            for p in polys:
                p["hs"] = hankins(p, ang, 0.0)
                img.fill(p["pts"], TILES[p["role"] % 4], ox, oy, cw, ch)
                star = []
                for i in range(len(p["hs"]) // 2):
                    h1 = p["hs"][i * 2 + 1]
                    star += [(h1["x"], h1["y"]), (h1["ex"], h1["ey"])]
                img.fill(star, TILES[(p["role"] + 2) % 4], ox, oy, cw, ch)
            for colr, rad in (((15, 20, 48), 2), ((245, 236, 215), 1)):
                for p in polys:
                    for h in p["hs"]:
                        img.line(ox + h["x"], oy + h["y"], ox + h["ex"], oy + h["ey"], colr, rad)
    img.save(out)
    print("wrote", out)


def archive_preview(out, angle=62):
    """Port of archive-pattern.js: one hex per post, spiralling out from the first post."""
    import json
    here = os.path.dirname(os.path.abspath(__file__))
    src = open(os.path.join(here, "..", "assets", "js", "archive.js"), encoding="utf8").read()
    posts = json.loads(src[src.index("["):src.rindex("]") + 1])
    dirs = [(1, 0), (1, -1), (0, -1), (-1, 0), (-1, 1), (0, 1)]
    need, cap = 0, 1
    while cap < len(posts):
        need += 1
        cap += 6 * need
    rings = need + 1
    coords = [(0, 0)]
    for k in range(1, rings + 1):
        q, r = dirs[4][0] * k, dirs[4][1] * k
        for i in range(6):
            for _ in range(k):
                coords.append((q, r))
                q, r = q + dirs[i][0], r + dirs[i][1]
    W = H = 640
    s = min(W / (2 * (1.5 * rings + 1.05)), H / (2 * (math.sqrt(3) * (rings + .5) + .1)))
    img = Img(W, H, (18, 27, 77))
    room = {"mind": TILES[0], "world": TILES[1], "life": TILES[3]}
    cells = []
    for i, (q, r) in enumerate(coords):
        x, y = W / 2 + s * 1.5 * q, H / 2 + s * math.sqrt(3) * (r + q / 2)
        p = polygon(x, y, 6, s, 0)
        p["hs"] = hankins(p, angle, 0)
        cells.append((p, posts[i] if i < len(posts) else None))
    for p, post in cells:
        if post and post["p"]:
            img.fill(p["pts"], room[post["r"]], 0, 0, W, H)
            star = []
            for i in range(6):
                h1 = p["hs"][i * 2 + 1]
                star += [(h1["x"], h1["y"]), (h1["ex"], h1["ey"])]
            img.fill(star, TILES[2], 0, 0, W, H)
    for p, post in cells:
        for h in p["hs"]:
            if post and post["p"]:
                img.line(h["x"], h["y"], h["ex"], h["ey"], (15, 20, 48), 2)
    for p, post in cells:
        c = (245, 236, 215) if post and post["p"] else (244, 201, 93) if post else (92, 84, 70)
        for h in p["hs"]:
            img.line(h["x"], h["y"], h["ex"], h["ey"], c, 1 if post and post["p"] else 0)
    img.save(out)
    print("wrote", out, len(posts), "posts")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--archive":
        archive_preview(sys.argv[2])
    else:
        main(sys.argv[1] if len(sys.argv) > 1 else "girih-preview.png")
