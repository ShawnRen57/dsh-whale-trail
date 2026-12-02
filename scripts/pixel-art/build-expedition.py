"""Bake the 99 expedition specimens to offline pixel portraits and registered swim clips.
Run from anywhere with Pillow and NumPy. The existing large-animal HD streams stay independent.
"""
from pathlib import Path
import base64, json, math, struct
import numpy as np
from PIL import Image
from specimen_inks import paint_specimen, ink_at_size
from expedition_fronts import frontal_surface, front_pose

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'src/pixel/art'
fish=json.loads((ROOT/'src/marine-fish.json').read_text())
master=Image.open(Path(__file__).with_name('expedition-specimens.webp')).convert('RGBA')
NEAREST=Image.Resampling.NEAREST
TURN_ANGLES=7
def specimen(i):
    x,y=(i%9)*224,(i//9)*170
    image=master.crop((x,y,x+224,y+170))
    return image.crop(image.getbbox())

def portrait(src, entry):
    if entry['kind']=='baitball':
        dst=Image.new('RGBA',(165,109))
        for j in range(41):
            angle=j*2.39996; r=.16+.83*math.sqrt((j+.5)/41)
            x=82+math.cos(angle)*56*r; y=55+math.sin(angle)*34*r
            size=round(13+8*(.5+.5*math.sin(angle)))
            one=src.resize((size,max(4,round(size*src.height/src.width))),NEAREST)
            if math.sin(angle)>0:one=one.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            one=one.rotate(14*math.cos(angle),NEAREST,expand=True)
            dst.alpha_composite(one,(round(x-one.width*.5),round(y-one.height*.5)))
        return dst
    if entry['kind']=='rayschool':
        dst=Image.new('RGBA',(163,106))
        for j,(x,y,size) in enumerate([(0,18,43),(32,3,46),(54,24,52),(14,53,49),(64,55,59),(94,31,66)]):
            one=src.resize((size,max(4,round(size*src.height/src.width))),NEAREST)
            dst.alpha_composite(one,(x,y))
        return dst
    return src

def angles(image,entry):
    form=entry['form']; w,h=image.size
    grid=2
    arr=np.asarray(image.resize((w*grid,h*grid),NEAREST))
    py,px=np.nonzero(arr[:,:,3]); colors=arr[py,px]
    u=(px+.5)/(grid*w); v=(py+.5)/(grid*h)
    # The head stays stable while the caudal stations gain flex with distance from the peduncle.
    tail=np.maximum(0,(.62-u)/.62);tip=np.abs(v-.5)*2
    muscle={'eel':.21,'taper':.145,'shark':.065,'runner':.062,'bill':.07,'blenny':.064,
            'goby':.056,'box':.035,'ray':.025,'betta':.12,'leaf':.044}.get(form,.093)
    count=20 if form in ('betta','ray','leaf') else 12
    hspan=math.ceil(max(h,w)*.91)+5
    front=frontal_surface(image,entry)
    for yaw in range(TURN_ANGLES):
        side=math.sin(yaw/(TURN_ANGLES-1)*math.pi/2)
        for tick in range(count):
            p=tick/count*math.tau
            delay=np.sin(p-tail*2)
            dx=-.07*tail**1.45*(1-np.cos(p-tail))
            dy=muscle*tail**1.55*delay
            paired=np.maximum(0,1-((u-.61)/.22)**2-((v-.66)/.25)**2)
            dx+=paired*.042*np.cos(p+.35);dy+=paired*.055*np.sin(p+.35)
            if form in ('angel','banner','pennant','beak','box','trigger','betta','wing','disk'):
                sails=tip**1.7*np.maximum(0,1-u**3)
                dy+=sails*.045*np.sin(p-3*u)
                dx+=sails*(.105 if form=='betta' else .055)*np.cos(p-4*u)
            if form in ('ray','wing'):
                dy+=.14*tip**1.8*np.sin(p-2.6*tip)*np.clip((u-.15)*3,0,1)
            if form in ('eel','leaf','taper'):
                dy+=.07*(1-u)**1.6*np.sin(p-6*(1-u))
            if form=='betta':
                skirt=np.minimum(1,tail*1.7)**1.1
                dy+=.045*skirt*np.sin(p*2-tail*4+v*3)
            if yaw < 3:
                head_x=side*.30*w
                xx,yy,inks=front_pose(front,form,p,side,head_x)
                if yaw:
                    # The head plate owns the eyes and mouth at these angles. Draw the
                    # foreshortened caudal/dorsal plane behind it, cropped before the face.
                    rear=u<.65
                    rear_x=(u[rear]+dx[rear]-.70)*w*side+head_x
                    rear_y=(v[rear]-.5+dy[rear])*h*(.76+.24*side)
                    xx=np.concatenate((rear_x,xx));yy=np.concatenate((rear_y,yy))
                    inks=np.concatenate((colors[rear],inks))
            else:
                trunk=.19+.81*side; cheek=.72+.28*side
                uu=u+dx;s=np.clip((uu-.44)/.31,0,1)
                integrated=.31*(s**3-.5*s**4)+np.maximum(0,uu-.75)
                xx=(trunk*uu+(cheek-trunk)*integrated-(trunk+(cheek-trunk)*.405)*.5)*w
                yy=(v-.5+dy)*h; inks=colors
            ox=np.floor(xx+hspan).astype(int);oy=np.floor(yy+hspan).astype(int)
            im=np.zeros((2*hspan,2*hspan,4),dtype=np.uint8);im[oy,ox]=inks
            frame=Image.fromarray(im); l,t,r,b=frame.getbbox()
            yield frame.crop((l,t,r,b)),l-hspan,t-hspan

atlas=Image.new('RGBA',(1800,128*math.ceil(len(fish)/10)))
clips={}; positions=[]; pages=[]; silhouettes={}
for start in range(0,len(fish),9):
    pending=[]
    for i in range(start,min(start+9,len(fish))):
        entry=fish[i]; kind=entry['kind']
        scaled_skin=entry['form'] in ('tang','angel','bass','anthias','parrot','perch','runner','betta')
        source=paint_specimen(specimen(i),flanks=scaled_skin)
        cover=portrait(ink_at_size(source,(166,114),46 if kind=='galaxybetta' else 38),entry)
        # Sample the same pigments and silhouette for the legacy text renderer,
        # including the entire school vignette, into character cells of their real aspect.
        glyph=cover.resize((24,max(3,min(13,round(24*cover.height/cover.width*.53)))),Image.Resampling.LANCZOS)
        ink='@#O*+=~:.'
        silhouettes[kind]='\n'.join(''.join(' ' if a<94 else ink[min(8,int((r*.24+g*.60+b*.16)/256*9))] for r,g,b,a in row).rstrip()
                                      for row in np.asarray(glyph)).strip('\n')
        atlas.alpha_composite(cover,((i%10)*180+(180-cover.width)//2,(i//10)*128+(128-cover.height)//2))
        native=(142,101) if kind=='galaxybetta' else (103,75) if entry['form'] in ('bill','ray','shark','leaf','wing') else (80,60)
        model=ink_at_size(source,native,38 if kind=='galaxybetta' else 30)
        count=20 if entry['form'] in ('betta','ray','leaf') else 12
        clips[kind]=[len(positions),count,TURN_ANGLES,*model.size]
        for frame,x,y in angles(model,entry):
            pending.append((len(positions),frame,x,y));positions.append(None)
    pending.sort(key=lambda t:-t[1].height)
    cursor=0
    while cursor<len(pending):
        page=Image.new('RGBA',(1024,1024));x=y=rh=0;page_id=len(pages)
        while cursor<len(pending):
            idx,im,ox,oy=pending[cursor];w,h=im.size
            if x+w>1024:x=0;y+=rh;rh=0
            if y+h>1024:break
            page.paste(im,(x,y));positions[idx]=(x,y,w,h,ox,oy,32+page_id)
            x+=w;rh=max(rh,h);cursor+=1
        filename=f'expedition-{page_id}.webp'
        page.crop((0,0,1024,y+rh)).save(OUT/filename,lossless=True,method=4)
        pages.append(filename)
atlas.save(OUT/'expedition-album.webp',lossless=True,method=5)
(ROOT/'src/marine-silhouettes.json').write_text(json.dumps(silhouettes,indent=2)+'\n')
meta=['// Generated by scripts/pixel-art/build-expedition.py.',*[f"import page{i} from './{f}';" for i,f in enumerate(pages)],
      'export const expeditionPages = ['+', '.join(f'page{i}' for i in range(len(pages)))+'];',
      'export const expeditionClips: Record<string, readonly [number,number,number,number,number]> = {',
      *[f'  {k}: {v},' for k,v in clips.items()],'};']
data=b''.join(struct.pack('<HHHHhhB',*p) for p in positions)
meta+=["export const expeditionCells = '"+base64.b64encode(data).decode()+"';"]
(OUT/'expedition-poses.ts').write_text('\n'.join(meta)+'\n')
for old in OUT.glob('expedition-[0-9]*.webp'):
    if old.name not in pages: old.unlink()
print(f'{len(fish)} registered expedition exhibits, {len(pages)} actor pages, {len(positions)} poses')
