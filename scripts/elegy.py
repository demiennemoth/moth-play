"""Original nocturnes and material plates for Midnight Hollow. Run from repository root."""
from PIL import Image,ImageDraw
import numpy as np
from random import Random
from math import sin,cos,pi
rng=np.random.default_rng(93)
r=Random(93)
R=r.uniform
def save(pic,name):
 pic.save('engraving/'+name+'.webp',quality=92)
def noise(n):
 return rng.normal(0,1,(n,n))
def field(n,m):
 return np.array(Image.fromarray(noise(m).astype('f')).resize((n,n),Image.Resampling.BICUBIC))
# 10 woven character motifs, split bark, veined stone, hammered pewter, oak, wool, scales
sheet=Image.new('RGB',(1024,1024))
y,x=np.indices((256,256))/256
for i in range(16):
 u=x*2*pi;v=y*2*pi
 f=field(256,12);grain=noise(256)
 def silk(z):return np.cos(z)**12
 scallop=silk(4*v+2*np.cos(5*u))
 grainline=np.cos(29*u+3*np.cos(v)+2*f)
 a,b=(x*5%1-.5),(y*5%1-.5)
 angle=np.arctan2(a,b);rad=np.hypot(a,b)
 motif=[silk(3*u+v)*silk(3*u-v),silk(rad*9)*(.5+.5*np.cos(angle*12)),scallop,silk(3*u)*silk(5*v)+silk(5*u+3*v),silk(7*u+abs(b)*6),silk(4*v+np.abs(a)*4),silk(rad*7+np.cos(angle*5)),silk(4*u)*.6+silk(3*v)*.4,silk(6*u+2*np.sin(3*v)),silk(rad*7+np.cos(angle*3))*silk(angle*3),grainline*.46,-silk(u+v+.35*f),.32*field(256,62),grainline*.32,.24*np.cos(69*u+2*f),scallop][i]
 value=108+f*10+grain*12+motif*88+9*np.sin(107*v+grain*.51)+7*field(256,42)
 tile=np.stack([value*1.07,value,value*.89],axis=-1).clip(0,255).astype('uint8')
 sheet.paste(Image.fromarray(tile),(256*(i%4),256*(i//4)))
save(sheet,'livery')
# Intaglio skyline plates
for j in range(2,14):
 Y,X=np.indices((360,360))
 mx=97 if j%2 else 246
 glow=np.exp(-((X-mx)**2+(Y-83)**2)/8500)
 fog=field(360,7)*5+field(360,22)*3
 sky=14+Y*.23+glow*105+fog
 pic=Image.fromarray(np.stack([sky*.87,sky*.93,sky+11],axis=-1).clip(0,255).astype('uint8'))
 d=ImageDraw.Draw(pic)
 line=d.line;poly=d.polygon;rect=d.rectangle
 def oval(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),c)
 ink='#0b0c12';silver='#aeaaa0';gold='#ffd28a';slate='#343441'
 oval(mx,83,39,39,'#fff2cd')
 for i in range(105):
  x=R(5,355);y=R(3,180);line((x,y,x+1,y+R(1,3)),silver,1)
 def twig(x,y,l,t,n,c):
  X=x+l*sin(t);Y=y-l*cos(t);line((x,y,X,Y),c,max(1,int(l*.095)))
  if n:
   for s in [-1,1]:twig(X,Y,l*R(.55,.89),t+s*R(.1,.69),n-1,c)
 for i in range(23):twig(i*16,265,R(25,62),R(-.2,.2),5,'#373740')
 poly([(0,244),(360,218),(360,360),(0,360)],ink)
 for i in range(620):
  y=R(242,360);x=R(0,360)
  line((x,y,x+R(2,19),y-2),r.choice([slate,'#57504b',ink]),1)
 def window(x,y,w,h):
  poly([(x-w,y),(x-w,y-h*.7),(x,y-h),(x+w,y-h*.7),(x+w,y)],gold,ink)
  line((x,y,x,y-h),ink,2);line((x-w,y-h*.55,x+w,y-h*.55),ink,2)
 def house(x,y,w,h,peak,glass=False):
  t=y-h
  rect((x-w,t,x+w,y),slate,silver,2)
  for m in range(int(h/7)):
   line((x-w,t+m*7,x+w,t+m*7),ink)
   for a in range(int(w/12)):
    xx=x-w+a*24+12*(m%2);line((xx,t+m*7,xx,t+m*7+7),ink)
  poly([(x-w-9,t+2),(x,t-peak),(x+w+9,t+2)],ink,silver,2)
  for a in range(1,10):
   f=a/10;line((x-w*f,t-peak+peak*f,x+w*f,t-peak+peak*f),slate,2)
  line((x,t-peak-19,x,t-peak+5),ink,4)
  line((x-8,t-peak-11,x+8,t-peak-11),ink,3)
  for a in (-.68,0,.68):window(x+a*w,y-6,w*(.28 if glass else .15),h*.81)
  for s in [-1,1]:line((x+s*w,t-23,x+s*w,y),ink,5)
 if j==2:
  for x in (94,180,270):house(x,269,41,85 if x==180 else 59,95 if x==180 else 55)
 elif j==3:
  for x,y,h in [(216,253,93),(94,284,116),(151,299,65),(265,313,78)]:
   rect((x-9,y-h,x+9,y),slate,silver,2);rect((x-29,y-h+20,x+29,y-h+35),slate,silver,2)
   oval(x,y,43,9,ink)
 elif j in (4,13):
  if j==4:house(121,260,55,78,89)
  house(195,273,38,135,90)
  oval(195,163,22,22,ink);oval(195,163,17,17,gold)
  for a in range(8):line((195,163,195+17*sin(a*pi/4),163+17*cos(a*pi/4)),ink,2)
  if j==13:line((194,40,266,45,218,63,194,61),ink,8)
 elif j in (5,12):
  for w in [87,79,67,61]:
   d.arc((180-w,80,180+w,262),180,360,silver,4)
   for s in (-1,1):line((180+s*w,170,180+s*w,280),slate,7)
  if j==5:oval(180,198,51,84,slate);oval(180,198,45,78,'#969699')
  else:poly([(180,116),(210,269),(150,269)],slate,silver,3)
  oval(180,186,10,15,gold)
 elif j==6:
  for x,y,w in [(100,276,39),(225,282,57),(157,304,67),(257,321,33)]:
   poly([(x-w*.25,y),(x,y-w*2),(x+w*.31,y)],silver)
   oval(x,y-w*1.55,w,w*.56,ink);oval(x,y-w*1.48,w*.91,w*.33,gold)
   for a in range(-9,10):line((x,y-w*1.7,x+a*w*.095,y-w*1.24),slate,2)
 elif j in (7,8,9):
  for s in (-1,1):house(180+s*68,258,41,70,42,j==7)
  house(180,282,58,112,75,j==7)
  if j==8:line((132,179,228,179),gold,6)
  if j==9:
   for a in range(11):poly([(70+20*a,205),(90+20*a,205),(80+20*a,237)],gold if a%2 else ink)
 elif j==10:
  house(180,273,48,125,62)
  for a in range(4):
   t=.56+a*pi*.5
   def pt(u,v):return (180+u*cos(t)-v*sin(t),150+u*sin(t)+v*cos(t))
   poly([pt(0,0),pt(118,0),pt(118,23),pt(35,18)],ink,silver,2)
   for m in range(40,119,9):line((pt(m,0),pt(m,20)),silver)
 elif j==11:
  rect((104,218,256,282),slate,silver,3)
  for h in range(228,279,12):line((104,h,256,h),ink,4)
  oval(180,217,76,15,silver);oval(180,217,69,11,ink)
  for x in (120,240):line((x,218,x,140),ink,11)
  poly([(76,144),(180,65),(284,144)],ink,silver,3)
  line((180,144,180,191),silver,2);oval(180,193,12,16,gold)
 for x in [9,350]:twig(x,340,97,.14 if x==9 else -.14,7,ink)
 for m in range(110):twig(R(1,359),360,R(7,28),R(-.65,.65),2,ink)
 for margin in [5,11]:rect((margin,margin,359-margin,359-margin),outline=silver,width=2)
 for x in (12,348):
  for y in (12,348):poly([(x,y-12),(x+9,y),(x,y+12),(x-9,y)],silver)
 save(Image.fromarray((np.array(pic).astype(float)+noise(360)[:,:,None]*6).clip(0,255).astype('uint8')).resize((240,240),Image.Resampling.LANCZOS),'atlas-'+str({3:5,5:9,9:3,2:2,7:7,8:8}.get(j,j)))
# Cast metal key
pic=Image.new('RGB',(420,104),'black');d=ImageDraw.Draw(pic)
for m,c in enumerate([20,99,167,42,8,26,71,26,14]):
 d.rectangle((m,m,419-m,103-m),fill=(c,int(c*.94),int(c*.85)))
for x in (17,402):
 for y in (17,86):
  for n,c in [(7,'black'),(5,'#ac9474'),(3,'#574939')]:d.ellipse((x-n,y-n,x+n,y+n),c)
save(Image.fromarray((np.array(pic)+rng.normal(0,6,(104,420,1))).clip(0,255).astype('uint8')),'keyplate')
