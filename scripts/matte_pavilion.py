"""Clean matte for the hero pavilion render (GrabCut).

    python scripts/matte_pavilion.py <src.png> <out.png> [--preview DIR]

Requires: opencv-python-headless, numpy (use a throwaway venv).

The supplied render has a soft blob alpha with the studio backdrop and floor
reflections baked in. GrabCut is seeded with:
  - definite background: outside a generous hand-traced outline of the model
  - probable foreground: inside the outline
  - definite foreground: bright, low-saturation pixels (white shell + slab)
The original file is not modified. No content is painted or retouched; only
the alpha channel is replaced.
"""
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
preview = sys.argv[sys.argv.index("--preview") + 1] if "--preview" in sys.argv else None

img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
bgr = img[:, :, :3].copy()
H, W = bgr.shape[:2]

# Generous outline around the model, in source pixels (1671 x 941).
OUTLINE = np.array(
    [
        (62, 660), (62, 560), (78, 470), (82, 405), (175, 395), (170, 150),
        (190, 70), (250, 45), (330, 52), (640, 92), (700, 88), (940, 110),
        (1000, 128), (1290, 68), (1390, 70), (1440, 100), (1462, 160),
        (1462, 450), (1515, 455), (1520, 590), (1612, 610), (1618, 700),
        (1560, 760), (900, 930), (780, 930), (110, 735),
    ],
    dtype=np.int32,
)

mask = np.full((H, W), cv2.GC_BGD, np.uint8)
cv2.fillPoly(mask, [OUTLINE], cv2.GC_PR_FGD)

hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
bright = (hsv[:, :, 2] > 205) & (hsv[:, :, 1] < 40)
inside = np.zeros((H, W), np.uint8)
cv2.fillPoly(inside, [OUTLINE], 1)
inside = cv2.erode(inside, np.ones((25, 25), np.uint8))
mask[(bright) & (inside == 1)] = cv2.GC_FGD

# Backdrop-coloured pixels near the outline edge (neutral, dark grey) are
# probably background: helps GrabCut between the left palm and the shell leg.
edge_band = np.zeros((H, W), np.uint8)
cv2.fillPoly(edge_band, [OUTLINE], 1)
edge_band = edge_band & (1 - cv2.erode(edge_band, np.ones((90, 90), np.uint8)))
backdrop = (hsv[:, :, 1] < 45) & (hsv[:, :, 2] < 120)
mask[(edge_band == 1) & backdrop & (mask == cv2.GC_PR_FGD)] = cv2.GC_PR_BGD

bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(bgr, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)

fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# keep the largest component, fill holes
n, labels, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
fg = np.where(labels == largest, 255, 0).astype(np.uint8)
flood = fg.copy()
ff = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(flood, ff, (0, 0), 255)
fg = fg | cv2.bitwise_not(flood)

# light smoothing + 1px feather
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
alpha = cv2.GaussianBlur(fg, (0, 0), 0.9)

rgba = np.dstack([bgr, alpha])
x, y, w, h = cv2.boundingRect(fg)
cv2.imwrite(out, rgba[y : y + h, x : x + w])
print(f"matte {w}x{h} (offset {x},{y}), coverage {fg.mean() / 2.55:.1f}%")

if preview:
    import os

    os.makedirs(preview, exist_ok=True)
    for name, col in (("ivory", (239, 243, 245)), ("deep", (29, 25, 23))):
        a = alpha[..., None] / 255.0
        comp = (bgr * a + np.array(col) * (1 - a)).astype(np.uint8)
        cv2.imwrite(os.path.join(preview, f"matte-on-{name}.jpg"), cv2.resize(comp, (W // 2 + 100, H // 2 + 60)))
    dbg = bgr.copy()
    cv2.polylines(dbg, [OUTLINE], True, (0, 0, 255), 2)
    cv2.imwrite(os.path.join(preview, "outline.jpg"), cv2.resize(dbg, (W // 2 + 100, H // 2 + 60)))
