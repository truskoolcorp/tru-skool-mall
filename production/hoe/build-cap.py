import bpy
import math
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name, value):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*value,1)
    shader.inputs['Roughness'].default_value=.89
    return mat
fabric=material('Black brushed cotton twill',(.014,.014,.015))
thread=material('Black top stitching',(.024,.023,.025))
def mesh(name,verts,faces,mat):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    data.materials.append(mat)
    for poly in data.polygons:
        poly.use_smooth=True
    return ob
def wire(name,pts,radius):
    line=bpy.data.curves.new(name,'CURVE')
    line.dimensions='3D'
    line.bevel_depth=radius
    line.bevel_resolution=2
    path=line.splines.new('POLY')
    path.points.add(len(pts)-1)
    for point,co in zip(path.points,pts):
        point.co=(*co,1)
    obj=bpy.data.objects.new(name,line)
    bpy.context.collection.objects.link(obj)
    line.materials.append(thread)
def crown(a,t,offset=0):
    r=math.cos(t*1.565)**.73
    fullness=1+.018*math.cos(6*a)*math.sin(t*math.pi)
    return ((.098*r*fullness+offset)*math.sin(a),
            -(.111*r*fullness+offset)*math.cos(a)+.015*t,
            .021+.116*math.sin(t*1.565)+.004*math.cos(a)*r)
steps=144
top=32
verts=[crown(2*math.pi*n/steps,i/top) for i in range(top+1) for n in range(steps)]
faces=[(i*steps+n,i*steps+(n+1)%steps,(i+1)*steps+(n+1)%steps,(i+1)*steps+n) for i in range(top) for n in range(steps)]
faces.append(tuple(range(top*steps,(top+1)*steps)))
shell=mesh('Six-panel crown',verts,faces,fabric)
shell.modifiers.new('Crown cloth thickness','SOLIDIFY').thickness=.0014
for side in range(6):
    a=(side+.5)*math.tau/6
    wire('Crown panel seam',[crown(a,n/36,.0008) for n in range(36)],.00068)
wire('Crown lower topstitch',[crown(n*math.tau/steps,.04,.0009) for n in range(steps+1)],.0007)
def visor(a,f):
    edge=max(0,math.cos(a*math.pi/2.4))**.58
    return (math.sin(a)*(.091+.011*f*edge),-.105*math.cos(a)-(.008+.076*edge)*f,
            .021-.017*f*edge-.019*math.sin(a)**2)
arc=[-1.2+i*2.4/44 for i in range(45)]
v=[visor(a,n/12) for n in range(13) for a in arc]
f=[(n*45+k,n*45+k+1,(n+1)*45+k+1,(n+1)*45+k) for n in range(12) for k in range(44)]
bill=mesh('Curved visor',v,f,fabric)
bill.modifiers.new('Visor edge thickness','SOLIDIFY').thickness=.0034
for edge in (.83,.92,.98):
    wire('Visor topstitch',[visor(a,edge) for a in arc],.00045)
bpy.ops.mesh.primitive_uv_sphere_add(segments=18,ring_count=8,radius=.006,location=(0,.015,.140))
button=bpy.context.object
button.name='Covered crown button'
button.scale.z=.53
button.data.materials.append(fabric)
mark=material('Official H.O.E. embroidery',(.9,.9,.9))
nodes=mark.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(root/'cap-mark.png'))
tex.image.pack()
shader=nodes.get('Principled BSDF')
mark.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
mark.node_tree.links.new(tex.outputs['Alpha'],shader.inputs['Alpha'])
segments=16
coords=[crown((i/segments-.5)*.64,.38+j/segments*.40,.00135) for j in range(segments+1) for i in range(segments+1)]
faces=[(j*17+i,j*17+i+1,(j+1)*17+i+1,(j+1)*17+i) for j in range(segments) for i in range(segments)]
patch=mesh('H.O.E. front embroidery',coords,faces,mark)
uv=patch.data.uv_layers.new()
for loop in patch.data.loops:
    i=loop.vertex_index
    uv.data[loop.index].uv=((i%17)/16,(i//17)/16)
bpy.ops.export_scene.gltf(filepath=str(root/'hoe-cap-black.glb'),export_format='GLB',export_image_format='AUTO')
