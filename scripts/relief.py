"""Rebuild the optional terrain atlas. Requires numpy, scipy and Pillow."""
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
import json
import math

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, percentile_filter
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'dist' / 'terrarium'


def tile(u, v):
    # Mapzen Terrarium elevation in metres, zoom 12 (see docs/credits.md).
    p = CACHE / f'12-{u}-{v}.png'
    if not p.exists():
        url = f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/12/{u}/{v}.png'
        with urlopen(url, timeout=30) as response:
            raw = response.read()
        with Image.open(BytesIO(raw)) as image:
            image.verify()
        p.write_bytes(raw)
    with Image.open(p) as image:
        rgb = np.asarray(image.convert('RGB'), dtype=float)
    return rgb[:, :, 0]*256 + rgb[:, :, 1] + rgb[:, :, 2]/256 - 32768


def elevation(x, z, second):
    # Campus 2 has its own origin and orientation. Science Park shares campus 1.
    if second:
        x, z = -3170-.752577*x+.658505*z, -2576-.658505*x-.752577*z
    c, s = math.cos(math.radians(51.2)), math.sin(math.radians(51.2))
    lon = 126.62684 + (-c*(x-3)-s*(z-5))/77800
    lat = 45.74553 + (-s*(x-3)+c*(z-5))/111142
    sx = (lon+180)/360*4096
    sy = (1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2048
    a, b = int(sx.min()), int(sy.min())
    data = np.block([[tile(u, v) for u in range(a, int(sx.max())+1)]
                     for v in range(b, int(sy.max())+1)])
    return map_coordinates(data, [(sy-b)*256-.5, (sx-a)*256-.5], order=1, mode='nearest')


def smooth(t):
    u = np.clip(t, 0, 1)
    return u*u*(3-2*u)


def grid(second):
    z, x = np.mgrid[-1200:601:20, -900:901:20] if second else np.mgrid[-1800:601:20, -1200:2401:20]
    raw = elevation(x, z, second)
    # Suppress towers and tree canopies before fitting approximate level pads.
    h = gaussian_filter(percentile_filter(raw, 22, size=6), 4.55) - (138 if second else 140)

    def pad(u, v, w, d, target, fall):
        r = np.hypot(np.maximum(0, abs(x-u)-w), np.maximum(0, abs(z-v)-d))
        h[:] = target + (h-target)*smooth(r/fall)

    if second:
        pad(118, -379, 86, 94, -1.94, 90)
        pad(0, 3, 83, 40, .37, 98)
    else:
        pad(4, 0, 124, 66, 10.22, 143)
        pad(151, 54, 28, 34, 9.72, 89)
        pad(505, -401, 80, 61, -3.92, 92)
        pad(699, -682, 98, 67, -5.14, 97)
        pad(525, -623, 71, 38, -5.42, 64)
        pad(319, -405, 34, 40, -3.55, 79)
        source = (ROOT/'src/river.js').read_text(encoding='utf-8')
        river = np.array(json.loads(source.split('const axis=')[1].split('const cell=')[0]))[:, :2]
        path = np.concatenate([np.linspace(a, b, 30) for a, b in zip(river, river[1:])])
        dist = cKDTree(path).query(np.stack([x, z], axis=-1))[0]
        water = -6.22 + .00064*x
        h = water + (h-water)*smooth((dist-34)/140)

    # Ease sharp grade changes along both axes. Delta encode rows in centimetres.
    h = gaussian_filter(h, 1.15)
    for _ in range(32):
        for rows in (h, h.T):
            q = np.diff(rows, axis=0)
            r = (q-np.clip(q, -.94, .94))*.45
            rows[:-1] += r
            rows[1:] -= r
    return np.diff(np.rint(h*100).astype(int), axis=1, prepend=0).tolist()


if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    target = ROOT/'src/data/relief.json'
    target.write_text(json.dumps([grid(False), grid(True)], separators=(',', ':')), encoding='utf-8')
