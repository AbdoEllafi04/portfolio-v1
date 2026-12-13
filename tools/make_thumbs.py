#!/usr/bin/env python3
import glob
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "assets", "img", "projects")
OUT = os.path.join(SRC, "thumbs")
WIDTH = 400


def main():
    os.makedirs(OUT, exist_ok=True)
    for path in sorted(glob.glob(os.path.join(SRC, "*"))):
        if not path.lower().endswith((".webp", ".png", ".jpg", ".jpeg")):
            continue
        img = Image.open(path)
        if img.height <= img.width:
            continue
        img = img.convert("RGB").resize((WIDTH, round(img.height * WIDTH / img.width)), Image.LANCZOS)
        name = os.path.splitext(os.path.basename(path))[0] + ".webp"
        out = os.path.join(OUT, name)
        img.save(out, "WEBP", quality=72, method=6)
        print(f"wrote {os.path.relpath(out)} ({os.path.getsize(out) // 1024} KB)")


if __name__ == "__main__":
    main()
