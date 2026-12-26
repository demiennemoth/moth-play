from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from PIL import Image
import numpy as np
from math import sin,cos,pi
rng=np.random.default_rng(16)
for name,c in [('damask',[29,21,36]),('vellum',[217,195,158]),('pewter',[118,113,120]),('walnut',[60,35,39]),('slate',[48,48,66])]:
 y,x=np.mgrid[:512,:512]*pi/64
 a=rng.normal(size=x.shape)*4
 for s in (8,32,128):
  a+=np.array(Image.fromarray(rng.normal(size=(s,s)).astype('f')).resize((512,512),3))*3
 if name=='damask':a+=2*np.cos(64*x)*np.sin(64*y)+6*(np.cos(x+1.5*np.sin(y))+np.cos(x-1.5*np.sin(y))>1.3)
 if name=='walnut':a+=6*np.sin(x*5+np.sin(y)+a*.13)
 if name=='pewter':a+=rng.normal(size=(512,1))*9
 Image.fromarray(np.clip(a[:,:,None]+c,0,255).astype('uint8')).save('nocturne/'+name+'.webp',quality=93)
defs='<defs><linearGradient id="s" x2=".24" y2="1"><stop stop-color="#716471"/><stop offset=".2" stop-color="#fff3cd"/><stop offset=".41" stop-color="#aaa0a0"/><stop offset=".49" stop-color="#584957"/><stop offset=".66" stop-color="#daccc0"/><stop offset="1" stop-color="#84717a"/></linearGradient><radialGradient id="r" cx=".35" cy=".22" r=".75"><stop stop-color="#ffbf9d"/><stop offset=".24" stop-color="#b93b54"/><stop offset=".75" stop-color="#61122d"/><stop offset="1" stop-color="#210a21"/></radialGradient></defs>'
def save(n,w,h,d):
 open('nocturne/'+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none">{defs}{d}</svg>')
def p(d,f='none',s='#e2cfaf',w=.85):return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
def g(t,d):return f'<g transform="{t}">{d}</g>'
def mirror(d):return d+g('scale(-1 1)',d)
def bead(x,y,r=2,f='url(#s)'):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="#241321" stroke-width=".6"/>'
star=p('M0 -12Q1 -1 7 0Q1 1 0 12Q-1 1 -7 0Q-1 -1 0 -12Z','url(#s)')
wing=p('M3 0Q32 -36 66 -32C68 -22 52 -4 42 -3Q55 6 36 15Q30 29 18 21L11 38Q9 15 3 8Z','#251b2c','url(#s)',3)
for i in range(10):
 wing+=p(f'M4 2Q{18+i} {-i*3} {61-i*2} {-29+i*2.7}Q{32+i} {-i} 4 2','#716273','#eedcc4',.5)
for i in range(6):wing+=p(f'M5 4Q27 {i} {44-i*6} {4+i*3}Z','url(#s)')
wing+=bead(36,-13,7)+bead(36,-13,5,'#301527')+bead(36,-13,2)+p('M1 -6Q9 -31 19 -21Q11 -21 1 -6','url(#s)')
moth=mirror(wing)+p('M0 -9Q10 -4 0 24Q-10 -4 0 -9','url(#s)')+bead(0,-5,5,'url(#r)')
save('moth',144,84,g('translate(72 40)',moth))
font=TTFont('blackletter.ttf');glyphs=font.getGlyphSet()
def title(t):
 x=0;d=''
 for l in t:
  glyph=glyphs[font.getBestCmap()[ord(l)]]
  pen=SVGPathPen(glyphs);glyph.draw(pen)
  d+=g(f'translate({x} 0)',p(pen.getCommands(),'url(#s)','#fff0d6',13));x+=glyph.width
 return g(f'translate({350-x*.057/2} 135) scale(.057 -.057)',d)
vine=p('M0 0C63 15 78 -36 49 -20C32 -7 81 8 118 -16C96 7 56 10 45 -6C25 -31 89 -41 69 -8Q55 12 0 0','url(#s)')
for i in range(8):
 vine+=g(f'translate({i*5} {1-i*i*.12}) rotate({-15-i*3})',p('M0 0Q-3 -11 -14 -12Q-12 -4 0 0','url(#s)')+p('M0 0L-10 -9','none','#473241'))
save('crest',700,216,g('translate(350 42)',moth+mirror(g('translate(85 3) scale(1.7 1)',vine)))+title('Midnight Hollow')+g('translate(350 194)',mirror(g('translate(198 0)',vine)))+'<text x="350" y="194" font-family="serif" text-anchor="middle" fill="#ffe4ba" font-size="31" letter-spacing="9">MOTH DEMIENNE</text>')
corner=''
for j in range(3):
 corner+=g(f'translate({8+j*80} 13) scale(.7 -.55)',vine)
for j in range(3):
 h=[90,45,68][j];x=[44,144,99][j]
 corner+=p(f'M{x} 0v{h}M{x} {h}Q{x+25} {h+5} {x+65} 0')
 for i in range(3,h,5):corner+=bead(x,i,1.8)
 corner+=g(f'translate({x} {h})',star)
corner+=g('translate(28 34) rotate(45) scale(1.6)',vine)
corner+=g('translate(32 34) rotate(-45) scale(.57)',moth)
save('corner',260,260,corner+g('matrix(0 1 1 0 0 0)',corner))
ring=bead(50,50,45,'#180f20')+bead(50,50,40,'url(#s)')+bead(50,50,36,'#251824')
for i in range(40):
 ring+=g(f'translate(50 50) rotate({i*9})',bead(0,41,2.4)+ (p('M-6 39Q-8 47 0 49Q8 47 6 39L0 44Z','url(#s)') if i%2==0 else ''))
save('setting',100,100,ring)
save('seal',100,100,ring+bead(50,50,36,'url(#r)')+g('translate(50 50) scale(.44)',moth))
for name,f in [('plate','#211725'),('ruby','#671e38'),('page','#ddc9aa')]:
 d='M1 50Q26 42 21 21Q46 25 52 7H148L170 2L192 7H288Q294 25 319 21Q314 42 339 50Q314 58 319 79Q294 75 288 93H192L170 98L148 93H52Q46 75 21 79Q26 58 1 50Z'
 save(name,340,100,p(d,f,'url(#s)',4)+g('translate(10 6) scale(.941 .88)',p(d,'none','#9f8069'))+g('translate(170 50)',mirror(g('translate(146 0)',star+bead(0,0,4,'url(#r)'))+g('translate(45 -40) scale(.67 -.5)',vine)+g('translate(45 40) scale(.67 .5)',vine))))
key=mirror(g('translate(0 1) rotate(30)',p('M0 0C-27 -30 -27 19 0 7Q7 7 0 0Z','#241326','url(#s)',3)))+bead(0,0,6,'url(#r)')+p('M-3 9H3V55H15V60H10V63H15V69H-3Z','url(#s)')+bead(0,14,5)+bead(0,48,4)
save('key',50,88,g('translate(25 17)',key))
wax=p('M-9 49V-5Q0 0 9 -5V49Z','url(#s)')+p('M-9 -5Q-4 0 9 -5Q5 29 3 12Q1 -6 -3 6Q-10 15 -9 -5','#ffdfb6')+p('M0 -3V-11','none','#24121a',2)+p('M0 -9Q-14 -12 3 -36Q1 -23 5 -19Q9 -12 0 -9','#f39764')+p('M0 -9Q-6 -15 1 -21Q5 -15 0 -9','#ffefd2')
save('votive',100,140,g('translate(50 42)',wax+mirror(g('translate(0 54) scale(.38 .6)',vine))+bead(0,54,10)+bead(0,54,6,'url(#r)')+g('translate(0 75)',star)))
dust=''.join(f'<circle cx="{rng.integers(400)}" cy="{rng.integers(400)}" r="{rng.uniform(.4,1.5)}" fill="#ffe4ad" opacity="{rng.uniform(.18,.7)}"/>' for i in range(32))
save('pollen',400,400,dust)
