"""Optional offline atlas builder. Run with the extracted 1K files from
Poly Haven (see docs/credits.md). Regular builds use the versioned atlas.
"""

import base64
import ctypes as ct
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

ptr = lambda a: ct.c_void_p(a.ctypes.data)


def encode(img, q=84):
    b = io.BytesIO()
    img.save(b, "WEBP", method=5, quality=q, alpha_quality=75)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def bake(name, h, w, size, lib):
    data = json.load(open(name + ".gltf"))
    buf = open(name + ".bin", "rb").read()

    def get(i):
        ac = data["accessors"][i]
        bb = data["bufferViews"][ac["bufferView"]]
        typ = np.dtype({5126: "<f4", 5125: "<u4", 5123: "<u2"}[ac["componentType"]])
        k = {"SCALAR": 1, "VEC3": 3, "VEC2": 2}[ac["type"]]
        return np.ndarray(
            (ac["count"], k),
            typ,
            buf,
            bb.get("byteOffset", 0) + ac.get("byteOffset", 0),
            (bb.get("byteStride", k * typ.itemsize), typ.itemsize),
        )

    dim = size * 2
    pixels = np.zeros((4 * dim, 4 * dim, 4), np.uint8)
    depths = np.full((4 * dim, 4 * dim), -10, np.float32)
    for p in reversed(sorted(data["meshes"][0]["primitives"], key=lambda p: get(p["indices"]).size)):
        att = p["attributes"]
        mat = data["materials"][p["material"]]
        prefix = (
            mat["name"]
            .replace("tree_small_02_branches", "tree_small_02_branch")
            .replace("tree_small_02_trunk", "tree_small_02")
        )
        leaf = "leaves" in prefix or "shrub" in prefix
        a = np.hstack(
            [
                get(att["POSITION"]),
                get(att["TEXCOORD_1" if prefix.endswith("_branch") else "TEXCOORD_0"]),
                get(att["NORMAL"]),
            ]
        ).astype("f")
        if prefix.endswith("_branch"):
            a[:, 3:5] = a[:, 3:5] * [3, 0.6] + [0, 0.4]
        a[:, :3] = a[:, :3] / [w * h, h, w * h] + [0.5, 0.002, 0.5]
        f = get(p["indices"]).astype("I")
        image = np.asarray(Image.open(prefix + "_diff_1k.jpg").convert("RGBA")).copy()
        if leaf:
            filename = name + ("_alpha_1k.png" if "shrub" in name else "_leaves_alpha_1k.png")
            mask = np.asarray(Image.open(filename))
            assert mask.shape[:2] == (1024, 1024)
            image[:, :, 3] = mask[:, :, 0] if mask.ndim == 3 else mask // 257
            lib.irradiance(ptr(a), len(a))
        assert image.shape == (1024, 1024, 4) and f.max() < len(a) and f.size % 3 == 0
        lib.project(dim, ptr(pixels), ptr(depths), ptr(a), ptr(f), f.size // 3, ptr(image), int(leaf))
        print(name, prefix, f.size // 3, flush=True)
    # Store a compact relief mesh on a regular 8x8 grid for each slice.
    grid = []
    for m in range(3):
        for i in range(4):
            z = depths[i * dim : (i + 1) * dim, m * dim : (m + 1) * dim]
            for j in range(9):
                for k in range(9):
                    a = z[
                        max(0, (j - 1) * dim // 8) : (j + 1) * dim // 8,
                        max(0, (k - 1) * dim // 8) : (k + 1) * dim // 8,
                    ]
                    a = a[a >= 0]
                    grid.append(round(np.clip(a.mean() * 254, 1, 254)) if len(a) else 0)
    tex = Image.fromarray(pixels).resize((4 * size, 4 * size), Image.Resampling.LANCZOS)
    alpha = tex.getchannel("A").point(lambda x: min(255, round(x * 1.65)))
    tex.putalpha(alpha)
    return dict(width=w, relief=base64.b64encode(bytes(grid)).decode(), src=encode(tex))


if __name__ == "__main__":
    source = Path(__file__).resolve().parent
    destination = source.parent / "src/data/canopy.json"
    os.chdir(sys.argv[1])
    with tempfile.TemporaryDirectory() as work:
        binary = Path(work) / "canopy.so"
        subprocess.run(
            [
                "c++",
                "-O3",
                "-std=c++17",
                "-shared",
                "-fPIC",
                str(source / "canopy.cpp"),
                "-o",
                str(binary),
            ],
            check=True,
        )
        raster = ct.CDLL(str(binary))
        raster.project.restype = raster.irradiance.restype = None
        result = [
            bake("jacaranda_tree", 19.52, 1.36, 480, raster),
            bake("tree_small_02", 4.6, 1.32, 448, raster),
            bake("shrub_03", 0.415, 0.8, 224, raster),
        ]
        destination.write_text(json.dumps(result, separators=(",", ":")) + "\n")
