"""Audit embedded images and UVs. Optional first argument is a baseline git revision."""
import io,json,struct,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image

def decode(b):
    magic,v,total,n=struct.unpack_from('<4sIII',b)
    assert magic==b'glTF' and v==2 and total==len(b)
    j=json.loads(b[20:20+n])
    def view(i):
        d=j['bufferViews'][i]
        off=28+n+d.get('byteOffset',0)
        return b[off:off+d['byteLength']]
    def acc(i):
        a=j['accessors'][i]
        return np.frombuffer(view(a['bufferView']),{5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']],offset=a.get('byteOffset',0)).reshape(a['count'],-1)
    parts=[]
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            idx=acc(p['indices']).ravel()
            parts.append({k:acc(v)[idx] for k,v in p['attributes'].items()})
    return j,view,parts

files=list(Path('gothic').glob('G*.glb'))+list(Path('life04').glob('C*.glb'))
assert len(files)==60
count=0
for f in files:
    j,view,parts=decode(f.read_bytes())
    for m in j['materials']:
        t=m['pbrMetallicRoughness']['baseColorTexture']['index']
        im=j['images'][j['textures'][t]['source']]
        with Image.open(io.BytesIO(view(im['bufferView']))) as pic:
            pic.load()
            assert pic.format=='JPEG' and np.asarray(pic).std()>3
    for p in parts:
        uv=p['TEXCOORD_0']
        assert np.isfinite(uv).all() and np.ptp(uv,axis=0).min()>0,(f,uv)
        count+=1
    if len(sys.argv)>1:
        old,_,before=decode(subprocess.check_output(['git','show',sys.argv[1]+':'+str(f)]))
        assert old['nodes']==j['nodes'] and len(parts)==len(before)
        for a,b in zip(before,parts):
            for k in ('POSITION','NORMAL'):assert np.array_equal(a[k],b[k]),(f,k)
print(len(files),count)
