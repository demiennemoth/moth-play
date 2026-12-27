"""Generate periodic materials and the two mobile atlases. Run from repository root."""
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image,ImageDraw,ImageFont
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/damask')
out.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(921)
n=1024
y,x=np.indices((n,n),dtype='f')/n
T=2*np.pi
def noise(w,h=None):
 return map_coordinates(rng.standard_normal((h or w,w)).astype('f'),[y*(h or w),x*w],order=3,mode='grid-wrap')
def clip(a):return np.clip(a,0,1)
def mix(a,b,t):return a+(np.array(b)-a)*clip(t)[...,None]
def byte(a):return np.uint8(np.clip(a,0,255))
def ridge(d,w):return np.exp(-(d/w)**2)
def slope(a,i):return (np.roll(a,-1,i)-np.roll(a,1,i))*.5
grain=noise(492)
cloud=sum(noise(4*2**k)*.67**k for k in range(7))
wear=noise(53)*.5+noise(112)*.3+grain*.25
atlases=[Image.new('RGB',(1152,1152)) for _ in range(2)]
proof=Image.new('RGB',(1128,1284),'#090a0b')
draw=ImageDraw.Draw(proof)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',24)
draw.text((26,20),'MIDNIGHT HOLLOW    /    MOTH DEMIENNE                                     09   ·   MATERIALS',font=font,fill='#d8c6a9')
names=[]
def bake(name,label,c,h,r):
 i=len(names);names.append(name)
 h=gaussian_filter(h,.92,mode='wrap')
 dx,dy=slope(h,1),slope(h,0)
 normal=np.stack([-dx,dy,np.ones_like(x)],2)
 normal/=np.linalg.norm(normal,axis=2,keepdims=True)
 rgb=byte(c+grain[...,None]*4)
 rough=byte(255*clip(r+wear*.04))
 maps=[rgb,byte(127.5*(1+normal)),rough,byte(255*clip(.5+(h-h.mean())/32))]
 for a,k in zip(maps,['color','normalGL','roughness','height']):
  Image.fromarray(a).save(out/(name+'_'+k+'.png'),compress_level=2)
 for atlas,raw in zip(atlases,[rgb,np.dstack((maps[1][:,:,:2],rough))]):
  tile=np.asarray(Image.fromarray(raw).resize((368,368),Image.Resampling.LANCZOS))
  atlas.paste(Image.fromarray(np.pad(tile,((8,8),(8,8),(0,0)),mode='wrap')),(384*(i%3),384*(i//3)))
 pos=(24+368*(i%3),78+400*(i//3))
 shade=.44+.66*np.maximum(0,normal@np.array([-.53,.54,.66]))
 lit=byte(rgb*shade[...,None])
 proof.paste(Image.fromarray(lit).resize((344,344),Image.Resampling.LANCZOS),pos)
 draw.text((pos[0],pos[1]+352),label,font=font,fill='#ebe1d6')
 print(name,flush=True)
# Staggered joints, worn bevels and individual block colours
u=x*4+.014*cloud;v=y*8+.024*cloud
u+=.5*(np.floor(v)%2)
dist=np.minimum((.5-abs(u%1-.5))*256,(.5-abs(v%1-.5))*128)+wear*2.7
edge=clip((dist-1.6)/10)
block=rng.normal(size=(8,4))[np.int32(np.floor(v))%8,np.int32(np.floor(u))%4]
bake('abbey','Кладка аббатства',mix([38,37,42],[125,121,119],.89*edge)+(cloud*10+wear*10+block*9)[...,None],edge*10+wear*1.1+cloud, .81-.08*edge)
u=x*8;v=y*8
q=u+(np.floor(v)%2)*.5
f=abs(q%1-.5)
rim=clip((.5-f)*36)*clip((v%1)*19)
t=rng.normal(size=(8,8))[np.int32(v),np.int32(q)%8]
bake('slate','Сланец кровли',mix([23,23,26],[86,94,115],rim*.83)+(t*10+cloud*6+noise(14,160)*4)[...,None],rim*(6+5*(v%1))+wear*.58,.56+.07*t)
p=y+.018*noise(4,8)+.003*noise(7,48)
ring=np.sin(T*p*93+.64*noise(7,55))
wood=cloud*4+noise(6,87)*12+noise(12,390)*9+ring*8-18*ridge(ring+.72,.24)
bake('walnut','Вощёный орех',[100,61,40]+wood[...,None]*[1,.74,.52],wood*.045+wear*.2,.44+wood*.004)
patina=clip((cloud+wear*.65-.72)*1.3)
metal=mix([168,123,66],[46,84,76],patina)+(wear*12+noise(8,430)*5)[...,None]
bake('brass','Старая латунь',metal,-patina*1.4+wear*.35,.27+patina*.5)
moss=clip(.57*cloud+.36*noise(16)+.34*wear-.36)
rock=mix([92,91,89],[67,85,47],moss)+(12*cloud+16*wear)[...,None]
bake('well','Колодец · мшистый камень',rock,cloud*2+wear*1.8+moss*4,.54+.29*moss)
a=x*4;b=y*4
rev=(np.int32(a+b*0)+np.int32(b))%2==1
u=np.where(rev,a,b)%1;v=np.where(rev,b,a)%1
joint=clip(100*np.minimum(.5-abs(u-.5),(.5-abs((v*4)%1-.5))/4))
oak=np.where(rev,wood,wood.T)+13*np.cos(1.71*np.floor(v*4))
bake('parquet','Дубовый паркет',mix([34,25,24],[126,81,49],joint)+oak[...,None]*[.91,.73,.6],joint*4+oak*.034,.45+.09*rev)
def damask(a,b):
 u=abs((a+.5)%1-.5);v=(b+.5)%1-.5
 branch=.21+.135*np.cos(T*v)
 silk=ridge(u-branch,.014)+.7*ridge(u-branch-.039,.008)
 for i in range(5):
  h=i*.143-.27
  t=u-.14-.12*np.cos(T*h)
  silk+=clip(1-((v-h-t*.64)/.045)**2-(t/.118)**2)*1.7
 for s in (-1,1):
  silk+=ridge(np.hypot(u-.096,v-s*.323)-.062,.012)
 return clip(silk+ridge(u+.68*abs(v)-.149,.013)+ridge(u+.55*abs(v),.065))
weave=np.sin(x*T*240)*np.sin(y*T*242)
d=damask(x*4,y*3)
bake('damask','Шёлк зимнего салона',mix([31,54,56],[156,126,79],d*.94)+(weave*10+cloud*5)[...,None],d*2+weave*.31,.63-.29*d)
fibres=noise(164,16)*12+noise(236,44)*11+cloud*5
bake('wool','Ворс сукна',[122,111,103]+fibres[...,None],fibres*.043,.87+x*0)
a=x*6;b=y*6
lace=clip(.84*damask(a,b)+ridge(abs(a%1-.5)+abs(b%1-.5)-.49,.018))
bake('brocade','Парчовые пелерины',mix([65,41,50],[211,168,101],lace)+(cloud*5+weave*12)[...,None],lace*2.5+.25*wear,.69-.36*lace)
for a,k in zip(atlases,['damask','relief']):a.save('engraving/'+k+'.webp',quality=92,method=5)
proof.save(out/'Midnight-Materials.jpg',quality=95)
