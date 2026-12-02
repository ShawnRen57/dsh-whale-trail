"""Register eleven right-facing 3×3 specimen plates and the separate halfmoon painting.
Usage: python3 scripts/pixel-art/register-expedition.py <directory with plate-0.png ... plate-10.png> <betta.png>
Only the compact, transparent registered plate is needed for production rebuilds.
"""
from pathlib import Path
import json, sys
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]
fish = json.loads((ROOT/'src/marine-fish.json').read_text())
source, betta = Path(sys.argv[1]), Path(sys.argv[2])
cell_w, cell_h = 224, 170
out = Image.new('RGBA', (cell_w*9, cell_h*11))
for index, entry in enumerate(fish):
    if entry['form'] == 'betta':
        item = Image.open(betta).convert('RGBA')
    else:
        slot=index%9
        im=Image.open(source/f'plate-{index//9}.png').convert('RGBA')
        xs = [round(n*im.width/3) for n in range(4)]
        ys = [round(n*im.height/3) for n in range(4)]
        item=im.crop((xs[slot%3],ys[slot//3],xs[slot%3+1],ys[slot//3+1]))
    # Ignore AI alpha fringes outside the connected silhouette. A four-connected flood
    # fill at thumbnail scale prevents a neighbouring pennant entering a cropped tile.
    mask=item.getchannel('A').point(lambda n:255 if n>=100 else 0)
    thumb=mask.resize((max(1,mask.width//3),max(1,mask.height//3)),Image.Resampling.NEAREST)
    from PIL import ImageDraw
    a=np.asarray(thumb)
    keep=None; size=0
    while a.max()==255:
        y,x=np.argwhere(a==255)[0]
        ImageDraw.floodfill(thumb,(int(x),int(y)),123)
        group=np.asarray(thumb)==123
        if group.sum()>size:
            keep=group.copy();size=group.sum()
        thumb.paste(0, mask=Image.fromarray(group)); a=np.asarray(thumb)
    if keep is None: raise ValueError(entry['kind']+' empty')
    from PIL import ImageFilter
    clip=Image.fromarray(keep).convert('L').resize(item.size,Image.Resampling.NEAREST).filter(ImageFilter.MaxFilter(13))
    item.putalpha(Image.fromarray(np.minimum(np.asarray(mask),np.asarray(clip))))
    item=item.crop(item.getbbox())
    item.thumbnail((cell_w-10,cell_h-10),Image.Resampling.LANCZOS)
    out.alpha_composite(item,((index%9)*cell_w+(cell_w-item.width)//2,(index//9)*cell_h+(cell_h-item.height)//2))
out.save(ROOT/'scripts/pixel-art/expedition-specimens.webp',lossless=True,method=4)
