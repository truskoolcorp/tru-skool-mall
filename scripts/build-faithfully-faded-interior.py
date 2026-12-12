"""Build the Faithfully Faded showroom in metre units for A-Frame."""
import bpy
import math
from pathlib import Path

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, color, roughness=.6, metallic=0, glow=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = glow
    return mat

plaster = material('Wall plaster', (.19, .042, .093), .92)
ceiling = material('Ceiling', (.04, .023, .034), .86)
stone = material('Display surface', (.66, .52, .48), .76)
oxblood = material('Oxblood lacquer', (.19, .035, .075), .48)
velvet = material('Plum upholstery', (.16, .025, .09), .92)
stitch = material('Upholstery piping', (.24, .052, .13), .92)
brass = material('Brushed fixture trim', (.42, .25, .12), .35, .72)
charcoal = material('Smoked timber', (.055, .029, .039), .75)
pink = material('Rose cove diffuser', (1, .16, .45), .52, glow=1.2)
warm = material('Warm track spotlight diffuser', (1, .72, .46), .62, glow=2.3)

def block(name, x, y, z, width, depth, height, mat, radius=.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (width, depth, height)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if radius:
        modifier = obj.modifiers.new('Rounded edges', 'BEVEL')
        modifier.width = radius
        modifier.segments = 4
        obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj

def tube(name, points, radius, mat):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    path = curve.splines.new('POLY')
    path.points.add(len(points)-1)
    for vertex, point in zip(path.points, points):
        vertex.co = (*point, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)

def extrusion(name, profile, front, depth, mat):
    count = len(profile)
    vertices = [(x,y,z) for y in (front, front+depth) for x,z in profile]
    faces = [tuple(reversed(range(count))),tuple(range(count,count*2))]
    faces.extend((i,(i+1)%count,(i+1)%count+count,i+count) for i in range(count))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
    obj.data.materials.append(mat)

block('Continuous stone floor from the threshold',0,4,-.08,8.05,8,.16,stone,.01)
block('Dark ceiling',0,4,3.8,8.12,8.15,.20,ceiling)
block('Plaster rear shell',0,8.03,1.8,8.15,.16,3.6,plaster)
for side in (-1,1):
    block('Plaster side shell',side*4.04,4,1.8,.17,8,3.6,plaster)
    block('Entry wing',side*2.7,.0,1.8,2.77,.16,3.6,plaster)
    block('Rounded doorway jamb',side*1.35,-.10,1.36,.16,.27,2.72,oxblood,.055)
    block('Recessed skirting',side*3.94,4,.09,.07,7.88,.18,charcoal)
    # Continuous side merchandising rather than six isolated empty frames.
    block('Continuous side cabinet',side*3.61,4,.39,.59,6.52,.68,charcoal,.065)
    block('Satin stone side cabinet top',side*3.61,4,.75,.66,6.56,.075,stone)
    for y in (1.7,3.9,6.1):
        block('Lacquered wall bay',side*3.89,y,1.7,.14,1.94,1.80,oxblood,.09)
        tube('Brass display rail',[(side*3.65,y-.74,2.08),(side*3.65,y+.74,2.08)],.019,brass)
        for offset in (-.70,.70):
            tube('Rail return',[(side*3.65,y+offset,2.08),(side*3.86,y+offset,2.08)],.015,brass)
    cove = [(side*(3.74-.14*math.sin(math.pi*i/48)), .38+i*7.12/48,3.43) for i in range(49)]
    tube('Recessed curved ceiling surround',cove,.13,oxblood)
    tube('Continuous pink cove',[(x-side*.11,y,z-.062) for x,y,z in cove],.020,pink)
    # Lounge seating nests against the rear wall, clear of the display aisle.
    x=side*2.65
    block('Plum lounge upholstered base',x,7.29,.27,1.65,.84,.42,velvet,.13)
    block('Plum lounge seat cushion',x,7.19,.51,1.48,.66,.23,velvet,.10)
    block('Plum lounge back cushion',x,7.63,.69,1.62,.24,.64,velvet,.11)
    for arm in (-1,1):
        block('Lounge arm',x+arm*.74,7.22,.58,.21,.76,.36,velvet,.08)
    tube('Lounge front piping',[(x-.64,6.86,.52),(x+.64,6.86,.52)],.009,stitch)
    for y in (1.0,2.5,4.0,5.5,7.0):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.077,depth=.068,location=(side*1.64,y,3.68))
        bpy.context.object.name='Recessed warm spotlight'
        bpy.context.object.data.materials.append(warm)
block('Entry lintel',0,-.07,3.11,2.85,.25,.78,oxblood,.06)

# A low circular hero display splits the entrance into two browsing paths.
def round_fixture(name,x,y,z,radius,depth,mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=radius,depth=depth,location=(x,y,z))
    obj=bpy.context.object
    obj.name=name
    obj.data.materials.append(mat)
    modifier=obj.modifiers.new('Soft machined edge','BEVEL')
    modifier.width=.025
    modifier.segments=3
    obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return obj

round_fixture('Central round fluted display',0,2.85,.44,.79,.88,charcoal)
round_fixture('Round display brass collar',0,2.85,.84,.85,.065,brass)
round_fixture('Round hero display top',0,2.85,.89,.88,.085,stone)
for i in range(48):
    angle=2*math.pi*i/48
    x=.79*math.cos(angle)
    y=2.85+.79*math.sin(angle)
    tube('Round display reeding',[(x,y,.09),(x,y,.80)],.011,oxblood)
for x,y in ((-2.73,1.94),(-2.65,4.77),(2.70,5.02)):
    round_fixture('Wall-side retail pedestal',x,y,.44,.52,.88,charcoal)
    round_fixture('Wall-side retail pedestal top',x,y,.89,.59,.085,stone)

# A single sculptural canopy curves down across the room, carrying a continuous rose reveal.
def canopy_height(x):
    return 3.19+.40*math.exp(-(x/.94)**2)-.12*math.exp(-((abs(x)-2.20)/.66)**2)
for front,depth in ((1.02,.52),(4.20,.27)):
    points=[(-3.95+7.90*i/96,0) for i in range(97)]
    underside=[(x,canopy_height(x)) for x,_ in points]
    extrusion('Sculpted wave canopy',underside+[(3.95,3.71),(-3.95,3.71)],front,depth,oxblood)
    tube('Wave canopy rose lighting',[(x,front-.012,h+.055) for x,h in underside],.025,pink)
    tube('Canopy lower brass edge',[(x,front-.028,h+.014) for x,h in underside],.013,brass)

def crown(half, spring, rise):
    return [(half*math.cos(math.pi*i/48),spring+rise*math.sin(math.pi*i/48)) for i in range(49)]

extrusion('Sculpted butterfly feature wall', [(-1.65,.06),(1.65,.06),*crown(1.65,2.53,.91)],7.70,.23,oxblood)
extrusion('Inset butterfly wall panel', [(-1.43,.30),(1.43,.30),*crown(1.43,2.52,.69)],7.68,.04,charcoal)
outline=[(-1.43,7.65,.30),(-1.43,7.65,2.52)]
outline.extend((x,7.65,z) for x,z in reversed(crown(1.43,2.52,.69)))
outline.append((1.43,7.65,.30))
tube('Rose-lit butterfly wall perimeter',outline,.018,pink)

bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1] / 'assets/showrooms/faithfully-faded-boutique-layout.glb'), export_format='GLB')
