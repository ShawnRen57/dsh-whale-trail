"""Full frontal silhouettes and their foreshortening rigs for the expedition fish.

The source atlas contains painted front views (dorsal, both cheeks, one snout and
paired pectorals). Map related species to that anatomy, then colour their skin
from the registered flank. Several distinctive silhouettes have their own drawing.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
SHEET = Image.open(HERE / 'forward-specimens.webp').convert('RGBA')
ORDER = json.loads((HERE / 'face-order.json').read_text())
CELLS = {kind: (c, r) for r, row in enumerate(ORDER) for c, kind in enumerate(row) if kind}

ANATOMY = {
    'clown':'clownfish', 'goby':'goby', 'tang':'tang', 'blenny':'lawnmowerblenny',
    'wrasse':'sixline', 'bass':'royalgramma', 'dart':'zebradart', 'beak':'butterflyfish',
    'banner':'banggai', 'angel':'flameangel', 'trigger':'orangefilefish',
    'parrot':'coralbeauty', 'anthias':'anthias', 'leaf':'seahorse', 'wing':'flyingfish',
    'eel':'moray', 'box':'boxfish', 'pennant':'banggai', 'needle':'barracuda',
    'ray':'eagleray', 'perch':'longnosehawk', 'disk':'moonfish', 'runner':'tuna',
    'hatchet':'lanternfish', 'taper':'coelacanth',
}
ANATOMY_BY_SPECIES = {
    'rhinopias':'lionfish', 'citrongoby':'mandarinfish', 'draculagoby':'yasha',
    'blackrayshrimpgoby':'yasha', 'pearlyjawfish':'goby', 'bluestripedfangblenny':'neongoby',
    'flamehawk':'longnosehawk', 'orangegrouper':'coelacanth', 'panthergrouper':'coelacanth',
    'flashlightfish':'lanternfish', 'barreleye':'lanternfish', 'soldierfish':'pajamacardinal',
    'squirrelfish':'pajamacardinal', 'glasseye':'pajamacardinal','leopardwrasse':'mandarinfish',
    'scissortaildart':'zebradart', 'purplefirefish':'firegoby', 'baitball':'sardines',
    'bristlemouth':'lanternfish','telescopefish':'lanternfish','bluespotstingray':'ray',
    'scribbledfilefish':'orangefilefish', 'scabbardfish':'oarfish', 'snipeeel':'pipefish',
    'blackdragonfish':'lanternfish', 'johndory':'sunfish', 'stoplightloosejaw':'lanternfish',
}

def bespoke(form):
    """Neutral independent ink studies. Pigment is supplied by the species' flank below."""
    art = Image.new('RGBA', (100, 96))
    d = ImageDraw.Draw(art)
    ink, dark, mid, light, pearl = '#1c2634','#36455c','#8395ad','#b9c8d5','#e8e4cd'
    def plane(points, fill):
        d.polygon(points, fill=fill, outline=ink, width=2)
    def eye(x,y):
        d.ellipse((x-3,y-3,x+3,y+3), fill=ink)
        d.point((x-1,y-1),fill='#fff7e6')
    if form=='betta':
        # Loose halfmoon caudal fan behind the face; independent folds break its symmetry.
        plane([(49,42),(40,19),(33,16),(30,18),(18,11),(19,19),(10,16),(11,23),(4,25),(8,33),(3,37),(9,43),(6,50),(14,53),(11,58),(22,62),(22,68),(33,66),(38,72),(50,59),
               (56,65),(67,67),(69,62),(81,60),(81,54),(91,49),(86,42),(94,35),(87,31),(86,24),(77,24),(75,16),(68,20),(58,15)],'#a184bb')
        for x,y in [(8,28),(12,41),(17,53),(24,59),(25,20),(72,22),(80,29),(86,36),(81,48),(66,59)]:
            d.line([(49,46),((x+49)//2,(y+44)//2-3),(x,y)],fill='#d4a5cc',width=2)
        plane([(45,34),(45,20),(50,7),(55,6),(52,18),(56,26),(53,39)],mid)
        plane([(44,52),(40,66),(36,75),(40,73),(44,70),(48,65)],light)
        plane([(53,53),(57,68),(59,75),(55,73),(51,64)],'#cda7a4')
        plane([(43,30),(50,27),(56,31),(60,39),(58,51),(54,62),(47,65),(42,59),(38,45)],mid)
        d.polygon([(41,46),(49,49),(57,43),(55,54),(50,60),(46,56)],fill=light)
        d.arc((43,46,55,54),7,169,fill=dark,width=2)
        eye(41,40); eye(56,39)
    elif form=='flat':
        # The eyes of an adult flounder both lie on the eyed surface, above its irregular mouth.
        plane([(6,62),(20,49),(37,43),(48,43),(56,36),(64,37),(69,43),(82,43),(93,49),
               (90,58),(75,67),(53,70),(31,71),(16,67),(7,69)],mid)
        d.polygon([(12,63),(33,58),(62,53),(87,46),(82,55),(57,62)],fill=light)
        for x in range(20,76,7): d.line((x,66,x+4,61),fill=dark)
        eye(61,40);eye(70,44);d.line([(64,52),(75,55),(86,51)],fill=dark,width=2)
    elif form=='tripod':
        plane([(50,49),(57,53),(84,82),(87,90),(60,64)],mid)
        plane([(43,49),(39,52),(12,83),(11,89),(37,65)],mid)
        d.line([(50,48),(50,71),(49,88)],fill=dark,width=3)
        plane([(39,36),(43,27),(51,26),(58,34),(61,48),(52,57),(44,54),(37,45)],mid)
        d.polygon([(39,44),(48,48),(59,44),(54,51),(47,52)],fill=light)
        eye(40,37);eye(56,35);d.line([(43,46),(49,48),(55,46)],fill=dark,width=2)
    else:
        # Hydrodynamic shoulder, paired pectorals and single ventral jaw. Billfish have
        # a raised sail and projected rostrum; sharks keep a blunt, smooth snout.
        bill = form=='bill'
        plane([(46,39),(47,22),(52,8 if bill else 17),(56,12 if bill else 25),(54,37)],mid)
        plane([(37,44),(43,51),(28,54),(9,65),(14,57),(28,47)],mid)
        plane([(58,44),(68,46),(88,58),(93,64),(76,59),(55,52)],mid)
        d.line((12,62,36,48),fill=light,width=2);d.line((66,49,89,61),fill=light,width=2)
        plane([(34,42),(39,34),(47,31),(53,31),(61,35),(67,43),(64,50),(60,55),
               (53,59),(45,59),(38,54),(33,48)],mid)
        d.polygon([(35,45),(44,44),(50,47),(59,45),(64,45),(61,51),(54,56),(45,55),(39,51)],fill=pearl)
        d.line([(42,51),(47,53),(53,53),(59,49)],fill=dark,width=2)
        d.line([(39,39),(45,35),(52,34)],fill=light,width=2)
        if bill:
            plane([(46,43),(50,40),(54,43),(51,54),(49,58)],light)
        eye(35,43);eye(63,42)
    return art.crop(art.getbbox())

def skin_pigments(side, form, u, v):
    """Wrap pigment (not a second profile) around the front sculpture. Using the same
    artist's spots, stripes and dominant hue avoids a palette flash during the turn."""
    src=np.asarray(side)
    if form=='betta':
        # Veined caudal lobes surround the skull as the halfmoon fans behind the body.
        x=.83-abs(u-.5)*1.27
        y=.15+.72*v
    else:
        x=.35+.37*u
        y=.22+.54*v
    sx=np.minimum(side.width-1,(x*side.width).astype(int))
    sy=np.minimum(side.height-1,(y*side.height).astype(int))
    # A flat-bodied fish or a narrow eel may not cover the entire sampled rectangle.
    # Pull such a swatch from the nearest occupied point in the same body station.
    for col in np.unique(sx):
        rows=np.where(src[:,col,3]>128)[0]
        if not rows.size:
            continue
        mask=(sx==col)&(src[sy,sx,3]<128)
        if mask.any():
            sy[mask]=rows[abs(rows[:,None]-sy[mask]).argmin(axis=0)]
    return src[sy,sx,:3].astype(float)

def frontal_art(side, entry):
    form, kind = entry['form'], entry['kind']
    if form in ('betta','shark','bill','flat','tripod'):
        art=bespoke(form)
    else:
        name=ANATOMY_BY_SPECIES.get(kind,ANATOMY[form])
        c,r=CELLS[name]
        art=SHEET.crop((c*132,r*120,(c+1)*132,(r+1)*120))
        art=art.crop(art.getchannel('A').point(lambda alpha: 255 if alpha>110 else 0).getbbox())
    span={'eel':.28,'needle':.34,'bill':.67,'shark':.75,'ray':.88,'wing':.81,
          'betta':.80,'leaf':.44,'flat':.73,'tripod':.78,'dart':.43}.get(form,.59)
    width=max(8,round(side.width*span))
    # Keep the dorsal/ventral outline comparable to the side view. Rays seen head-on
    # have little thickness; sailfins, bettas and angelfish keep their tall bodies.
    height=max(6,min(round(side.height*(.76 if form=='ray' else 1.02)),round(width*art.height/art.width)))
    art=art.resize((width,height),Image.Resampling.LANCZOS)
    raw=np.asarray(art).copy()
    rgb=raw[:,:,:3].astype(float); alpha=raw[:,:,3]>110
    lum=rgb@np.array([.24,.58,.18])
    spread=rgb.max(2)-rgb.min(2)
    y,x=np.indices(lum.shape);u=(x+.5)/width;v=(y+.5)/height
    body=skin_pigments(side,form,u,v)
    # The facial midline is painted with the cheek colour, not through-striped with a
    # whole flank: eyes, nostrils and the single lip arc must read at native resolution.
    flank=np.asarray(side)
    face_area=flank[int(side.height*.24):max(2,int(side.height*.77)),int(side.width*.72):]
    near=face_area[face_area[:,:,3]>128,:3]
    near=near[(near.max(axis=1)>60)&(near.min(axis=1)<205)]
    if len(near):
        swatches,freq=np.unique(near,axis=0,return_counts=True)
        base=swatches[freq.argmax()].astype(float)
        face_mark=np.exp(-(((u-.5)/.24)**4+((v-.58)/.34)**4))
        body+=(base-body)*(.76*face_mark[:,:,None])
    middle=np.median(lum[alpha & (lum>45)]) if np.any(alpha & (lum>45)) else 120
    relief=np.clip((lum-middle)/105,-.82,.86)
    painted=body*(1+.87*np.minimum(0,relief[:,:,None]))
    painted+=(250-painted)*.57*np.maximum(0,relief[:,:,None])
    # Eyes and fin rays come from the line drawing. Commonly the artist's deep
    # indigo ink has a luminance of 40–55, above a near-black transparency cutoff.
    dark=np.clip((78-lum)/27,0,1)[:,:,None]
    painted+=(rgb*.64+body*.10-painted)*dark
    glint=(lum>210)&(spread<34)
    painted[glint]=np.maximum(painted[glint],rgb[glint]*.94)
    raw[:,:,:3]=np.uint8(np.clip(painted,0,255))
    raw[:,:,3]=np.uint8(alpha)*255
    return Image.fromarray(raw)

def frontal_surface(side, entry):
    face=frontal_art(side,entry)
    w,h=face.size
    pixels=np.asarray(face.resize((w*3,h*3),Image.Resampling.NEAREST))
    yy,xx=np.nonzero(pixels[:,:,3])
    return w,h,(xx+.5)/(w*3)-.5,(yy+.5)/(h*3)-.5,pixels[yy,xx]

def front_pose(surface, form, phase, side, head_x):
    w,h,u,v,ink=surface
    edge=abs(u)*2
    fin_power=.14 if form in ('ray','wing','betta') else .06
    dy=fin_power*edge**2.5*np.sin(phase-1.4*edge+u*.4)
    dx=.035*u*edge**1.4*np.cos(phase-edge)
    # Project the far side inward and let the rostrum lead rotation. The front plate
    # keeps its connected single mouth while the caudal silhouette emerges behind it.
    far=np.clip((u+.08)/.54,0,1)
    horizontal=u*(1-side*(.25+.90*far))
    nose=side*.31*(1-edge**2)*np.clip(1-1.8*(v-.06)**2,0,1)
    return (horizontal+nose+dx)*w+head_x,(v+dy)*h,ink
