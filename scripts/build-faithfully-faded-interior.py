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

block('Continuous stone floor from the threshold',0,5.3,-.08,12.45,10.6,.16,stone,.01)
block('Dark ceiling',0,5.3,4.24,12.55,10.7,.20,ceiling)
block('Plaster rear shell',0,10.53,2.1,12.45,.16,4.2,plaster)
for side in (-1,1):
    block('Plaster side shell',side*6.19,5.25,2.1,.17,10.5,4.2,plaster)
    block('Entry wing',side*3.79,.0,2.1,4.92,.16,4.2,plaster)
    block('Rounded doorway jamb',side*1.35,-.10,1.36,.16,.27,2.72,oxblood,.055)
    block('Recessed skirting',side*6.05,4.9,.09,.07,9.5,.18,charcoal)
    # Continuous side merchandising rather than six isolated empty frames.
    block('Continuous side cabinet',side*5.63,4.8,.39,.59,6.52,.68,charcoal,.065)
    block('Satin stone side cabinet top',side*5.63,4.8,.75,.66,6.56,.075,stone)
    for y in (2.2,4.6,7.0):
        block('Lacquered wall bay',side*5.99,y,1.7,.14,1.94,1.80,oxblood,.09)
        tube('Brass display rail',[(side*5.57,y-.74,2.08),(side*5.57,y+.74,2.08)],.019,brass)
        for offset in (-.70,.70):
            tube('Rail return',[(side*5.57,y+offset,2.08),(side*5.93,y+offset,2.08)],.015,brass)
    cove = [(side*(5.94-.14*math.sin(math.pi*i/48)), .48+i*8.8/48,3.87) for i in range(49)]
    tube('Recessed curved ceiling surround',cove,.13,oxblood)
    tube('Continuous pink cove',[(x-side*.11,y,z-.062) for x,y,z in cove],.020,pink)
    # Lounge seating nests against the rear wall, clear of the display aisle.
    x=side*3.6
    block('Plum lounge upholstered base',x,8.82,.27,1.65,.84,.42,velvet,.13)
    block('Plum lounge seat cushion',x,8.72,.51,1.48,.66,.23,velvet,.10)
    block('Plum lounge back cushion',x,9.16,.69,1.62,.24,.64,velvet,.11)
    for arm in (-1,1):
        block('Lounge arm',x+arm*.74,8.75,.58,.21,.76,.36,velvet,.08)
    tube('Lounge front piping',[(x-.64,8.39,.52),(x+.64,8.39,.52)],.009,stitch)
    for y in (1.0,2.5,4.0,5.5,7.0):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.077,depth=.068,location=(side*2.35,y,4.12))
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

for x,y in ((-4.35,2.5),(4.3,2.9),(-4.30,5.7),(4.25,6.05)):
    round_fixture('Wall-side retail pedestal',x,y,.44,.52,.88,charcoal)
    round_fixture('Wall-side retail pedestal top',x,y,.89,.59,.085,stone)

# A single sculptural canopy curves down across the room, carrying a continuous rose reveal.
def canopy_height(x):
    return 3.63+.40*math.exp(-(x/.94)**2)-.12*math.exp(-((abs(x)-2.20)/.66)**2)
for front,depth in ((1.05,.55),(5.20,.32)):
    points=[(-6.10+12.20*i/96,0) for i in range(97)]
    underside=[(x,canopy_height(x)) for x,_ in points]
    extrusion('Sculpted wave canopy',underside+[(6.1,4.17),(-6.1,4.17)],front,depth,oxblood)
    tube('Wave canopy rose lighting',[(x,front-.012,h+.055) for x,h in underside],.025,pink)
    tube('Canopy lower brass edge',[(x,front-.028,h+.014) for x,h in underside],.013,brass)

def crown(half, spring, rise):
    return [(half*math.cos(math.pi*i/48),spring+rise*math.sin(math.pi*i/48)) for i in range(49)]

extrusion('Sculpted butterfly feature wall', [(-1.65,.06),(1.65,.06),*crown(1.65,2.53,.91)],10.14,.23,oxblood)
extrusion('Inset butterfly wall panel', [(-1.43,.30),(1.43,.30),*crown(1.43,2.52,.69)],10.12,.04,charcoal)
outline=[(-1.43,10.09,.30),(-1.43,10.09,2.52)]
outline.extend((x,10.09,z) for x,z in reversed(crown(1.43,2.52,.69)))
outline.append((1.43,10.09,.30))
tube('Rose-lit butterfly wall perimeter',outline,.018,pink)


# Bend the back corners into the side walls with a continuous curved surface.
for side in (-1, 1):
    bend = [(side*(3.73+2.34*math.sin(i*math.pi/96)), 8.05+2.34*math.cos(i*math.pi/96)) for i in range(49)]
    vertices = [(x,y,z) for x,y in bend for z in (0,4.14)]
    faces = [(2*i,2*i+1,2*i+3,2*i+2) for i in range(48)]
    if side == 1:
        faces = [tuple(reversed(face)) for face in faces]
    mesh = bpy.data.meshes.new('Curved plaster')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for face in mesh.polygons:
        face.use_smooth = True
    wall = bpy.data.objects.new('Continuous curved rear wall',mesh)
    bpy.context.collection.objects.link(wall)
    wall.data.materials.append(plaster)
    tube('Continuous curved rear cove',[(x*.995,y-.035,3.91) for x,y in bend],.023,pink)

bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1] / 'assets/showrooms/faithfully-faded-open-boutique.glb'), export_format='GLB')
