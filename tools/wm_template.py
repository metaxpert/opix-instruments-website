#!/usr/bin/env python3
"""Build an exact picture of the OPIX watermark for each catalogue.

The watermark is printed identically on every product page of a catalogue
(odd and even pages differ, like a book). Instruments sit in different places
on each page, so the per-pixel median over many pages is the bare page:
watermark + ruler/tab + white. photo_fix.py whitens any pixel that equals
this picture, which removes the watermark exactly - letters, edges and all -
and leaves an instrument lying over it untouched.

All catalogues share the same watermark position, so one picture per page
size and side is built from pages of every catalogue.

Output: data/wm/<W>x<H>-<odd|even>.png (grey, 200 dpi page raster size).
"""
import os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import pdf_photos as pp


def main():
    pidx, files = pp.load()
    import pymupdf
    os.makedirs(os.path.join(pp.ROOT, "data", "wm"), exist_ok=True)
    codes = sorted({c for c, p in pidx.values()})
    groups = {}                     # (width, height, parity) -> [page arrays]
    per = 8                         # pages per catalogue and side, spread out
    solo = {"DN": 60, "ST": 60}     # catalogues alone in their page size need more
    for code in codes:
        doc = pymupdf.open(files[code])
        for par in (1, 0):
            ps = [p for p in range(1, doc.page_count + 1) if p % 2 == par]
            ps = ps[2:-1] if len(ps) > 6 else ps
            n = solo.get(code, per)
            step = max(1, len(ps) // n)
            for p in ps[::step][:n]:
                pix = doc[p - 1].get_pixmap(dpi=pp.DPI, colorspace=pymupdf.csGRAY)
                a = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy()
                groups.setdefault((pix.width, pix.height, par), []).append(a)
    for (w, h, par), st in groups.items():
        med = np.median(np.stack(st), axis=0).astype(np.uint8)
        name = f"{w}x{h}-{'odd' if par else 'even'}"
        cv2.imwrite(os.path.join(pp.ROOT, "data", "wm", name + ".png"), med)
        print(name, len(st), "pages")


if __name__ == "__main__":
    main()
