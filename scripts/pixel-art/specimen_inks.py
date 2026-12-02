"""Colour registration for the hand-painted reef and expedition specimens."""
import numpy as np
from PIL import Image, ImageFilter

def paint_specimen(image, flanks=False):
    # Work on the registered source, before making either the album or swimming model.
    # A coloured lip on the lit edge and an indigo under-edge match the window's water light.
    a=np.asarray(image)
    alpha=a[:,:,3]>=115
    if not alpha.any():return image
    rgb=a[:,:,:3].astype(float)
    lum=rgb @ [.25,.60,.15]
    rows,cols=alpha.shape
    y,x=np.indices(alpha.shape)
    u=(x+.5)/cols
    top=np.argmax(alpha,axis=0)
    bottom=rows-1-np.argmax(alpha[::-1,:],axis=0)
    v=np.clip((y-top)/np.maximum(1,bottom-top),0,1)
    tone=np.clip(lum/255,0,1)
    # The back catches blue daylight; the belly picks up a subtler warm sand reflection.
    shade=(tone**.68-tone)*21
    back=np.clip(1-v/.40,0,1)*(1-.34*u)
    belly=np.clip((v-.55)/.40,0,1)
    rgb+=shade[:,:,None]*[.40,.55,1.55]
    rgb+=back[:,:,None]*[5.2,9.1,11.8]
    rgb+=belly[:,:,None]*[3.6,-1.5,4.9]

    # Ink only the first two colour steps at the silhouette, preserving dark eye, bars and spots.
    mask=Image.fromarray(alpha.astype('uint8')*255)
    pad=np.pad(alpha,1)
    border=alpha & ~(pad[:-2,1:-1] & pad[2:,1:-1] & pad[1:-1,:-2] & pad[1:-1,2:])
    interior=np.asarray(mask.filter(ImageFilter.MinFilter(5)))>0
    rim=(alpha & ~interior) | border
    weight=np.clip((lum-35)/75,.06,1)*alpha
    def neighbourhood(values):
        plane=Image.fromarray(np.uint8(np.clip(values,0,255)))
        return np.asarray(plane.filter(ImageFilter.BoxBlur(2))).astype(float)
    den=np.maximum(1,neighbourhood(weight*255))
    neighbours=np.stack([neighbourhood(rgb[:,:,c]*weight)*255/den for c in range(3)],axis=2)
    line=np.maximum([21,32,54],neighbours*[.53,.52,.64]+[12,11,19])
    dark=rim*np.clip((104-lum)/78,0,1)
    mix=dark*(.33+.38*back)
    rgb=rgb*(1-mix[:,:,None])+line*mix[:,:,None]

    # Fine scales on the cheekward third of selected bony fish. The marks are tiny paired
    # value steps in the existing flank pigment, broken into staggered rows like imbricate scales.
    # Rays, eels, sharks and plainer/special landmark species keep their unpatterned skin.
    if flanks and cols>=68 and rows>=28:
        step=max(5,round(cols*.043)); band=max(5,round(rows*.078))
        row=(y//band); dx=(x+(row%2)*(step//2))%step;dy=y%band
        patch=(u>.37)&(u<.72)&(v>.38)&(v<.72)&interior&(lum>77)&(lum<220)
        patch&=((row+2*(x//step))%5!=0)
        mark=patch & (((dy==1)&(dx==1)) | ((dy==2)&(dx==0)))
        rgb[mark]=rgb[mark]*.84+np.array([213,238,227])*.16
    out=np.zeros_like(a)
    out[:,:,:3]=np.clip(np.round(rgb),0,255)
    out[:,:,3]=alpha*255
    return Image.fromarray(out)

def ink_at_size(painted,size,colors):
    src=painted.copy();src.thumbnail(size,Image.Resampling.LANCZOS)
    rgba=np.asarray(src); solid=rgba[:,:,3]>=115
    pixels=Image.fromarray(rgba[:,:,:3][solid].reshape(1,-1,3))
    palette=pixels.quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    result=src.convert('RGB').quantize(palette=palette,dither=Image.Dither.NONE).convert('RGBA')
    result.putalpha(Image.fromarray(np.uint8(solid)*255))
    return result.crop(result.getchannel('A').getbbox())
