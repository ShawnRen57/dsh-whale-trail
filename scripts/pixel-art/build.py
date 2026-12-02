"""Bake marine pixel art. Run from the project root with Python, Pillow, NumPy and the project Node toolchain."""
from pathlib import Path
import base64, json, math, re, struct, subprocess, tempfile, sys
from functools import cache
import numpy as np
from PIL import Image
from specimen_inks import paint_specimen, ink_at_size

DEST = Path('src/pixel/art')
scratch = tempfile.TemporaryDirectory(prefix='whale-pixel-')
WORK = Path(scratch.name)
subprocess.run(['node','scripts/pixel-art/heroes.mjs',str(WORK)],check=True)
NAMES = re.findall(r"'([a-z]+)'", (DEST/'album-index.ts').read_text())
SOURCE_ROWS = json.loads(Path('scripts/pixel-art/species.json').read_text())
SOURCE_ROOT=Path('scripts/pixel-art')
PELAGIC=json.loads((SOURCE_ROOT/'pelagic.json').read_text())
MASTER = Image.open('scripts/pixel-art/reef-specimens.webp').convert('RGBA')
SOURCES = {entry[0]:(r,c) for r,row in enumerate(SOURCE_ROWS) for c,entry in enumerate(row) if entry}
TROPICAL = {entry[0] for row in [*SOURCE_ROWS[:2], SOURCE_ROWS[2][:4]] for entry in row if entry}
assert set(SOURCES)==set(NAMES) and len(SOURCES)==len(NAMES)
HEROES = {'bluewhale':(136,58,28,7),'manta':(116,70,30,7),'jellyfish':(44,60,24,1),'sardines':(34,18,16,5)}
HERO_DATA = {name:np.fromfile(WORK/(name+'.rgba'),dtype=np.uint8).reshape(angles,steps,h,w,4)
             for name,(w,h,steps,angles) in HEROES.items()}

def beat_curves(frames):
    # Sample the centerline of each authored side-view pose in its native grid.
    out=[]
    for frame in frames:
        a=frame[:,:,3].astype(float)
        curve=(a*np.arange(a.shape[0])[:,None]).sum(0)/np.maximum(1,a.sum(0))
        xs=np.where(a.sum(0)>0)[0]
        out.append(np.interp(np.linspace(xs[0],xs[-1],64),xs,curve[xs])/a.shape[0])
    curve=np.array(out)
    return curve-curve.mean(0)
HERO_SHIFTS={k:beat_curves(b[-1]) for k,b in HERO_DATA.items()}

# Native grid resolution is chosen by silhouette and on-screen size. The icon sheet can be zoomed without interpolation.
LARGE = set('bluewhale orca whale humpback spermwhale beluga whaleshark hammerhead sawfish oarfish eagleray manta dolphin shipwreck observatory'.split())
SMALL = set('sardines damselfish cleanerwrasse goby cowrie sanddollar starfish shrimp'.split())
SCHOOL = {'sardines','flyingfish','tuna'}
def trim(image):
    return image.crop(image.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox())

def cut_palette(src,colors):
    # Count only the subject in its individual palette. Transparent margins otherwise take
    # several of the available swatches and turn small coloured stripes into grey noise.
    pixels=np.asarray(src)
    opaque=pixels[:,:,3]>=110
    patch=Image.fromarray(pixels[:,:,:3][opaque].reshape(1,-1,3))
    pal=patch.quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    base=src.convert('RGB').quantize(palette=pal,dither=Image.Dither.NONE).convert('RGBA')
    base.putalpha(Image.fromarray(np.uint8(opaque)*255))
    return trim(base)

# Profile landmarks are hand-registered to the neutral source silhouette, not its padded cell.
# Keep each fish's natural iris location when tiny marks would otherwise quantize into the skin.
EYES={
 'royalgramma':(.85,.46),'firegoby':(.87,.67),'banggai':(.89,.49),'mandarinfish':(.83,.45),
 'neongoby':(.87,.45),'longnosehawk':(.72,.43),'yasha':(.88,.59),'lawnmowerblenny':(.81,.48),
 'chromis':(.88,.51),'anthias':(.89,.45),'pajamacardinal':(.83,.54),'zebradart':(.90,.47),
 'flameangel':(.86,.46),'coralbeauty':(.89,.46),'sixline':(.89,.45),'orchiddottyback':(.89,.44),
 'orangefilefish':(.70,.47),'raccoonbutterfly':(.79,.53),'boxfish':(.77,.54),'pipefish':(.80,.40),
 'pufferfish':(.85,.46),
}
def sharpen_eye(name,art):
    if name in REPAINT or name not in EYES:return art
    colors=np.array(art)
    h,w=colors.shape[:2]
    cx,cy=EYES[name]
    x0,y0=round((w-1)*cx),round((h-1)*cy)
    # Snap to the existing centre of the iris, preserving the original expression.
    rx=max(1,round(w*.032));ry=max(1,round(h*.052))
    candidates=[]
    for y in range(max(1,y0-ry),min(h-1,y0+ry+1)):
        for x in range(max(1,x0-rx),min(w-1,x0+rx+1)):
            if colors[y,x,3] and colors[y-1,x,3] and colors[y+1,x,3]:
                lum=np.dot(colors[y,x,:3],[.24,.60,.16])
                candidates.append((lum+5*(x-x0)**2+5*(y-y0)**2,x,y))
    if candidates:
        _,x,y=min(candidates)
        colors[y,x,:3]=(32,36,59)
        if w>=37 and h>=13 and colors[y+1,x,3]: colors[y+1,x,:3]=(32,36,59)
        if h>=10 and colors[y-1,x,3]: colors[y-1,x,:3]=(255,241,205)
    return Image.fromarray(colors)

REPAINT='clownfish tang butterflyfish damselfish flameangel mandarinfish banggai sixline boxfish royalgramma orchiddottyback coralbeauty'.split()
REPAINT_SHEET=Image.open(SOURCE_ROOT/'reef-livery.webp').convert('RGBA')
SCALY=set('clownfish tang damselfish butterflyfish royalgramma banggai mandarinfish chromis anthias pajamacardinal flameangel coralbeauty raccoonbutterfly coelacanth'.split())
STILL=set('kelp shell coral anemone starfish lighthouse reef seafan shipwreck vent observatory cowrie giantclam sanddollar amphora tubeworm blackcoral'.split())

@cache
def painted_reef(name):
    if name in REPAINT:
        r,c=divmod(REPAINT.index(name),4)
        source=trim(REPAINT_SHEET.crop((224*c,166*r,224*(c+1),166*(r+1))))
        return paint_specimen(source)
    r,c=SOURCES[name]
    image=trim(MASTER.crop((c*174,r*128,(c+1)*174,(r+1)*128)))
    return paint_specimen(image,flanks=name in SCALY)

def neutral(name):
    if name in PELAGIC:
        src=Image.open(SOURCE_ROOT/'pelagic'/(name+'-side.webp')).convert('RGBA')
        w=PELAGIC[name]
        src.thumbnail((w,math.ceil(w*1.2)),Image.Resampling.LANCZOS)
        return cut_palette(src,32 if w>=250 else 26)
    if name not in STILL:
        target=(91,67) if name in SMALL or name in TROPICAL else (108,82)
        return sharpen_eye(name,ink_at_size(painted_reef(name),target,32))
    r,c=SOURCES[name]
    src=trim(MASTER.crop((c*174,r*128,(c+1)*174,(r+1)*128)))
    target=(120,76) if name in LARGE else (64,54) if name in SMALL or name in TROPICAL else (83,65)
    src.thumbnail(target,Image.Resampling.LANCZOS)
    return sharpen_eye(name,cut_palette(src,16 if name in LARGE else 14))

def centered(image,size):
    canvas=Image.new('RGBA',size)
    canvas.alpha_composite(image,((size[0]-image.width)//2,(size[1]-image.height)//2))
    return canvas

BASE={k:neutral(k) for k in NAMES}
def gallery():
    book=Image.new('RGBA',(3600,256*math.ceil(len(NAMES)/10)))
    for n,k in enumerate(NAMES):
        a=BASE[k]
        if k not in STILL and k not in PELAGIC:
            a=sharpen_eye(k,ink_at_size(painted_reef(k),(167,118),40))
        if k in SCHOOL:
            sw,sh=a.size
            school=Image.new('RGBA',(int(sw*1.96),int(sh*2.2)))
            for s,x,y in [(.55,.12,.07),(.62,.73,0),(.66,.02,1.12),(.72,.64,1.37),(1,.88,.57)]:
                f=a.resize((round(sw*s),round(sh*s)),Image.Resampling.NEAREST)
                school.alpha_composite(f,(int(x*sw),int(y*sh)))
            a=trim(school)
        if k in PELAGIC or k not in STILL:
            scale=min(304/a.width,216/a.height)
            portrait=a.resize((round(a.width*scale),round(a.height*scale)),Image.Resampling.NEAREST)
            cell=centered(portrait,(360,256))
        else:
            # Preserve all earlier small silhouettes and their exact registration on the doubled sheet.
            scale=min(152/a.width,108/a.height)
            portrait=a.resize((round(a.width*scale),round(a.height*scale)),Image.Resampling.NEAREST)
            cell=centered(portrait,(180,128)).resize((360,256),Image.Resampling.NEAREST)
        book.alpha_composite(cell,(n%10*360,n//10*256))
    book.save(DEST/'album.webp',lossless=True,method=6)
gallery()
if '--album-only' in sys.argv: sys.exit()
# Actual in-water sizes are smaller than close inspection in the index. Retain large body
# contours while keeping the full collection's decoded sprite texture footprint bounded.
for kind,rest in BASE.items():
    if kind not in PELAGIC:
        ratio=.92 if kind in LARGE else .88
        BASE[kind]=sharpen_eye(kind,rest.resize((round(rest.width*ratio),round(rest.height*ratio)),Image.Resampling.NEAREST))

# These rigs are local anatomy, independent of the tank's routes/steering. The pose is authored
# in normalized rest-space. Positive u points towards the snout, v increases towards the bed.
RIGS={}
def family(rig,names):
    for k in names.split(): RIGS[k]=rig
family('flukes','bluewhale whale dolphin humpback orca spermwhale beluga')
family('cruise','hammerhead whaleshark tuna sawfish barracuda lanternfish coelacanth')
family('scull','sardines clownfish tang goby cleanerwrasse butterflyfish damselfish pufferfish')
family('driftfin','banggai pajamacardinal firegoby mandarinfish')
family('reefdash','royalgramma cleanerwrasse neongoby chromis anthias zebradart sixline orchiddottyback')
family('perch','longnosehawk yasha lawnmowerblenny')
family('tallfin','flameangel coralbeauty raccoonbutterfly orangefilefish')
family('rigid','boxfish pipefish')
family('pulse','jellyfish')
family('lionsail','lionfish')
family('wings','manta ray eagleray')
family('paired','moonfish sunfish')
family('paddles','turtle flyingfish')
family('coil','moray oarfish')
family('arms','octopus')
family('cuttle','cuttlefish squid nautilus')
family('hinge','shell giantclam')
family('garden','kelp gardeneel anemone tubeworm seafan blackcoral coral')
family('crawl','shrimp hermitcrab')
family('upright','seahorse')
family('bed','sanddollar cowrie reef starfish')
family('relic','shipwreck observatory lighthouse amphora vent')
FROZEN={'sanddollar','cowrie','amphora','starfish','reef'}
FIXED=set('sanddollar cowrie amphora starfish reef shell giantclam kelp gardeneel anemone tubeworm seafan blackcoral coral shipwreck lighthouse observatory vent'.split())
def art_timing(k):
    if k in HEROES:return HEROES[k][2:]
    if k in FROZEN:return 1,1
    if k in FIXED:return (14 if RIGS[k] in ('garden','hinge') else 10),1
    if k in ('seahorse','octopus','shrimp','hermitcrab'):return 14,4
    return (16 if k in LARGE else 14),4

def rig(name,u,v,phase):
    group=RIGS[name]
    tail=np.clip((.63-u)/.63,0,1)
    length=np.maximum(0,1-u)
    fin=np.sin(phase-.85*tail)
    delay=np.sin(phase-1.7*tail)
    # dx/dy measure fractions of rest-art width/height.
    dx=np.zeros_like(u);dy=np.zeros_like(v)
    def patch(cx,cy,sx,sy):
        return np.maximum(0,1-((u-cx)/sx)**2-((v-cy)/sy)**2)
    if group=='flukes':
        dy=(.23 if name in ('dolphin','orca') else .20)*tail**1.5*delay
        dx=-.047*tail**1.8*(1-np.cos(phase-.7*tail))
        flipper=patch(.57,.87,.26,.33)
        dy+=flipper*(.075 if name=='humpback' else .055)*np.sin(phase-1.2)
        dx-=flipper*(.085 if name=='humpback' else .045)*np.cos(phase-1.2)
    elif group in ('cruise','scull','lionsail'):
        # Lateral propulsion for fish, much stiffer peduncle in tunas.
        stiff=name in ('tuna','barracuda','sawfish','whaleshark')
        tail=np.clip((.52-u)/.52,0,1) if stiff else tail
        dx=tail**1.35*(.05+.055*np.cos(phase-.8*tail))
        dy=tail**1.25*fin*(.07 if stiff else .12)
        row=patch(.61,.66,.25,.32)
        dx+=row*.071*np.sin(phase-.6);dy+=row*.049*np.cos(phase-.6)
        if name in ('coelacanth','goby'):
            row=patch(.37,.79,.15,.21);dx+=row*.07*np.sin(phase+1.1);dy+=row*.04*np.cos(phase+1.1)
        if group=='lionsail':
            fan=patch(.51,.86,.45,.40);dx+=fan*.10*np.sin(phase-v*.93);dy+=fan*.064*np.cos(phase-.5)
            crown=np.clip((.42-v)/.42,0,1);dx+=crown**2*.045*np.sin(phase-4*u)
    elif group in ('driftfin','reefdash','perch','tallfin','rigid'):
        # Reef fish differing most in *how* they hold station have separate pivots.
        finroot=patch(.56,.63,.22,.31)
        if group=='driftfin':
            dx=.030*tail**2*(1+np.cos(phase-.65*tail))
            dy=.059*tail**1.6*delay
            dx+=.096*finroot*np.sin(phase);dy+=.046*finroot*np.cos(phase)
            pennant=np.clip((.42-v)/.42,0,1)
            dx+=pennant**2*.040*np.sin(phase-1.1*pennant)
        elif group=='reefdash':
            dx=.064*tail**1.45*(1+np.cos(phase-.7*tail));dy=.095*tail**1.45*delay
            dy+=finroot*.035*np.sin(phase+.72)
        elif group=='perch':
            dy=.040*tail**2*delay;dx=.023*tail**2*np.cos(phase)
            foot=patch(.59,.80,.26,.22)
            dx+=foot*.075*np.sin(phase);dy+=foot*.047*np.cos(phase)
        elif group=='tallfin':
            rays=np.clip(np.abs(v-.50)*2,0,1)**2
            dx=.048*rays*np.sin(phase+u*4)+.045*tail**1.7*np.cos(phase-.85*tail)
            dy=.045*tail**1.5*delay
        else:
            # A boxfish and a pipefish both keep an armoured trunk still. Tiny vibrating
            # dorsal and anal rays (or a boxfish's pectorals) provide forward thrust.
            rays=patch(.35,.23,.23,.22)+patch(.34,.81,.22,.19)
            dx=.043*rays*np.sin(phase*2+u*6)+.027*tail**3*np.cos(phase)
            dy=.029*tail**2*np.sin(phase-tail)
            if name=='boxfish':dx+=.079*finroot*np.sin(phase+.7)
    elif group=='pulse':
        pulse=(1+np.sin(phase))*.5
        bell=np.clip((.58-v)/.39,0,1)
        arms=np.clip((v-.41)/.54,0,1)
        dx=-(u-.50)*.19*pulse*bell+arms**1.35*.048*np.sin(phase-2*arms+u*9)
        dy=-.066*pulse*bell+arms*.048*np.cos(phase-1.5*arms)
    elif group=='wings':
        # Whip tail on the left, expanded wing margins beyond the disk's equator.
        tip=np.clip(np.abs(v-.49)/.46,0,1)*np.clip((u-.27)*3,0,1)
        dx=.092*tip**1.5*np.sin(phase-.8*tip)
        dy=.145*tip**1.4*np.sin(phase-.8*tip)*np.where(v<.5,.72,1)
        dy+=np.clip((.45-u)/.45,0,1)**1.3*.102*np.sin(phase-4*(1-u))
    elif group=='paired':
        rays=np.abs(v-.50)*2
        dx=.11*rays**1.7*np.sin(phase-.7*rays+np.where(v>.5,0,2))
        dy=(v-.50)*.11*rays*np.cos(phase)
        dx+=patch(.57,.53,.22,.15)*.052*np.sin(phase-1.3)
    elif group=='paddles':
        tips=np.clip(np.abs(v-.43)/.52,0,1)**1.35
        dx=.11*tips*np.sin(phase-.63*tips)
        dy=.16*tips*np.cos(phase-.9*tips)
        if name=='turtle':dy+=.035*patch(.25,.48,.23,.35)*np.sin(phase+2)
    elif group=='coil':
        # A travelling bend grows behind the head. The ribbon fish carries a second dorsal ripple.
        amp=(.075+.22*length) if name=='moray' else (.044+.23*length)
        dy=amp*np.sin(phase-5.7*length)-.03*np.sin(phase)
        dx=.050*length*np.cos(phase-5.7*length)
        if name=='oarfish':dy+=.036*(1-v)**3*np.sin(phase*2+u*13)
    elif group=='arms':
        arms=np.clip((v-.30)/.64,0,1)
        dx=arms**1.23*.08*np.sin(phase-2.0*arms+7*u)
        dy=arms*.085*np.cos(phase-1.2*arms+6*u)
        dx+=patch(.55,.15,.48,.30)*.015*np.sin(phase+.8)
    elif group=='cuttle':
        if name=='cuttlefish':
            arm=np.clip((u-.58)/.40,0,1)
            dx=arm*.082*np.cos(phase-arm);dy=arm*.116*np.sin(phase-1.4*arm+4*v)
            dy+=.040*(1-arm)*np.sin(3*phase+u*14)*np.clip((v-.6)*3,0,1)
        else:
            # The forward cluster of arms is right of the eye in both new profile drawings.
            # A nautilus keeps the hard shell still; a squid contracts its mantle to jet.
            arm=np.clip((u-.55)/.43,0,1)
            dx=arm*.058*np.cos(phase-1.5*arm)
            dy=arm**1.2*.100*np.sin(phase-1.35*arm+4*v)
            if name=='squid':
                mantle=1-np.clip((u-.24)/.34,0,1)
                dy+=(v-.5)*mantle*.142*np.sin(phase)
                dx+=(u-.56)*mantle*.052*np.sin(phase+.4)
    elif group=='crawl':
        leg=np.clip((v-.48)/.52,0,1)
        dx=.073*leg*np.sin(phase+u*11);dy=-.072*leg*np.maximum(0,np.cos(phase+u*11))
        if name=='shrimp':
            dx+=.043*tail*np.sin(phase);dy+=tail**2*.16*np.cos(phase)
            whisker=np.clip((u-.67)/.33,0,1);dy+=whisker*.080*np.sin(phase+2*u)
        else:
            claw=patch(.77,.59,.23,.29);dx+=.048*claw*np.cos(phase);dy-=.06*claw*np.sin(phase)
    elif group=='garden':
        plant=(1-v)**1.53
        sway={'kelp':.094,'gardeneel':.076,'anemone':.068,'tubeworm':.038,'seafan':.035,'blackcoral':.016,'coral':.007}[name]
        dx=plant*sway*(.7*np.sin(phase-1.3*plant)+.3*np.sin(phase+u*9-plant))
        if name in ('anemone','tubeworm','gardeneel'):
            dy=-plant*.045*np.sin(phase-1.5*plant+u*7)
    elif group=='hinge':
        hinge=(1-v)**1.6
        dy=hinge*(.105 if name=='giantclam' else .062)*(.5+.5*np.cos(phase))
        if name=='giantclam':dy+=.017*hinge*np.sin(phase*2+u*9)
    elif group=='upright':
        tail=np.clip((v-.6)/.4,0,1)
        dx=.068*tail*np.sin(phase-tail);dy=.036*tail*np.cos(phase)
        dx-=patch(.22,.44,.22,.22)*.05*np.sin(phase*2)
    elif name=='vent':
        plume=np.clip((.60-v)/.60,0,1)
        dx=.085*plume*np.sin(phase-3*plume);dy=.034*plume*np.cos(phase-2*plume)
    elif name=='shipwreck':
        sail=patch(.66,.27,.25,.31);dx=.013*sail*np.sin(phase);dy=.009*sail*np.cos(phase-.5)
    if name in HEROES and name!='jellyfish':
        # Transfer the artist-authored beat of the approved first four sprites to the
        # new rest drawings. The 2D curves are read per longitudinal station, so a
        # delayed fluke/wingtip never pulls the head along with it.
        old=HERO_SHIFTS[name]
        sample=round(phase/math.tau*len(old))%len(old)
        shift=np.interp(u,np.linspace(0,1,old.shape[1]),old[sample])
        dy+=shift*(.55 if name=='manta' else .46)
    return dx,dy

def surface(kind):
    src=BASE[kind];w,h=src.size
    # Oversample the same coloured texels for coverage when slender fins are foreshortened.
    grid=2 if kind in PELAGIC else 3
    colors=np.array(src.resize((w*grid,h*grid),Image.Resampling.NEAREST))
    py,px=np.nonzero(colors[:,:,3])
    rgba=colors[py,px]
    xx=(px+.5)/grid;yy=(py+.5)/grid
    return w,h,xx,yy,xx/w,yy/h,rgba

FRONT_ROWS=json.loads(Path('scripts/pixel-art/face-order.json').read_text())
FACES={name:(r,c) for r,row in enumerate(FRONT_ROWS) for c,name in enumerate(row) if name}
FRONT_ART=Image.open('scripts/pixel-art/forward-specimens.webp').convert('RGBA')
@cache
def head_shape(k,width,height,side):
    if k in PELAGIC:
        art=Image.open(SOURCE_ROOT/'pelagic'/(k+'-front.webp')).convert('RGBA')
    else:
        row,col=FACES[k];w0,h0=132,120
        art=trim(FRONT_ART.crop((col*w0,row*h0,(col+1)*w0,(row+1)*h0)))
    proportions={'whaleshark':.70,'hammerhead':.74,'turtle':.89,'ray':.91,'eagleray':.94,'sawfish':.58,
                 'squid':.71,'moonfish':.62,'lionfish':.90,'cuttlefish':.72,'moray':.32}
    if k in TROPICAL or k in ('sardines','cleanerwrasse'):
        proportions[k]=.32 if k in ('pipefish','neongoby','cleanerwrasse','sardines','zebradart') else .55
    w=max(8,round(width*proportions.get(k,.60)*(1-.13*side)))
    h=max(7,min(round(height*1.09),round(w/art.width*art.height)))
    if k not in PELAGIC and k not in STILL: art=paint_specimen(art)
    art=art.resize((w,h),Image.Resampling.LANCZOS);mask=art.getchannel('A').point(lambda p:255 if p>110 else 0)
    art.putalpha(mask);art=cut_palette(art,(30 if width>=250 else 24) if k in PELAGIC else 30);w,h=art.size
    a=np.array(art.resize((w*2,h*2),Image.Resampling.NEAREST));yy,xx=np.where(a[:,:,3]>0);u=(xx+.5)/(w*2);v=(yy+.5)/(h*2)
    return w,h,u,v,a[yy,xx]

def head_on(k,width,height,side,phase):
    w,h,u,v,colors=head_shape(k,width,height,side)
    edge=np.abs(u-.5)*2
    # Fins spread across the frame and row together. The shoulders and eyes remain stable.
    amp=.10 if k in ('ray','eagleray','turtle','humpback','lionfish') else .045
    dy=amp*edge**2.5*np.sin(phase-.9*edge)
    dx=.025*np.sign(u-.5)*edge**1.9*np.cos(phase-.7*edge)
    if k in ('squid','cuttlefish'):
        flex=np.maximum(0,v-.45)*2
        dx+=flex**1.5*.075*np.sin(phase-2*flex+u*7);dy+=flex*.055*np.cos(phase+u*7)
    elif k=='moonfish':
        ray=np.abs(v-.5)*2;dx+=.09*ray**2*np.sin(phase+np.where(v>.5,1.9,0))
    # A little side bias lets the snout lead the near-three-quarter pose.
    dx+=side*.21*(1-edge**2)*(1-(v-.48)**2)
    px=np.floor((u-.5+dx)*w+w*.8).astype(int);py=np.floor((v-.5+dy)*h+h*.8).astype(int)
    out=np.zeros((h*2,w*2,4),np.uint8);out[py,px]=colors
    frame=Image.fromarray(out);x,y,r,b=frame.getbbox()
    return frame.crop((x,y,r,b)),round(x-w*.8),round(y-h*.8)

def turn_profile(u,side):
    # Project ONE painted flank. The scale of a caudal station is smaller than a cheek
    # station. The smooth integral of this local width has strictly positive derivative,
    # so no second cheek or eye can cover the near eye, even at a tight bank.
    trunk=.235+.765*side
    cheek=.76+.24*side
    start,span=.44,.31
    t=np.clip((u-start)/span,0,1)
    integrated=span*(t**3-.5*t**4)+np.maximum(0,u-start-span)
    full=trunk+(cheek-trunk)*(span*.5+1-start-span)
    return trunk*u+(cheek-trunk)*integrated-full*.5

def poses(k):
    width,height=BASE[k].size
    width,height,xx,yy,u,v,rgba=surface(k)
    nsteps,nangles=art_timing(k)
    half=math.ceil(max(width,height)*.84)+6
    for a in range(nangles):
        side=1 if nangles==1 else math.sin(a/(nangles-1)*math.pi/2)
        # A shallow oblique view leaves the near-side eye and colour bands on a single
        # continuously narrowing surface. The silhouettes taper nearest to the caudal tip.
        for f in range(nsteps):
            phase=f/nsteps*math.tau
            if k in FACES and (a==0 or (a==1 and k in ('squid','moonfish','cuttlefish'))):
                # One coherent silhouette at each angle. Disk-shaped and soft-bodied residents
                # use the complete forward artwork slightly skewed through the shallow yaw bin.
                yield head_on(k,width,height,side,phase)
                continue
            dx,dy=rig(k,u,v,phase)
            x=turn_profile(u+dx,side)*width
            cheek=np.clip((u-.51)/.40,0,1)
            y=(yy-height*.5+dy*height)*(1-.035*(1-side)*(1-cheek))
            ox=np.floor(x+half).astype(np.intp);oy=np.floor(y+half).astype(np.intp)
            image=np.zeros((half*2,half*2,4),np.uint8)
            image[oy,ox]=rgba
            out=Image.fromarray(image)
            bx,by,ex,ey=out.getbbox()
            # Local accent through the lighthouse glass and habitat port.
            if k in ('observatory','lighthouse') and nsteps>1:
                im=np.asarray(out).copy()
                ywin=(np.arange(im.shape[0])[:,None]-half)/height
                glass=(im[:,:,0]>120)&(im[:,:,1]>140)&(im[:,:,2]>120)&(im[:,:,3]>200)
                mask=glass&(ywin>(-.36 if k=='lighthouse' else -.22))&(ywin<(-.25 if k=='lighthouse' else .05))
                strength=.13*(.5+.5*math.sin(phase))
                im[mask,:3]=np.clip(im[mask,:3]*(1-strength)+np.array([255,235,174])*strength,0,255)
                out=Image.fromarray(im)
            yield out.crop((bx,by,ex,ey)),bx-half,by-half

def encode_indexed(k, batch, file_index, positions):
    # A full set of high-resolution RGBA pages would quadruple resident memory. One byte
    # per painted texel reproduces the limited palette losslessly, including the clear key.
    # Pack three consecutive indices into opaque RGB WebP for native/offline decoding.
    rgba=[np.asarray(im).copy() for _,im,_,_ in batch]
    for frame in rgba: frame[frame[:,:,3]==0]=0
    words=[frame.view('<u4').ravel() for frame in rgba]
    palette=np.unique(np.concatenate([np.unique(frame) for frame in words]))
    if len(palette)>256:raise ValueError((k,'palette overflow',len(palette)))
    data=bytearray()
    for (i,im,ox,oy),frame in zip(batch,words):
        offset=len(data)
        positions[i]=(offset&65535,offset>>16,im.width,im.height,ox,oy,128+file_index)
        data.extend(np.searchsorted(palette,frame).astype('uint8').tobytes())
    pixels=len(data)
    width=1024
    height=math.ceil(pixels/(3*width))
    data.extend(bytes(width*height*3-pixels))
    image=Image.frombytes('RGB',(width,height),bytes(data))
    # Each index must survive pixel conversion exactly, hence an opaque, unprofiled lossless asset.
    filename = DEST / f'pelagic-{k}.webp'
    image.save(filename, lossless=True, method=4)
    with Image.open(filename) as decoded:
        if decoded.convert('RGB').tobytes() != data:
            raise ValueError(f'{k}: a palette index changed during WebP encoding')
    colours=base64.b64encode(palette.astype('<u4').tobytes()).decode()
    return pixels,colours,max(b[1].width for b in batch),max(b[1].height for b in batch)

def bake():
    # Tight individual rectangles are packed into logical groups. The renderer decodes only
    # pages covering selected exhibits. Sorting by height avoids the transparent overhead of
    # full-cell atlases; metadata also carries the hit/anchor offset through a turn.
    groups=[('open', 'bluewhale manta whale humpback spermwhale orca whaleshark beluga dolphin'),
            ('shelf','eagleray moonfish sunfish barracuda sawfish oarfish ray hammerhead turtle coelacanth tuna flyingfish'),
            ('reef','jellyfish sardines clownfish tang seahorse squid nautilus lanternfish goby cleanerwrasse butterflyfish damselfish pufferfish lionfish moray cuttlefish octopus'),
            ('tropical',' '.join(sorted(TROPICAL))),
            ('benthos','kelp shell coral anemone starfish lighthouse reef seafan shipwreck vent observatory hermitcrab cowrie shrimp giantclam sanddollar gardeneel amphora tubeworm blackcoral')]
    assert {k for _,kinds in groups for k in kinds.split()}==set(NAMES)
    seq={}; files=[];positions=[];indexed=[]
    for group,kinds in groups:
        pending=[]
        for k in kinds.split():
            nsteps,nangles=(HEROES[k][2:]) if k in HEROES else art_timing(k)
            w,h=BASE[k].size
            seq[k]=[len(positions),nsteps,nangles,w,h]
            isolated=[]
            for img,ox,oy in poses(k):
                i=len(positions);positions.append(None)
                (isolated if k in PELAGIC else pending).append((i,img,ox,oy))
            if isolated:
                info=encode_indexed(k,isolated,len(indexed),positions)
                indexed.append((k,*info))
                print(k,w,h,info[0],flush=True)
        ordered=sorted(pending,key=lambda t:-t[1].height)
        ix=0; dense_w=1536
        while ix<len(ordered):
            page=Image.new('RGBA',(dense_w,1536));x=y=rowh=0;pgid=len(files);tag=f'{group}-{pgid}'
            while ix<len(ordered):
                i,img,ox,oy=ordered[ix];w,h=img.size
                if x+w>dense_w:x=0;y+=rowh;rowh=0
                if y+h>1536:break
                page.paste(img,(x,y))
                positions[i]=(x,y,w,h,ox,oy,pgid)
                x+=w;rowh=max(rowh,h);ix+=1
            page=page.crop((0,0,dense_w,y+rowh));f=tag+'.webp';page.save(DEST/f,lossless=True,method=4)
            print(f,page.size,flush=True);files.append(f)
    encoded=b''.join(struct.pack('<HHHHhhB',*r) for r in positions)
    metadata=['// Generated by scripts/pixel-art/build.py. Cell widths and signed anchors are 16-bit.']
    metadata += [f"import page{i} from './{name}';" for i,name in enumerate(files)]
    metadata += [f"import pelagic{i} from './pelagic-{row[0]}.webp';" for i,row in enumerate(indexed)]
    metadata+=['export const bytesPerPose = 13;',
        'export const indexPages = [',
        *[f"  {{kind: '{k}', src: pelagic{i}, length: {length}, palette: '{palette}', maxW: {mw}, maxH: {mh}}},"
          for i,(k,length,palette,mw,mh) in enumerate(indexed)], '];']
    metadata+=['export const posePages = ['+', '.join('page'+str(i) for i in range(len(files)))+'];',
        '// [first pose, phase count, yaw count, side-view silhouette width and height]',
        'export const clips: Record<string, readonly [number,number,number,number,number]> = {']
    metadata += [f'  {k}: '+json.dumps(seq[k])+',' for k in NAMES]
    metadata += ['};',"export const packedCells = '"+base64.b64encode(encoded).decode()+"';"]
    (DEST/'poses.ts').write_text('\n'.join(metadata)+'\n')
    # Only remove obsolete generated pages; backgrounds and other art live in this folder too.
    for group,_ in groups:
        for old in DEST.glob(group+'-[0-9]*.webp'):
            if re.fullmatch(group+r'-[0-9]+\.webp',old.name) and old.name not in files: old.unlink()
    print(len(positions),'trimmed poses',flush=True)
bake()
