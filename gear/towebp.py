"""Shrinks the renders to 640 px WebP and fades the floor shadow out before the picture edge. python towebp.py <renders> <out>"""
import sys,os,glob
from PIL import Image,ImageChops
def fade(s):
    m=Image.new('L',(s,s),255);p=m.load();e=int(s*.24)
    for y in range(s):
        for x in range(s):
            d=min(x,s-1-x,s-1-y);k=min(1,d/e);p[x,y]=int(255*k*k*(3-2*k))
    return m
os.makedirs(sys.argv[2],exist_ok=True)
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    n=os.path.basename(f)[:-4]
    if n in('box','dumbbell','kettlebell'):continue
    i=Image.open(f).convert('RGBA').resize((640,640),Image.LANCZOS);a=i.getchannel('A');solid=a.point(lambda v:255 if v>246 else 0);i.putalpha(Image.composite(a,ImageChops.multiply(a,fade(640)),solid))
    if n in('rings','run'): # the straps hang from above, so let them melt away
        g=Image.linear_gradient('L').resize((640,150));m=Image.new('L',(640,640),255);m.paste(g,(0,0));i.putalpha(ImageChops.multiply(i.getchannel('A'),m))
    o=f'{sys.argv[2]}/{n}.webp';i.save(o,quality=80,method=6,alpha_quality=80);print(n,os.path.getsize(o)//1024,'KB')
