#!/usr/bin/env python3
"""Quita fondo blanco del cursor y genera PNG 32px y 48px con transparencia."""
from PIL import Image
import os

BASE = os.path.join(os.path.dirname(__file__), "..", "public", "images", "cursors")
SRC = os.path.join(BASE, "dragon-hand-cursor.png")


def quitar_fondo(img, umbral=235):
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if r >= umbral and g >= umbral and b >= umbral:
                px[x, y] = (r, g, b, 0)
            elif r >= 200 and g >= 200 and b >= 200:
                dist = max(r, g, b)
                alpha = int(255 * (umbral - dist) / (umbral - 200))
                px[x, y] = (r, g, b, max(0, min(255, alpha)))
    return img


def main():
    src = Image.open(SRC)
    limpia = quitar_fondo(src)
    bbox = limpia.getbbox()
    if bbox:
        limpia = limpia.crop(bbox)
    w, h = limpia.size
    lado = max(w, h)
    cuadrado = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    cuadrado.paste(limpia, ((lado - w) // 2, (lado - h) // 2))
    def escalar_en_lienzo(img, lado, escala=0.94):
        w, h = img.size
        ratio = min((lado * escala) / w, (lado * escala) / h)
        nw, nh = int(w * ratio), int(h * ratio)
        redim = img.resize((nw, nh), Image.Resampling.LANCZOS)
        lienzo = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
        ox = max(0, (lado - nw) // 8)
        oy = max(0, (lado - nh) // 8)
        lienzo.paste(redim, (ox, oy), redim)
        return lienzo

    for tam, nombre in [(48, "dragon-hand-48.png"), (64, "dragon-hand-64.png"), (32, "dragon-hand-32.png")]:
        escalar_en_lienzo(cuadrado, tam).save(os.path.join(BASE, nombre), "PNG", optimize=True)
    print("Cursor actualizado con fondo transparente.")


if __name__ == "__main__":
    main()
