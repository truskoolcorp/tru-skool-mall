import bpy,json,math,sys,gzip
from pathlib import Path
from mathutils import Vector
root=Path(__file__).parent
variant=sys.argv[sys.argv.index("--")+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
objects=[]
obj_data={}
for label,panel in zip(('Front cloth panel','Back cloth panel'),json.load(gzip.open(root/'tee-panels.json.gz', 'rt'))):
    mesh=bpy.data.meshes.new(label)
    mesh.from_pydata(panel['vertices'],[],panel['faces'])
    mesh.update()
    obj=bpy.data.objects.new(label,mesh)
    bpy.context.collection.objects.link(obj)
    obj_data[label]=panel
    objects.append(obj)
coords=[o.matrix_world@v.co for o in objects for v in o.data.vertices]
xmin=min(v.x for v in coords); xmax=max(v.x for v in coords)
zmin=min(v.z for v in coords); zmax=max(v.z for v in coords)
mid_y=(min(v.y for v in coords)+max(v.y for v in coords))/2
for obj in objects:
    mesh=obj.data
    mesh.materials.clear()
    uv=mesh.uv_layers.active or mesh.uv_layers.new()
    transform=obj.matrix_world
    normal_matrix=transform.to_3x3().inverted().transposed()
    material=bpy.data.materials.get('H.O.E. jersey cotton') or bpy.data.materials.new('H.O.E. jersey cotton')
    material.use_nodes=True
    nodes=material.node_tree.nodes
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.98
    shader.inputs['Specular IOR Level'].default_value=.22
    if not nodes.get('Garment artwork'):
        image=nodes.new('ShaderNodeTexImage')
        image.name='Garment artwork'
        image.image=bpy.data.images.load(str(root/(variant+".jpg")))
        image.image.pack()
        material.node_tree.links.new(image.outputs['Color'],shader.inputs['Base Color'])

    mesh.materials.append(material)
    for poly in mesh.polygons:
        poly.use_smooth=True
        for li in poly.loop_indices:
            uv.data[li].uv=obj_data[obj.name]['uvs'][mesh.loops[li].vertex_index]
    solid=obj.modifiers.new('Cotton cloth thickness','SOLIDIFY')
    solid.thickness=.002

trim=bpy.data.materials.new('Matte rib knit')
def linear(channel):
    value=channel/255
    return value/12.92 if value<.04045 else ((value+.055)/1.055)**2.4
trim.diffuse_color=tuple(linear(v) for v in {'burnt-orange':(149,58,17),'burgundy':(71,28,39),'black':(23,22,24)}[variant])+(1,)
trim.use_nodes=True
shader=trim.node_tree.nodes.get('Principled BSDF')
shader.inputs['Base Color'].default_value=trim.diffuse_color
shader.inputs['Roughness'].default_value=.94
for label,panel in obj_data.items():
    for edge,radius in [('neck',.0036),('hem',.0016)]:
        path=bpy.data.curves.new(edge+' binding', 'CURVE')
        path.dimensions='3D'
        path.bevel_depth=radius
        path.bevel_resolution=3
        spline=path.splines.new('POLY')
        coords=panel['trim'][edge]
        spline.points.add(len(coords)-1)
        for point,co in zip(spline.points,coords):
            point.co=(*co,1)
        obj=bpy.data.objects.new(label+' '+edge+' binding',path)
        bpy.context.collection.objects.link(obj)
        path.materials.append(trim)
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active=obj
        bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(filepath=str(root/("hoe-tee-"+variant+".glb")),export_format='GLB',export_image_format='JPEG',export_jpeg_quality=90)
