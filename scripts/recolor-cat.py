"""
Recolours the orange cat illustration into a brown tabby.

    python3 scripts/recolor-cat.py art/laptop-cat-sleeping-orange.png public/laptop-cat-sleeping-tabby.png 1.0
    python3 scripts/recolor-cat.py art/laptop-cat-orange.png public/laptop-cat-tabby.png 1.99

The last number is the image width divided by 800 (the size the positions
below were drawn at). Only the cat's orange and cream fur is touched: the
outline, laptop, table and the Zs stay as they are. Needs Pillow and numpy.

Colours: base_dark / base_light / stripe_rgb inside tabbify().
Stripes: irregular and tapered, thickest along the spine and fading toward
the belly. Change SEED for a different pattern.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

SEED = 11


def rgb2hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    d = mx - mn
    dd = np.where(d == 0, 1, d)
    h = np.zeros_like(mx)
    h = np.where(mx == r, ((g - b) / dd) % 6, h)
    h = np.where(mx == g, (b - r) / dd + 2, h)
    h = np.where(mx == b, (r - g) / dd + 4, h)
    h = np.where(d == 0, 0, h) * 60
    s = np.where(mx == 0, 0, d / np.where(mx == 0, 1, mx))
    return h, s, mx


def smooth(x, a, b):  # 0 at a, 1 at b
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise_field(rng, size, sigma):
    """Smooth random field in [-1, 1] (blurred in float, so no stepping)."""
    n = rng.standard_normal((800, 800)).astype(np.float32)
    fy = np.fft.fftfreq(800)[:, None]
    fx = np.fft.fftfreq(800)[None, :]
    gauss = np.exp(-2 * (np.pi ** 2) * (sigma ** 2) * (fx ** 2 + fy ** 2))
    a = np.real(np.fft.ifft2(np.fft.fft2(n) * gauss)).astype(np.float32)
    a = np.clip(a / (a.std() + 1e-6) / 2.5, -1, 1)
    return np.array(Image.fromarray(a).resize(size, Image.BILINEAR))


def blur(arr, radius):
    """Gaussian blur of a 0..1 float array."""
    im = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
    return np.array(im).astype(np.float32) / 255


def hash01(k, salt):
    v = np.sin(k * 12.9898 + salt * 78.233) * 43758.5453
    return v - np.floor(v)


def tapered_stroke(X, Y, pts, w0, w1):
    """Soft stroke along a curve (list of points), width w0 -> w1."""
    pts = np.array(pts, dtype=np.float32)
    # sample the polyline densely
    seg = []
    for i in range(len(pts) - 1):
        for t in np.linspace(0, 1, 12, endpoint=False):
            seg.append(pts[i] * (1 - t) + pts[i + 1] * t)
    seg.append(pts[-1])
    seg = np.array(seg)
    n = len(seg)
    best = np.full(X.shape, 1e9, dtype=np.float32)
    wid = np.zeros(X.shape, dtype=np.float32)
    for i, (px, py) in enumerate(seg):
        d = np.hypot(X - px, Y - py)
        w = w0 + (w1 - w0) * i / (n - 1)
        # distance relative to the local half-width
        rel = d / (w * 0.5)
        upd = rel < best
        best = np.where(upd, rel, best)
    return 1 - smooth(best, 0.55, 1.15)


def tabbify(src, dst, scale):
    rng = np.random.default_rng(SEED)
    im = Image.open(src).convert("RGBA")
    A = np.array(im).astype(np.float32)
    H, W = A.shape[:2]
    rgb = A[..., :3] / 255
    al = A[..., 3] / 255
    h, s, v = rgb2hsv(rgb)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    X = xx / scale
    Y = yy / scale  # coordinates in the 800px design

    # --- which pixels are cat fur (soft mask)
    box = (X >= 352) & (X <= 622) & (Y >= 350) & (Y <= 509) & ~((X < 470) & (Y > 486))
    hue_w = smooth(h, 11, 15) * (1 - smooth(h, 29, 32))
    val_w = smooth(v, 0.42, 0.55)
    sat_w = smooth(s, 0.12, 0.2)
    fur = box * hue_w * val_w * sat_w * al
    cream = smooth(v, 0.88, 0.93) * (1 - smooth(s, 0.30, 0.36))  # light, low-saturation fur
    orange = 1 - cream

    # --- base tabby colours, keeping the original shading
    base_dark = np.array([150, 120, 92]) / 255
    base_light = np.array([186, 156, 122]) / 255
    t = np.clip((0.66 - s) / 0.22, 0, 1)[..., None]
    fur_rgb = base_dark * (1 - t) + base_light * t
    fur_rgb = fur_rgb * (np.clip(v, 0.4, 1)[..., None] / 0.97) ** 0.9
    cream_rgb = np.array([240, 230, 216]) / 255 * np.clip(v, 0.6, 1)[..., None]
    new = fur_rgb * orange[..., None] + cream_rgb * cream[..., None]

    # --- depth below the back, so stripes can taper toward the belly
    furmask = (fur > 0.5) & (X < 530) & (X > 355)
    cols = np.where(furmask.any(0), furmask.argmax(0), -1).astype(np.float32)
    valid = cols >= 0
    ytop = np.full(W, np.nan, dtype=np.float32)
    ytop[valid] = cols[valid] / scale
    idx = np.arange(W)
    ytop = np.interp(idx, idx[valid], ytop[valid]) if valid.any() else np.zeros(W, np.float32)
    ytop = np.convolve(np.pad(ytop, 12, mode="edge"), np.ones(25) / 25, mode="valid")
    depth = Y - ytop[xx.astype(int)]

    n_low = noise_field(rng, (W, H), 22)   # slow wobble
    n_mid = noise_field(rng, (W, H), 9)    # irregular edges
    n_fine = noise_field(rng, (W, H), 2.2) # fur texture

    # --- body + tail: stripes that start thick at the spine and taper away
    P = 25.0
    phase = (X + 0.34 * Y) / P + 0.55 * n_low + 0.10 * np.sin(Y / 17.0)
    k = np.floor(phase)
    frac = phase - k
    width = 0.35 + 0.20 * hash01(k, 1.0)                  # each stripe a different width
    centre = 0.5 + (hash01(k, 2.0) - 0.5) * 0.30
    strength = np.where(hash01(k, 3.0) > 0.86, 0.45, 1.0)  # a few faint, "broken" stripes
    # the tail keeps full-strength rings, so it is not tapered like the flank
    tail = ((X < 478) & (Y > 436)).astype(np.float32)
    tail = blur(tail, 4 * scale)
    eff_depth = np.maximum(depth, 0) * (1 - tail)
    taper = np.clip(1.25 - eff_depth / 135.0, 0, 1)
    half = 0.5 * width * (0.62 + 0.38 * taper) * (1 + 0.10 * n_mid)
    dist = np.abs(frac - centre)
    body_stripe = (1 - smooth(dist, half * 0.70, half * 1.05)) * strength * (0.45 + 0.55 * taper)
    body_stripe *= (X < 528)

    # --- dark line along the back
    back = (1 - smooth(depth, 2, 11)) * smooth(depth, -3, 1) * (X > 372) * (X < 520)
    back_line = 0.35 * back

    # --- front legs / arms: bracelets that wrap across the limb
    limb = ((X >= 500) & (Y >= 444)).astype(np.float32)
    limb = blur(limb, 2 * scale)
    ph2 = (Y - 0.55 * X) / 17.0 + 0.6 * n_low + 0.15 * np.sin(X / 11.0)
    k2 = np.floor(ph2)
    f2 = ph2 - k2
    w2 = 0.26 + 0.18 * hash01(k2, 5.0)
    d2 = np.abs(f2 - 0.5)
    arm = (1 - smooth(d2, w2 * 0.4, w2 * 0.8)) * np.where(hash01(k2, 6.0) > 0.9, 0.4, 1.0)
    stripes = np.maximum(body_stripe * (1 - limb) + arm * limb, back_line)

    # --- face: forehead "M", eye liner and cheek lines (tapered strokes)
    marks = np.zeros_like(X)
    for pts, w0, w1 in [
        ([(526, 400), (528, 408), (529, 417)], 5.0, 1.2),
        ([(537, 399), (538, 409), (538, 419)], 5.5, 1.2),
        ([(548, 400), (547, 408), (545, 416)], 5.0, 1.2),
        ([(514, 431), (505, 434), (497, 440)], 4.2, 1.0),   # from the outer eye corner, back
        ([(517, 439), (508, 444), (500, 452)], 4.2, 1.0),
        ([(572, 424), (577, 428), (579, 435)], 3.6, 1.0),   # right cheek
    ]:
        marks = np.maximum(marks, tapered_stroke(X, Y, pts, w0, w1))
    head = ((X >= 520) & (X <= 606) & (Y >= 380) & (Y <= 456)) | ((X >= 488) & (X < 520) & (Y >= 418))
    stripes = np.where(head, 0, stripes)
    stripes = np.maximum(stripes, marks * 0.95)

    # soften, then colour the stripes (a touch of fur texture in them too)
    sm = Image.fromarray((np.clip(stripes, 0, 1) * 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(0.8 * scale))
    stripes = np.array(sm).astype(np.float32) / 255
    stripe_rgb = np.array([86, 64, 48]) / 255 * (np.clip(v, 0.45, 1)[..., None] / 0.97) ** 0.8
    st = (stripes * orange * 0.93)[..., None]
    new = new * (1 - st) + stripe_rgb * st
    new = new * (1 + 0.025 * n_fine[..., None])  # faint fur texture

    out = rgb * (1 - fur[..., None]) + new * fur[..., None]
    A[..., :3] = np.clip(out, 0, 1) * 255
    Image.fromarray(A.astype(np.uint8), "RGBA").save(dst, optimize=True)


if __name__ == "__main__":
    tabbify(sys.argv[1], sys.argv[2], float(sys.argv[3]))
