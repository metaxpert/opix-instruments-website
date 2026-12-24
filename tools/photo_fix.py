#!/usr/bin/env python3
"""Second-pass product photo cropper (Dec 2026 image audit).

Same row/band logic as tools/pdf_photos.py, plus:
  * removes the flat grey OPIX watermark (value ~209, zero texture) before
    cropping, so photos come out on clean white;
  * finds the instrument with a lighter threshold once the watermark is gone,
    so pale steel ends are no longer cut off;
  * never crosses into the grey section tab on the right page edge.

    ~/.local/opix-ocr/bin/python tools/photo_fix.py --sheet out.png SKU ...   preview only
    ~/.local/opix-ocr/bin/python tools/photo_fix.py SKU ...                    write photos
    ~/.local/opix-ocr/bin/python tools/photo_fix.py --list file.txt            SKUs from a file
"""
import json, os, re, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import pdf_photos as pp

WM = 209


_WM = {}


def wm_page(code, pno, shape):
    """Bare-page picture (watermark) for this page size and side."""
    H, W = shape[:2]
    k = (W, H, pno % 2)
    if k not in _WM:
        f = os.path.join(pp.ROOT, "data", "wm", f"{W}x{H}-{'odd' if pno % 2 else 'even'}.png")
        _WM[k] = cv2.imread(f, 0) if os.path.exists(f) else None
    return _WM[k]


def dewatermark(rgb, tpl):
    """White out every pixel that matches the bare-page picture (watermark,
    its anti-aliased edges, ruler shading). An instrument over the watermark
    differs from it, so it stays. Small matching specks inside steel stay too."""
    if tpl is None or tpl.shape != rgb.shape[:2]:
        return rgb
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.int16)
    t = tpl.astype(np.int16)
    d = np.abs(g - t).astype(np.float32)
    nb = cv2.blur(d, (5, 5))                            # the neighbourhood must match too:
    m = ((t < 250) & (d <= 7) & (nb <= 5)).astype(np.uint8)   # steel only matches pixel by pixel
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= 40
    wm = keep[lab]
    out = rgb.copy(); out[wm] = 255
    # pale anti-aliased fringe left between the watermark and white paper
    g2 = cv2.cvtColor(out, cv2.COLOR_RGB2GRAY)
    for _ in range(2):
        grow = cv2.dilate(wm.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        e = grow & ~wm & (g >= 175) & (np.abs(g - t) <= 16)
        wm |= e
    # steel that happens to match the watermark tone leaves small gaps in the
    # instrument: give back erased pixels that sit inside a narrow gap of ink
    ink0 = ((g < 235) & ~wm).astype(np.uint8)
    gap = cv2.morphologyEx(ink0, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)).astype(bool) & wm
    wm &= ~gap
    out[wm] = 255
    # thin straight leftovers: 1-3 px lines on white with nothing else around
    g2 = cv2.cvtColor(out, cv2.COLOR_RGB2GRAY)
    ink = (g2 < 235).astype(np.uint8)
    body = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))       # anything thicker than ~4 px
    near = cv2.dilate(body, np.ones((15, 15), np.uint8)).astype(bool)
    thin = ink.astype(bool) & ~near & (t < 250) & (np.abs(g - t) <= 30)
    out[thin] = 255
    return out


def crop_obj(region, thr=232, min_area=400):
    g = cv2.cvtColor(region, cv2.COLOR_RGB2GRAY)
    raw = (g < thr).astype(np.uint8) * 255
    mask = cv2.morphologyEx(raw, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    grow = cv2.dilate(mask, np.ones((11, 11), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(grow, 8)
    ink = np.bincount(lab.ravel(), weights=(g < 175).ravel().astype(float), minlength=n)
    best = None
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < min_area or max(w, h) < 40 or ink[i] < 150 or ink[i] / a < 0.04:
            continue                                   # a pale leftover block has area but no ink
        score = a * (1 + min(max(w, h) / max(min(w, h), 1), 8) * 0.12)
        if not best or score > best[0]:
            best = (score, (x, y, w, h), i)
    if not best:
        return None
    (x, y, w, h), i = best[1], best[2]
    out = region.copy()
    out[(lab != i) & (lab > 0)] = 255                  # other figures and specks inside the box
    pad = 12
    y0, x0 = max(0, y - pad), max(0, x - pad)
    return out[y0:y + h + pad, x0:x + w + pad]


def band(sku, code, pno, files, grid=False, manual=None):
    img = pp.page_img(code, pno, files)
    H, W = img.shape[:2]
    L = pp.lines(code, pno)
    if manual:
        x0, y0, x1, y1 = manual
        t = wm_page(code, pno, img.shape)
        sl = (slice(int(y0 * H), int(y1 * H)), slice(int(x0 * W), int(x1 * W)))
        return dewatermark(img[sl].copy(), None if t is None or t.shape != (H, W) else t[sl])
    cmp = pp.cmp
    if grid:
        # Dental catalogue: each photo sits above its centred caption
        # (code / Fig. / description). Columns are split half-way between
        # the captions on the same row; the photo runs from the caption
        # above (same column) down to this caption.
        me = next((l for l in L if cmp(sku) == cmp(l[4]) or cmp(l[4]).startswith(cmp(sku))), None)
        if not me:
            return None
        codes = [l for l in L if re.match(r"^786-?\d", l[4].replace(" ", ""))]
        cx = (me[0] + me[2]) / 2
        row = sorted((l[0] + l[2]) / 2 for l in codes if abs(l[1] - me[1]) < 0.035)
        left = [c for c in row if c < cx - 0.02]; right = [c for c in row if c > cx + 0.02]
        fx0 = (left[-1] + cx) / 2 if left else 0.02
        fx1 = (right[0] + cx) / 2 if right else 0.98
        head = max([l[3] for l in L if l[3] < 0.16] or [0.13])
        above = [l[3] for l in L if l[3] < me[1] - 0.004 and l[3] > head
                 and l[2] > fx0 + 0.02 and l[0] < fx1 - 0.02]
        top = int((max(above) if above else head) * H) + 6
        x0, x1 = int(fx0 * W), int(fx1 * W)
        bot = int(me[1] * H) - 4
        if bot - top < 40:
            return None
    else:
        me = next((l for l in L if cmp(sku) in cmp(l[4])), None)
        if not me:
            return None
        gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
        r, lx0, lx1 = layout(gray)
        above = [y for y in r if y < me[1] * H - 4]
        below = [y for y in r if y > me[3] * H + 4]
        top = max((above[-1] + 6) if above else int(0.10 * H), int(0.075 * H))
        bot = (below[0] - 6) if below else int(0.94 * H)
        x0, x1 = lx0 + 6, lx1 - 2
    reg = pp.blank_text(img[top:bot, x0:x1].copy(), L, x0, top, W, H)
    t = wm_page(code, pno, img.shape)
    return dewatermark(reg, None if t is None or t.shape != (H, W) else t[top:bot, x0:x1])


def layout(gray):
    """Separator rules and the content x-range of a page.

    Pages alternate like a book: odd pages have the grey section tab on the
    right, even pages a millimetre ruler on the left. The separator rules
    span exactly the content area, so they give both the rows and the x-range.
    """
    H, W = gray.shape
    dark = gray < 175
    cand = np.where(dark.mean(axis=1) > 0.5)[0]
    runs = []
    for y in cand:
        if y < 0.08 * H:
            continue                                   # banner
        d = np.diff(np.concatenate([[0], dark[y].astype(np.int8), [0]]))
        st, en = np.where(d == 1)[0], np.where(d == -1)[0]
        k = int(np.argmax(en - st))
        if en[k] - st[k] < 0.6 * W:
            continue
        lo, hi = max(y - 5, 0), min(y + 5, H - 1)       # a rule is thin
        if dark[lo, st[k]:en[k]].mean() > 0.3 or dark[hi, st[k]:en[k]].mean() > 0.3:
            continue
        runs.append((int(y), int(st[k]), int(en[k])))
    ys = []
    for y, _, _ in runs:
        if not ys or y - ys[-1] > 4:
            ys.append(y)
    if runs:
        x0 = int(np.median([r[1] for r in runs])); x1 = int(np.median([r[2] for r in runs]))
    else:                                              # no rules: guess from the tab / ruler
        tab = (gray[int(0.15 * H):int(0.3 * H), int(0.88 * W):] < 110).mean() > 0.3
        x0, x1 = (int(0.04 * W), int(0.85 * W)) if tab else (int(0.16 * W), int(0.955 * W))
    return ys, x0, x1


def make(sku, pidx, files):
    at = pidx.get(sku)
    if not at:
        return None, "not in any PDF"
    code, pno = at
    if code == "DN" and sku not in pp.MANUAL:
        c = make_dn(sku, code, pno, files)
        return (pp.finish(c, 800), "ok") if c is not None else (None, "row not found")
    reg = band(sku, code, pno, files, grid=(code == "DN"), manual=pp.MANUAL.get(sku))
    if reg is None:
        return None, "row not found"
    c = reg if sku in pp.MANUAL else crop_obj(reg)
    if c is None:
        return None, "no photo"
    return pp.finish(c, 800), "ok"


def main():
    a = sys.argv[1:]; sheet = None
    if "--sheet" in a:
        i = a.index("--sheet"); sheet = a[i + 1]; del a[i:i + 2]
    if "--list" in a:
        i = a.index("--list"); a = a[:i] + open(a[i + 1]).read().split() + a[i + 2:]
    pidx, files = pp.load()
    dims = json.load(open(pp.DIMS))
    tiles, n = [], 0
    for sku in a:
        c, why = make(sku, pidx, files)
        if c is None:
            print(f"{sku}: {why}"); continue
        if sheet:
            tiles.append((sku, c)); continue
        cv2.imwrite(os.path.join(pp.OUT, sku + ".jpg"), cv2.cvtColor(c, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 86])
        dims[sku] = [int(c.shape[1]), int(c.shape[0])]; n += 1
    if sheet:
        contact(tiles, sheet)
    else:
        json.dump(dict(sorted(dims.items())), open(pp.DIMS, "w"), separators=(",", ":"))
        print(f"{n} photos written")


def contact(tiles, path, cols=4, cw=300, ch=150):
    rows = (len(tiles) + cols - 1) // cols
    S = np.full((rows * (ch + 22), cols * cw, 3), 225, np.uint8)
    for i, (sku, c) in enumerate(tiles):
        r, k = divmod(i, cols); h, w = c.shape[:2]
        s = min((cw - 10) / w, (ch - 10) / h)
        t = cv2.resize(c, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_AREA)
        y, x = r * (ch + 22) + 20, k * cw + 5
        S[y:y + t.shape[0], x:x + t.shape[1]] = t
        cv2.putText(S, sku, (x, y - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (120, 20, 20), 1, cv2.LINE_AA)
    cv2.imwrite(path, cv2.cvtColor(S, cv2.COLOR_RGB2BGR))
    print(f"sheet: {len(tiles)} -> {path}")



# ---------------------------------------------------------------- dental pages
_DNP = {}


def dn_page(code, pno, files):
    """Pictures on a dental grid page and their caption assignment.
    Returns (clean page, {sku: (x0, y0, x1, y1)})."""
    k = (code, pno)
    if k in _DNP:
        return _DNP[k]
    img = pp.page_img(code, pno, files)
    H, W = img.shape[:2]
    L = pp.lines(code, pno)
    t = wm_page(code, pno, img.shape)
    page = dewatermark(img.copy(), t)
    page = pp.blank_text(page, L, 0, 0, W, H, pad=3)
    g = cv2.cvtColor(page, cv2.COLOR_RGB2GRAY)
    ink = (g < 225).astype(np.uint8)
    head = max([l[3] for l in L if l[3] < 0.16] or [0.13])
    ink[: int(head * H) + 4] = 0
    ink[int(0.965 * H):] = 0
    grow = cv2.dilate(cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(grow, 8)
    inkc = np.bincount(lab.ravel(), weights=(g < 175).ravel().astype(float), minlength=n)
    comps = [[int(v) for v in st[i][:4]] for i in range(1, n)
             if st[i][4] > 1500 and inkc[i] > 300 and max(st[i][2], st[i][3]) > 50]
    caps = []
    for l in L:
        m = re.match(r"^(786-?\d+[A-Z]?)", l[4].replace(" ", ""))
        if m:
            caps.append((m.group(1), [l[0] * W, l[1] * H, l[2] * W, l[3] * H]))
    textboxes = [[l[0] * W, l[1] * H, l[2] * W, l[3] * H] for l in L]

    def between(a, b):
        """Is there caption text vertically between boxes a and b (x-overlapping)?"""
        top, bot = (a, b) if a[1] < b[1] else (b, a)
        y0, y1 = top[1] + top[3], bot[1]
        x0, x1 = max(a[0], b[0]), min(a[0] + a[2], b[0] + b[2])
        return any(tb[1] > y0 - 2 and tb[3] < y1 + 2 and tb[2] > x0 and tb[0] < x1 for tb in textboxes)
    # join pieces stacked in one column with no caption between (two-ended tips)
    merged = True
    while merged:
        merged = False
        for i in range(len(comps)):
            for j in range(i + 1, len(comps)):
                a, b = comps[i], comps[j]
                ov = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
                tall = a[3] > 1.8 * a[2] and b[3] > 1.8 * b[2]       # hand-instrument tips only
                if tall and ov > 0.5 * min(a[2], b[2]) and max(a[2], b[2]) < 2.5 * min(a[2], b[2]) and not between(a, b):
                    x0, y0 = min(a[0], b[0]), min(a[1], b[1])
                    x1, y1 = max(a[0] + a[2], b[0] + b[2]), max(a[1] + a[3], b[1] + b[3])
                    comps[i] = [x0, y0, x1 - x0, y1 - y0]; comps.pop(j); merged = True; break
            if merged:
                break
    out = {}
    for sku, (cx0, cy0, cx1, cy1) in caps:
        best = None
        for c in comps:
            x0, y0, x1, y1 = c[0], c[1], c[0] + c[2], c[1] + c[3]
            dx = max(x0 - cx1, cx0 - x1, 0); dy = max(y0 - cy1, cy0 - y1, 0)
            below = y0 > cy1 - 2                       # picture under the caption: less likely
            mid = abs((cx0 + cx1) / 2 - (x0 + x1) / 2) / W
            d = dx + dy * (3 if below else 1) + mid * 200
            if best is None or d < best[0]:
                best = (d, (x0, y0, x1, y1))
        if best:
            out[sku] = best[1]
    _DNP.clear(); _DNP[k] = (page, out)
    return _DNP[k]


def make_dn(sku, code, pno, files):
    page, boxes = dn_page(code, pno, files)
    b = boxes.get(sku) or next((v for k, v in boxes.items() if pp.cmp(k) == pp.cmp(sku)), None)
    if not b:
        return None
    x0, y0, x1, y1 = b
    pad = 10
    c = page[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]
    return c


if __name__ == "__main__":
    main()
