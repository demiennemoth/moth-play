"""Generate repeatable material maps and self-contained GLBs. Run from repository root."""
import io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image

rng=np.random.default_rng(120)
def noise(n,k):
    a=Image.fromarray(rng.normal(size=(k,k)).astype('f'))
    return np.asarray(a.resize((n,n),Image.Resampling.BICUBIC))

def materials():
    n=128
    y,x=np.indices((n,n))*2*np.pi/n
    fleck=noise(n,n)
    clouds=noise(n,8)
    warp=np.sin(4*x+np.sin(5*y))
    weave=6*np.sin(47*x)*np.sin(46*y)
    knot=np.cos(4*x+warp)+np.cos(4*y)
    grain=25*y+4*np.sin(x+2*np.sin(y))+np.sin(6*x+4*y)
    maps=dict(oak=11*np.sin(grain)+7*np.cos(2*grain)+8*clouds+5*fleck,
              velvet=weave+18*(abs(knot)<.22)+7*clouds+6*fleck,
              linen=2*weave+10*fleck+5*clouds,
              lace=weave+28*(abs(knot)<.45)-19*(abs(knot)>1.3)+4*fleck,
              brass=11*clouds+9*fleck+6*np.sin(57*y),
              enamel=6*clouds+3*fleck+12*np.cos(x+y+warp),
              stone=10*clouds+9*fleck+8*noise(n,35))
    out={}
    for name,v in maps.items():
        data=io.BytesIO()
        Image.fromarray(np.clip(214+v,0,255).astype('uint8')).convert('RGB').save(data,'JPEG',quality=89,optimize=True)
        out[name]=data.getvalue()
    return out

def wall():
    n=1024
    y,x=np.indices((n,n))
    grit=noise(n,n)
    veins=noise(n,48)
    chips=1.6*noise(n,96)+.7*grit
    v=(y+chips+2*np.sin(4*np.pi*x/n))%n
    row=(v//64).astype(int)
    shift=rng.integers(0,128,16)
    u=(x+shift[row]+chips)%n
    col=(u//128).astype(int)
    d=np.minimum.reduce([u%128,128-u%128,v%64,64-v%64])
    level=np.clip((d-1)/5,0,1)
    relief=np.roll(level,2,0)-np.roll(level,-2,0)
    stone=163+rng.normal(0,13,(16,8))[row,col]+10*veins+9*noise(n,12)
    luma=83+(stone-83)*level-33*relief+11*grit+8*noise(n,230)
    Image.fromarray(np.clip(luma,0,255).astype('uint8')).save('engraving/ashlar.jpg',quality=89,optimize=True)

def kind(name):
    for group,words in dict(oak='oak ebony walnut',velvet='velvet',linen='wool linen paper',lace='lace',
                            brass='brass pewter iron metal silver patina',stone='limestone').items():
        if any(w in name.lower() for w in words.split()):return group
    return 'enamel'

def pad(data,c=b'\0'):
    return data+c*(-len(data)%4)

def pack(path,maps):
    b=path.read_bytes()
    size=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+size])
    old=b[28+size:]
    buf=bytearray()
    def view(data,**kw):
        j['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data),**kw))
        buf.extend(pad(data))
        return len(j['bufferViews'])-1
    def read(i):
        a=access[i]
        v=views[a['bufferView']]
        assert 'byteStride' not in v
        return np.frombuffer(old,{5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']],
            a['count']*dict(SCALAR=1,VEC3=3,VEC2=2)[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
    def write(a,t,pos=False):
        rec=dict(bufferView=view(a.tobytes(),target=34963 if t=='SCALAR' else 34962),componentType=5123 if t=='SCALAR' else 5126,count=len(a),type=t)
        if pos:rec.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        j['accessors'].append(rec)
        return len(j['accessors'])-1
    views,access=j['bufferViews'],j['accessors']
    j.update(bufferViews=[],accessors=[],images=[],textures=[])
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            a=p['attributes']
            xyz,norm=read(a['POSITION']),read(a['NORMAL'])
            idx=read(p['indices']).ravel()
            if 'TEXCOORD_0' in a:
                uv=read(a['TEXCOORD_0'])
                tri_uv=uv[idx].reshape(-1,3,2)
                edges=tri_uv[:,1:]-tri_uv[:,:1]
                area=abs(edges[:,0,0]*edges[:,1,1]-edges[:,1,0]*edges[:,0,1])
            if 'TEXCOORD_0' not in a or (area<1e-10).any():
                # Duplicate only vertices shared by faces on different projection planes.
                tri=xyz[idx].reshape(-1,3,3)
                axis=abs(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])).argmax(1)
                keys,new=np.unique(idx.astype(int)*3+axis.repeat(3),return_inverse=True)
                xyz,norm=xyz[keys//3],norm[keys//3]
                uv=np.stack([xyz[:,[2,1]],xyz[:,[0,2]],xyz[:,[0,1]]])[keys%3,np.arange(len(keys))]
                uv*=2 if path.stem.startswith('G') else 4
                idx=new.ravel()
            assert idx.max()<65535 and np.isfinite(uv).all()
            a.update(POSITION=write(xyz,'VEC3',True),NORMAL=write(norm,'VEC3'),TEXCOORD_0=write(uv,'VEC2'))
            p['indices']=write(idx.astype('<u2'),'SCALAR')
    table={}
    for m in j['materials']:
        k=kind(m['name'])
        if k not in table:
            table[k]=len(table)
            j['images'].append(dict(name=k,bufferView=view(maps[k]),mimeType='image/jpeg'))
            j['textures'].append(dict(source=table[k]))
        m['pbrMetallicRoughness']['baseColorTexture']=dict(index=table[k])
    j['buffers'][0]['byteLength']=len(buf)
    header=pad(json.dumps(j,separators=(',',':')).encode(),b' ')
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(buf),len(header),b'JSON')+header+struct.pack('<I4s',len(buf),b'BIN\0')+buf)

if __name__=='__main__':
    maps=materials()
    wall()
    for path in sorted([*Path('gothic').glob('G*.glb'),*Path('life04').glob('C*.glb')]):
        pack(path,maps)
