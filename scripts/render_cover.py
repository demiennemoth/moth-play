# Blender: use only the game's embedded original GLB models, not generated character art.
import bpy, json, base64, tempfile, pathlib, math
from mathutils import Vector, Matrix
root=pathlib.Path(__file__).resolve().parents[1]
src=(root/'index.html').read_text()
data=json.JSONDecoder().raw_decode(src[src.index(',DATA=')+6:])[0]
layout=json.JSONDecoder().raw_decode(src[src.index('const L=')+8:])[0]
pose=layout['clips']['idle'][0]
conversion=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def asset(name,loc=(0,0,0),scale=1,angle=0):
    with tempfile.NamedTemporaryFile(suffix='.glb') as f:
        f.write(base64.b64decode(data[name]));f.flush()
        before=set(bpy.context.scene.objects);bpy.ops.import_scene.gltf(filepath=f.name)
        objs=set(bpy.context.scene.objects)-before
        parent=bpy.data.objects.new(name+'_cover',None);bpy.context.collection.objects.link(parent)
        for obj in objs:
            if obj.parent not in objs:obj.parent=parent
            if name=='Moth' and obj.type=='MESH':
                values=pose.get(obj.name.split('|')[0])
                if values:
                    transform=Matrix([values[i:i+4] for i in range(0,16,4)]).transposed()
                    obj.matrix_world=conversion @ transform @ conversion.inverted() @ obj.matrix_world
        parent.location=loc;parent.scale=(scale,)*3;parent.rotation_euler.z=angle
        return parent
asset('Moth',(0,0,0),1,-.12)
asset('F01_Cottage',(1.8,5.5,0),.9,0)
asset('F13_Tree',(-4.3,4,0),.9,0)
asset('F09_Lantern',(-1.6,.5,0),1.1,0)
asset('F05_Gate',(3,3,0),.7,0)
bpy.ops.mesh.primitive_plane_add(size=200);ground=bpy.context.object
mat=bpy.data.materials.new('Cover ground');mat.diffuse_color=(.026,.024,.035,1);ground.data.materials.append(mat)
def light(name,typ,loc,color,energy,size,target=None):
    d=bpy.data.lights.new(name,typ);d.color=color;d.energy=energy
    if typ=='AREA':d.size=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc
    if target:o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light('Cool moon','AREA',(2,-1,6),(.64,.74,1),700,5,(0,0,1))
light('Soft front','AREA',(-3,-4,4),(1,.87,.75),420,4,(0,0,1))
light('Rim','AREA',(0,2,4),(.77,.59,1),700,3,(0,0,1))
light('Lantern','POINT',(-1.6,.4,1.3),(1,.55,.24),75,.5)
bpy.ops.object.camera_add(location=(3.1,-8.7,3.0));cam=bpy.context.object;cam.rotation_euler=(Vector((0,.6,1.4))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.5;bpy.context.scene.camera=cam
scene=bpy.context.scene;scene.world.color=(.045,.04,.07);scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=False;scene.cycles.samples=24
scene.render.resolution_x=540;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=86;scene.render.filepath=str(root/'midnight-cover.jpg')
bpy.ops.render.render(write_still=True)
