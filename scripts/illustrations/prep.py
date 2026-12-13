import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1], sys.argv[2]
import os; os.makedirs(out, exist_ok=True)
def load(name):
    for ext in ('png','jpg'):
        p=f'{src}/{name}.{ext}'
        if os.path.exists(p): return Image.open(p).convert('RGB')
def runs(mask1d, mingap):
    idx=np.where(mask1d)[0]; groups=[]; start=idx[0]; prev=idx[0]
    for i in idx[1:]:
        if i-prev>mingap: groups.append((start,prev)); start=i
        prev=i
    groups.append((start,prev)); return groups
def cells(ink, rows_expected, cols_expected):
    H,W=ink.shape; s=W/512
    rows=runs(ink.any(1), int(6*s)); assert len(rows)==rows_expected, rows
    res=[]
    for r0,r1 in rows:
        band=ink[r0:r1+1]
        cols=runs(band.any(0), int(10*s)); assert len(cols)==cols_expected, cols
        for c0,c1 in cols:
            sub=band[:,c0:c1+1]; rr=np.where(sub.any(1))[0]
            res.append((c0, r0+rr[0], c1, r0+rr[-1]))
    return res
def cells_by_column(ink, rows_expected, cols_expected):
    # For sheets where parts in one row reach past the next row's top: split columns first, then rows inside each.
    H,W=ink.shape; s=W/512
    cols=runs(ink.any(0), int(10*s)); assert len(cols)==cols_expected, cols
    grid=[]
    for c0,c1 in cols:
        band=ink[:,c0:c1+1]
        rows=runs(band.any(1), int(4*s)); assert len(rows)==rows_expected, rows
        col=[]
        for r0,r1 in rows:
            sub=band[r0:r1+1]; cc=np.where(sub.any(0))[0]
            col.append((c0+cc[0], r0, c0+cc[-1], r1))
        grid.append(col)
    return [grid[c][r] for r in range(rows_expected) for c in range(cols_expected)]
def square(img, box, pad, size, bg):
    x0,y0,x1,y1=box; w=x1-x0+1; h=y1-y0+1; side=int(max(w,h)*(1+2*pad))
    cx=(x0+x1)/2; cy=(y0+y1)/2
    if img.mode=='L': canvas=Image.new('L',(img.width+2*side,img.height+2*side),255)
    else: canvas=Image.new('RGB',(img.width+2*side,img.height+2*side),(255,255,255))
    canvas.paste(img,(side,side)); img=canvas; cx+=side; cy+=side
    crop=img.crop((int(cx-side/2), int(cy-side/2), int(cx-side/2)+side, int(cy-side/2)+side))
    return crop.resize((size,size), Image.LANCZOS)

# Line glyphs: black ink on white, upscaled for tracing.
g=load('glyphs'); gray=np.asarray(g.convert('L'))
names=['censer','church','lamp','gospel','saint','rope','chalice','cross','icon-panel','person']
for name, box in zip(names, cells(gray<128, 2, 5)):
    im=square(g.convert('L'), box, 0.06, 480, 255)
    # Thicken the pen line so it holds at 24px, the size of a tab icon.
    im=im.point(lambda v: 0 if v<140 else 255).filter(ImageFilter.MinFilter(9))
    im.point(lambda v: 0 if v<140 else 255).save(f'{out}/glyph-{name}.png')

# Shield: full, simple (no letters), seal (solid disc, cross cut out).
s=load('shield').convert('L'); a=np.asarray(s)<128
ys,xs=np.where(a); box=(xs.min(),ys.min(),xs.max(),ys.max())
full=square(s, box, 0.02, 1024, 255).point(lambda v: 0 if v<140 else 255)
full.save(f'{out}/shield-full.png')
arr=np.asarray(full)<128; N=arr.shape[0]; c=N//2
# The cross: the black region connected to the centre.
probe=full.copy(); ImageDraw.floodfill(probe,(c,c),128)
cross=np.asarray(probe)==128
yy,xx=np.mgrid[:N,:N]; rr=np.hypot(xx-c,yy-c)
# Inner ring radius: walk out from the centre along a diagonal until ink after the letters' gap.
# Ring radii: radii where nearly every angle is ink.
prof=[]
for r in range(N//2):
    m=(rr>=r)&(rr<r+1)
    prof.append(arr[m].mean() if m.any() else 0)
ringr=[r for r,v in enumerate(prof) if v>0.85 and r>N*0.3]
inner=min(ringr)
simple=arr.copy(); simple[(rr<inner-2)&~cross]=False
Image.fromarray(np.where(simple,0,255).astype('uint8')).save(f'{out}/shield-simple.png')
outer=rr[arr].max()
seal=(rr<=outer)&~cross
Image.fromarray(np.where(seal,0,255).astype('uint8')).save(f'{out}/shield-seal.png')
print('inner ring', inner, 'outer', outer, 'of', N)

# Objects: photos on white, cut out on transparent ground.
def cutouts(sheet, names, rows, cols, size, by_column=False):
    o=load(sheet); ol=np.asarray(o.convert('L')).astype(int)
    for name, box in zip(names, (cells_by_column if by_column else cells)(ol<200, rows, cols)):
        if name is None: continue
        im=square(o, box, 0.04, size, (255,255,255)).convert('RGBA')
        px=np.asarray(im).astype(float)
        # Background and the soft shadow are grey (low saturation) and light; the objects are dark or coloured.
        mx=px[...,:3].max(2); mn=px[...,:3].min(2); sat=mx-mn
        d=np.maximum(255-mx, sat*2.2)
        alpha=np.clip((d-70)/35,0,1)*255
        a=np.asarray(Image.fromarray(alpha.astype('uint8')).filter(ImageFilter.GaussianBlur(0.6))).astype(float)/255
        # Remove the white the cut-out edge picked up: un-mix each edge pixel from the white ground.
        rgb=px[...,:3]; safe=np.maximum(a,0.05)[...,None]
        rgb=np.clip((rgb-(1-safe)*255)/safe,0,255)
        # Then pull the edge in by one pixel so no halo shows on a dark page.
        a=np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.MinFilter(3))).astype(float)/255
        Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA').save(f'{out}/{name}.png')

# The rosary and the prayer rope, part by part, drawn to match the reference photos of a real blue wood rosary and a black wool rope.
cutouts('rosary-parts', ['rosary-blue-bead','rosary-bronze-bead','rosary-angel','rosary-cross','rosary-icon','rosary-cord-knot'], 2, 3, 256, by_column=True)
cutouts('rope-parts', ['rope-knot','rope-bead','rope-cross'], 1, 3, 256)
print('ok')
