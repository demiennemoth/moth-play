"""Lossless GLB bundles for the Midnight loader. Run from repository root."""
import base64, gzip, json, struct, sys
from pathlib import Path

def pack(path, template, models):
    chunks = [base64.b64decode(value, validate=True) for value in models.values()]
    header = json.dumps([template, dict(zip(models, map(len, chunks)))],
                        ensure_ascii=False, separators=(',', ':')).encode()
    raw = struct.pack('<I', len(header)) + header + b''.join(chunks)
    target = Path(path)
    if '--check' in sys.argv:
        if gzip.decompress(target.read_bytes()) != raw:
            raise SystemExit('Rebuild '+path+' with python scripts/pack-scenes.py')
    else:
        target.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    print(path, len(models), 'models,', target.stat().st_size, 'bytes')

source = Path('index.html').read_text(encoding='utf8')
start = source.index(',DATA=') + len(',DATA=')
data, size = json.JSONDecoder().raw_decode(source[start:])
# Orchard and Village supply these meshes on WebGL. F12 is still used for meals.
for name in ('F01_Cottage','F02_Field','F10_Path','F03_Bed','F06_Well',
             'F04_Fence','F11_Sprouts','F13_Tree'):
    del data[name]
pack('core.bin', source[:start]+'window.midnightMeshes'+source[start+size:], data)
pack('life04/room.bin', '', json.loads(Path('life04/home.json').read_bytes()))
