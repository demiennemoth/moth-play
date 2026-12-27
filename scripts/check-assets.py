"""Read every tracked file, validate containers and report duplicate content."""
import ast,collections,hashlib,json,struct,subprocess,xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image,ImageFont
subprocess.run(["python3","scripts/pack-scenes.py","--check"],check=True)
groups=collections.defaultdict(list)
types=collections.Counter()
for name in subprocess.check_output(['git','ls-files','-z']).decode().split('\0')[:-1]:
 p=Path(name)
 raw=p.read_bytes()
 groups[hashlib.sha256(raw).digest()].append(name)
 ext=p.suffix
 types[ext]+=1
 if ext in ('.jpg','.png','.webp'):
  with Image.open(p) as im:im.load()
 elif ext=='.glb':
  magic,v,size,n,kind=struct.unpack_from('<4sIIII',raw)
  assert (magic,v,size,kind)==(b'glTF',2,len(raw),0x4e4f534a),name
  model=json.loads(raw[20:20+n])
  assert all('uri' not in b for b in model['buffers']),name
 elif ext in ('.json','.webmanifest'):json.loads(raw)
 elif ext=='.svg':ET.fromstring(raw)
 elif ext=='.ttf':ImageFont.truetype(name,14)
 elif ext=='.py':ast.parse(raw,filename=name)
 elif ext in ('.js','.cjs'):subprocess.run(['node','--check',name],check=True)
 elif ext=='.sh':subprocess.run(['bash','-n',name],check=True)
 elif ext=='.mp3':subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',name,'-map','0:a:0','-f','null','-'],check=True)
 elif ext!='.bin':raw.decode('utf-8')
print(sum(types.values()),types)
print('Duplicates:',[files for files in groups.values() if len(files)>1])
