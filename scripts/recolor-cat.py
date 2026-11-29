"""
Recolours the orange cat illustration into a brown tabby.

    python3 scripts/recolor-cat.py art/laptop-cat-sleeping-orange.png public/laptop-cat-sleeping-tabby.png 1.0
    python3 scripts/recolor-cat.py art/laptop-cat-orange.png public/laptop-cat-tabby.png 1.99

The last number is the image width divided by 800 (the size the stripe
positions were drawn at). Only the cat's orange and cream fur is touched: the
outline, laptop, table and the Zs stay as they are. Needs Pillow and numpy.
Colours: base_dark / base_light / stripe_rgb inside tabbify().
"""
import sys, numpy as np
from PIL import Image

def rgb2hsv(rgb):
    r,g,b = rgb[...,0],rgb[...,1],rgb[...,2]
    mx = rgb.max(-1); mn = rgb.min(-1); d = mx-mn
    h = np.zeros_like(mx)
    dd = np.where(d==0,1,d)
    h = np.where(mx==r, ((g-b)/dd)%6, h)
    h = np.where(mx==g, (b-r)/dd+2, h)
    h = np.where(mx==b, (r-g)/dd+4, h)
    h = np.where(d==0,0,h)*60
    s = np.where(mx==0,0,d/np.where(mx==0,1,mx))
    return h,s,mx

def smooth(x,a,b):  # 0 at a, 1 at b
    t = np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def tabbify(src, dst, scale):
    im = Image.open(src).convert('RGBA'); A = np.array(im).astype(np.float32)
    H,W = A.shape[:2]
    rgb = A[...,:3]/255; al = A[...,3]/255
    h,s,v = rgb2hsv(rgb)
    yy,xx = np.mgrid[0:H,0:W].astype(np.float32); X = xx/scale; Y = yy/scale   # coordinates in the 800px design
    box = (X>=352)&(X<=622)&(Y>=350)&(Y<=509)&~((X<470)&(Y>486))
    # fur = orange/cream hues, bright enough (not outline), not wood (hue>=33)
    hue_w = smooth(h,11,15) * (1-smooth(h,29,32))
    val_w = smooth(v,0.42,0.55)
    sat_w = smooth(s,0.12,0.2)
    fur = box*hue_w*val_w*sat_w*al
    cream = smooth(v,0.88,0.93)*(1-smooth(s,0.30,0.36))        # light, low-saturation fur
    orange = 1-cream
    # --- tabby colours
    base_dark  = np.array([150,120, 92])/255      # shaded fur
    base_light = np.array([186,156,122])/255      # lit fur
    t = np.clip((0.66-s)/0.22,0,1)[...,None]
    fur_rgb = base_dark*(1-t)+base_light*t
    fur_rgb = fur_rgb * (np.clip(v,0.4,1)[...,None]/0.97)**0.9
    cream_rgb = np.array([240,230,216])/255 * (np.clip(v,0.6,1)[...,None])
    new = fur_rgb*orange[...,None] + cream_rgb*cream[...,None]
    # --- stripes (only on the orange/lit fur, never cream)
    sp = 26*1.0
    # body + tail: slightly slanted, gently wavy bands across the back
    u = X + 0.30*Y + 5*np.sin(Y/11.0)
    body = ((X<528)&(Y<486)).astype(np.float32)
    band = (np.mod(u,sp)<8.5).astype(np.float32)
    # legs/arms (right side, lower): bands across the limb
    limb = ((X>=500)&(Y>=444)).astype(np.float32)
    u2 = Y - 0.55*X + 4*np.sin(X/9.0)
    band2 = (np.mod(u2,19)<6.5).astype(np.float32)
    # head: forehead marks + a cheek stripe
    stripes = band*body*(1-limb) + band2*limb
    head = ((X>=520)&(X<=605)&(Y>=380)&(Y<=452))
    stripes = np.where(head, 0, stripes)
    # forehead "M" ticks and cheek lines, drawn as short slanted bars
    def bar(cx,cy,length,thick,ang):
        dx = (X-cx)*np.cos(ang)+(Y-cy)*np.sin(ang); dy = -(X-cx)*np.sin(ang)+(Y-cy)*np.cos(ang)
        return ((np.abs(dx)<length/2)&(np.abs(dy)<thick/2)).astype(np.float32)
    marks = np.zeros_like(X)
    for cx,cy,L,ang in [(548,402,16,1.45),(560,400,18,1.57),(572,402,16,1.69),   # forehead
                        (593,428,16,0.15),(589,436,15,0.0),                         # cheek
                        (530,436,12,0.2)]:                                          # near ear side
        marks = np.maximum(marks, bar(cx,cy,L,4.5,ang))
    stripes = np.maximum(stripes, marks)
    # soften stripe edges a little
    from PIL import ImageFilter
    sm = Image.fromarray((stripes*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9*scale))
    stripes = np.array(sm).astype(np.float32)/255
    stripe_rgb = np.array([88,66,50])/255 * (np.clip(v,0.45,1)[...,None]/0.97)**0.8
    st = (stripes*orange*0.92)[...,None]
    new = new*(1-st) + stripe_rgb*st
    out = rgb*(1-fur[...,None]) + new*fur[...,None]
    A[...,:3] = np.clip(out,0,1)*255
    Image.fromarray(A.astype(np.uint8),'RGBA').save(dst, optimize=True)

if __name__ == '__main__':
    tabbify(sys.argv[1], sys.argv[2], float(sys.argv[3]))
