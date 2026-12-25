# trace the 256 px icon into vector shapes: green art, black plate
import subprocess as S,re
from PIL import Image,ImageFilter
import numpy as np
i=Image.open('icon256.png').convert('RGBA'); N=8; big=i.resize((256*N,256*N),Image.LANCZOS)
a=np.asarray(big).astype(int); r,g,b,al=[a[...,k] for k in range(4)]
al2=np.asarray(Image.fromarray(al.astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
green=np.asarray(Image.fromarray(np.clip(g*al/255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
sat=(g-b)>40
G=(green>118)&(np.asarray(Image.fromarray((sat*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))>110)
from scipy import ndimage as nd
P=nd.binary_fill_holes(al2>128)
SP=(green>52)&(np.asarray(Image.fromarray((((g-b)>18)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)))>90)&~nd.binary_dilation(G,iterations=5)&nd.binary_erosion(P,iterations=60)
out={}
for n,m,t in(('g',G,60),('p',P,400),('s',SP,8)):
    Image.fromarray(np.where(m,0,255).astype('uint8')).convert('1').save(f'{n}.pbm'); S.run(['potrace','-s','--flat','-t',str(t),'-a','1.0','-O','0.6','-o',f'{n}.svg',f'{n}.pbm'],check=True)
    s=open(f'{n}.svg').read(); out[n]=(re.search(r'<g transform="([^"]+)"',s)[1],' '.join(re.findall(r' d="([^"]+)"',s)))
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {256*N} {256*N}"><g transform="{out["p"][0]}"><path fill="#050703" d="{out["p"][1]}"/></g><g transform="{out["s"][0]}"><path fill="#7DBB28" fill-opacity=".8" d="{out["s"][1]}"/></g><g transform="{out["g"][0]}"><path fill="#97E031" fill-rule="evenodd" d="{out["g"][1]}"/></g></svg>'
open('goblin.svg','w').write(svg); print(len(svg))
