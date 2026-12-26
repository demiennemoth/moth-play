"""Generate the four mitred embossed strips with analytic relief and patina."""
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
rng=np.random.default_rng(180)
Y,X=np.indices((768,768),dtype=float)
d=np.minimum.reduce([X,Y,767-X,767-Y])
x=np.where((X<Y)==(X+Y<767),Y,X)
u=(x-96)%144-72
v=d-48
def ridge(a,r):
 return np.sqrt(np.maximum(0,1-(a/r)**2))
h=3+ridge(v,45)*5
for a,r in [(5,4),(12,2),(18,4),(78,4),(84,2),(90,4)]:
 h+=ridge(d-a,r)*4
a=np.abs(u)
for s in (-1,1):
 h+=ridge(v+s*22*np.sin(u*np.pi/72),3.7)*6
 h+=ridge(v+s*16*np.sin(u*np.pi/72),1.6)*3
 for j in range(3):
  f=(a-16-9*j)/17
  h+=ridge((v-s*(12+j*4)-s*f*6)/5,1)*ridge(f,1)*7
h+=ridge(np.hypot(u,v)-14,3)*5+ridge(np.hypot(u,v),10)*12
h+=ridge(np.hypot((x%16)-8,d-24),3)*3
r=np.hypot(np.minimum(X,767-X)-48,np.minimum(Y,767-Y)-48)
theta=np.arctan2(np.minimum(X,767-X)-48,np.minimum(Y,767-Y)-48)
h=np.where(r<43,9+ridge(r-38,4)*9+ridge(r-22-6*np.cos(8*theta),8)*10+ridge(r,14)*15,h)
grain=rng.normal(size=h.shape)
h+=gaussian_filter(grain,1)*1.25
dy,dx=np.gradient(h)
light=np.clip((.46+.56*dx+.64*dy)/np.sqrt(1+dx*dx+dy*dy),0,1)
l=(16+116*light+122*light**8+grain*9+gaussian_filter(grain,6)*140)*np.clip(h/10,.24,1)
rgb=l[:,:,None]*[1.04,1.005,.96]
rgb[(r<11) | ((np.abs(v)+a<10)&(x>95)&(x<672))]*=[1.24,.9,.61]
Image.fromarray(np.uint8(rgb.clip(0,255))).save('engraving/repousse.webp',quality=90)
