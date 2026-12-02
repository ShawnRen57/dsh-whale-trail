"""Register an eight-subject sheet on individual cells. Input files are the original transparent PNGs."""
from pathlib import Path
import sys,json
import numpy as np
from PIL import Image,ImageFilter

src_dir=Path(sys.argv[1])
kind=sys.argv[2]
rows=json.loads(Path('scripts/pixel-art/'+('species.json' if kind=='plate' else 'face-order.json')).read_text())
count=len(rows)
cw,ch=(174,128) if kind=='plate' else (132,120)
result=Image.new('RGBA',(8*cw,count*ch))
for index in range(count):
    image=Image.open(src_dir/f'{kind}-{index}.png').convert('RGBA')
    rgba=np.asarray(image)
    alpha=rgba[:,:,3]>105
    if np.mean(alpha)>.78:
        # Some generator exports apply faint translucent off-white around the subjects.
        # Restrict that exterior matte; preserve any white body colour inside the outline.
        rgb=rgba[:,:,:3].astype(np.int16)
        pigment=(np.ptp(rgb,axis=2)>21)|(np.mean(rgb,axis=2)<150)
        mask=Image.fromarray(np.uint8(pigment)*255).filter(ImageFilter.MedianFilter(3))
        image.putalpha(mask)
        alpha=np.asarray(mask)>127
    H,W=alpha.shape
    columns = 3 if kind=='face' and index==7 else 4
    def gap(a,center,span):
        lo=max(0,int(center-span));hi=min(len(a),int(center+span))
        return min(range(lo,hi),key=lambda i:(a[i],abs(i-center)))
    mid=gap(alpha.sum(axis=1),H/2,H*.10)
    for r,(top,bot) in enumerate([(0,mid),(mid,H)]):
        hist=alpha[top:bot].sum(axis=0)
        divisions=[0]+[gap(hist,W*c/columns,W*.07) for c in range(1,columns)]+[W]
        for c in range(columns):
            slot=r*columns+c
            if slot>=len(rows[index]) or not rows[index][slot]:continue
            shape=image.crop((divisions[c],top,divisions[c+1],bot))
            # Discard wispy exterior alpha generated outside the silhouette.
            a=shape.getchannel('A');arr=np.asarray(a)
            cropmask=np.uint8(arr>=95)*255
            bbox=Image.fromarray(cropmask).getbbox()
            if not bbox:raise ValueError((kind,index,r,c,'empty cutout'))
            shape=shape.crop(bbox)
            shape.thumbnail((cw-6,ch-6),Image.Resampling.LANCZOS)
            result.alpha_composite(shape,((r*columns+c)*cw+(cw-shape.width)//2,index*ch+(ch-shape.height)//2))
out={'plate':'reef-specimens','face':'forward-specimens'}[kind]
result.save(Path('scripts/pixel-art')/(out+'.webp'),lossless=True,method=5)
print(out,result.size)
