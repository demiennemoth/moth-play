"""blender -b -P scripts/collect.py -- path/to/unpacked-CC0
Bake albedo into indexed, decimated meshes for the WebGL gallery."""
import bpy as b, sys, numpy as np, struct
from pathlib import Path
src=Path(sys.argv[-1])
out=open('engraving/collection.bin','wb')
for key,name,height,ratio in [
 ('saint','gothic_statue',3.65,.23),('cabinet','GothicCabinet_01',3.18,.34),
 ('lamp','wooden_lantern_01',1.14,.32),('pendant','lantern_chandelier_01',1.6,.59),
 ('canopy','GothicBed_01',2.24,.25),('tea','gothic_coffee_table',.85,.13),
 ('fallen','dead_tree_trunk_02',1.18,.042),('stones','rock_moss_set_01',.83,.045),
 ('tapers','brass_candleholders',1.2,.12),('blade','ornate_medieval_dagger',1.1,.39),
 ('oil','Lantern_01',1.04,.084)]:
 b.ops.wm.read_factory_settings(use_empty=True)
 b.ops.import_scene.gltf(filepath=str(src/name/(name+'.gltf')))
 points=[];indices=[];images={}
 for o in b.context.scene.objects:
  if o.type!='MESH':continue
  mod=o.modifiers.new('reduce','DECIMATE');mod.ratio=ratio
  obj=o.evaluated_get(b.context.evaluated_depsgraph_get());m=obj.data
  uv=m.uv_layers.active.data
  mats=[]
  for mat in m.materials:
   img=next((n.image for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and 'diff' in n.image.name.lower()),None)
   if img and img.name not in images:
    ar=np.empty(len(img.pixels),dtype='f');img.pixels.foreach_get(ar)
    images[img.name]=ar.reshape(img.size[1],img.size[0],4)
   mats.append(images[img.name] if img else None)
  lookup={}
  for tri in m.loop_triangles:
   tex=mats[tri.material_index]
   for li in tri.loops:
    j=m.loops[li].vertex_index
    k=(j,tri.material_index)
    if k not in lookup:
     v=m.vertices[j];x,y,z=obj.matrix_world@v.co;nx,ny,nz=(obj.matrix_world.to_3x3().inverted().transposed()@v.normal).normalized()
     u,t=uv[li].uv
     rgb=tex[int(t%1*len(tex)),int(u%1*tex.shape[1]),:3] if tex is not None else [.45,.29,.12]
     lookup[k]=len(points);points.append([x,z,-y,nx,nz,-ny,*rgb])
    indices.append(lookup[k])
 a=np.array(points);p=a[:,:3];p-=(p.min(0)+p.max(0))/2;p*=height/np.ptp(p[:,1])
 print(key,len(indices)//3,np.ptp(p,axis=0),flush=True)
 assert len(p)<65536
 out.write(struct.pack('<12sII',key.encode(),len(p),len(indices)))
 out.write(np.hstack((a[:,:6],np.sqrt(np.clip(a[:,6:],0,1)))).astype('<f4').tobytes())
 out.write(np.array(indices,dtype='<u2').tobytes())
 if len(indices)%2:out.write(b'\0\0')
out.close()
