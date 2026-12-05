# Blender 4.5+ background render from exact, posed meshes exported by export-studio-scenes.mjs.
import bpy
import json
import sys
from pathlib import Path
from mathutils import Vector

root=Path(sys.argv[sys.argv.index('--')+1])
def axes(xyz):
    return (xyz[0],-xyz[2],xyz[1])
def triplets(values):
    return [tuple(values[i:i+3]) for i in range(0,len(values),3)]
def aim(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name, loc, color, power, size):
    l=bpy.data.lights.new(name,'AREA')
    l.energy=power;l.shape='DISK';l.size=size;l.color=color
    o=bpy.data.objects.new(name,l);bpy.context.collection.objects.link(o);o.location=loc;aim(o,(0,0,0))

def render(spec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Studio')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.35,.4,.46,1);bg.inputs[1].default_value=.28
    materials={}
    def mat(rgb,metal,rough):
        k=(tuple(rgb),metal,rough)
        if k in materials:return materials[k]
        material=bpy.data.materials.new('Equipment surface')
        material.use_nodes=True;t=material.node_tree;b=t.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value=tuple(rgb)+(1,);b.inputs['Metallic'].default_value=metal
        b.inputs['Roughness'].default_value=rough
        noise=t.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=90 if metal>.3 else 48
        coord=t.nodes.new('ShaderNodeTexCoord');t.links.new(coord.outputs['Object'],noise.inputs['Vector'])
        bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22 if metal>.3 else .29;bump.inputs['Distance'].default_value=.002
        t.links.new(noise.outputs['Fac'],bump.inputs['Height']);t.links.new(bump.outputs['Normal'],b.inputs['Normal'])
        materials[k]=material
        return material
    for i,part in enumerate(spec['meshes']):
        g=bpy.data.meshes.new(part['name'] or str(i))
        g.from_pydata([axes(v) for v in triplets(part['xyz'])],[],triplets(part['tri']))
        g.update();g.normals_split_custom_set_from_vertices([axes(n) for n in triplets(part['normal'])])
        for polygon in g.polygons:polygon.use_smooth=True
        o=bpy.data.objects.new(part['name'] or str(i),g);bpy.context.collection.objects.link(o)
        g.materials.append(mat(part['color'],part['metal'],part['roughness']))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,spec['floor']-.009))
    bpy.context.object.data.materials.append(mat([.095,.105,.115],0,.81))
    area('Key',(-1.3,-1.6,2.75),(1,.86,.71),195,1.4)
    area('Fill',(1.7,-.25,1.6),(.67,.82,1),94,1.25)
    area('Rim',(-.15,2.1,1.9),(.91,.96,1),142,1.2)
    cam=bpy.data.cameras.new('Camera');obj=bpy.data.objects.new('Camera',cam)
    bpy.context.collection.objects.link(obj);obj.location=axes(spec['eye']);aim(obj,(0,0,-.018));scene.camera=obj
    cam.type='ORTHO';cam.ortho_scale=1.30 if spec['id']=='water-pump' else 1.77 if spec['id'].startswith('ac-switchgear') else 1.60
    scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True;scene.cycles.max_bounces=5
    scene.view_settings.view_transform='AgX'
    scene.render.resolution_x=1000;scene.render.resolution_y=710;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/(spec['id']+'.png'))
    bpy.ops.render.render(write_still=True)
for path in sorted(root.glob('*.json')):
    render(json.loads(path.read_text()))
