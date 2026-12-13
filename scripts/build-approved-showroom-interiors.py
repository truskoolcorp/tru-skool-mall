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

import json
import os

root=Path(__file__).resolve().parent
styles={
 'verse-record':dict(wall=(.12,.075,.13),wood=(.23,.105,.043),stone=(.32,.23,.19),trim=(.40,.22,.085),accent=(.15,.040,.090),ceiling=(.082,.047,.076)),
 'wanderlust':dict(wall=(.64,.51,.36),wood=(.34,.186,.086),stone=(.71,.57,.40),trim=(.44,.29,.13), accent=(.16,.23,.11), ceiling=(.44,.248,.125)),
 'concrete-rose':dict(wall=(.22,.125,.105),wood=(.071,.034,.022),stone=(.56,.415,.30),trim=(.46,.24,.17),accent=(.22,.035,.065),ceiling=(.36,.239,.18)),
 'hoe':dict(wall=(.43,.384,.317),wood=(.40,.248,.127),stone=(.47,.406,.328),trim=(.09,.075,.06),accent=(.49,.135,.031),ceiling=(.44,.385,.323)),
}
layout={
 'verse-record':dict(shell=[(-7.5,0),(7.5,0),(7.5,8),(6.7,8),(6.7,11.4),(4.3,11.4),(4.3,13),(-4.2,13),(-4.2,11.4),(-6.7,11.4),(-6.7,8),(-7.5,8)],displays=[],furniture=[]),
 'wanderlust':dict(shell=[(-6.3,0),(5.9,0),(5.9,2.7),(7.7,2.7),(7.7,12),(-3.6,12),(-3.6,9.7),(-6.3,9.7)],
 displays=[('wl-capsule-0',-3.42,2.75,28),('wl-capsule-1',-4.68,5.8,35),('wl-capsule-2',4.85,4.55,-32),('wl-capsule-3',2.5,10.24,-18)],
 furniture=[(-1.9,9.13,1.8,.90),(-4.84,7.46,1.36,.65),(6.97,7.15,.69,4.76),(-5.87,3.38,.65,4.47)]),
 'concrete-rose':dict(shell=[(-7.6,0),(7.6,0),(7.6,1.9),(8.9,3.1),(8.9,10.4),(6.65,10.4),(6.65,13),(-6.65,13),(-6.65,10.4),(-8.9,10.4),(-8.9,3.1),(-7.6,1.9)],
 displays=[('cr-1',-4.72,3.65,34),('cr-varsity-skirt',4.72,4.25,-34),('cr-2',-4.72,8.68,33),('cr-0',0,11.32,0),
 ('cr-steel-bloom-corset-dress',-5.3,12.05,10),('cr-garden-district-corset-dress',-3.9,12.05,8),
 ('cr-corset-blue',-2.48,12.05,6),('cr-corset-maroon',2.48,12.05,-6),
 ('cr-corset-copper',3.9,12.05,-8),('cr-4-white-varsity',5.3,12.05,-10)],
 furniture=[(-7.85,6.45,.82,5.75),(7.85,6.45,.82,5.75),(0,8.28,2.07,.96)]),
 'hoe':dict(shell=[(-7.5,0),(7.5,0),(7.5,8.7),(4.5,8.7),(4.5,11),(-5.3,11),(-5.3,9.1),(-7.5,9.1)],
 displays=[('hoe-0',-4.76,2.49,34),('hoe-1',4.54,2.81,-35),('hoe-2',-4.43,5.21,33),('hoe-3',4.71,5.73,-31)],
 furniture=[(-6.7,4.35,.76,6.18),(6.72,4.43,.76,6.42),(-2.37,8.68,1.8,.64),(0,10.03,4.0,.52)]),
}
for brand,plan in layout.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    palette=styles[brand]
    wall=material('Wall plaster',palette['wall'],.92)
    oak=material('Smoked timber',palette['wood'],.80)
    stone=material('Display surface',palette['stone'],.85)
    floor=material('Matte showroom limestone',tuple(.86*v for v in palette['stone']),.96)
    trim=material('Brushed fixture trim',palette['trim'],.55,.42)
    accent=material('Brand accent',palette['accent'],.92)
    ceiling=material('Ceiling',palette['ceiling'],.89)
    linen=material('Plum upholstery',tuple(v*.75 for v in palette['accent']),.95)
    warm=material('Recessed warm diffuser',(1,.77,.51),.54,glow=2.25)
    points=plan['shell']
    def slab(name,z,mat):
        vertices=[(x,y,z) for x,y in points]
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(vertices,[],[tuple(range(len(vertices)))])
        mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        mesh.materials.append(mat)
        solid=obj.modifiers.new('Floor or ceiling thickness','SOLIDIFY')
        solid.thickness=.16
    slab('Continuous showroom floor',0,floor)
    slab('Continuous showroom ceiling',4.03,ceiling)
    for a,b in zip(points[1:],points[2:]+points[:1]):
        dx=b[0]-a[0];dy=b[1]-a[1]
        angle=math.atan2(dy,dx)
        center=((a[0]+b[0])/2,(a[1]+b[1])/2)
        panel=block('Perimeter architectural wall',*center,2.04,math.hypot(dx,dy)+.12,.19,4.08,wall,.025)
        panel.rotation_euler.z=angle
        skirting=block('Oak skirting',*center,.081,math.hypot(dx,dy),.24,.16,oak,.009)
        skirting.rotation_euler.z=angle
    for side,end in [(-1,points[0][0]),(1,points[1][0])]:
        block('Mall entrance wing',(end+side*1.3)/2,0,2.04,abs(end)-1.30,.19,4.08,wall)
        block('Detailed oak entrance jamb',side*1.35,-.06,1.45,.16,.31,2.90,oak,.04)
    block('Entry lintel',0,-.06,3.48,2.89,.30,1.2,oak,.04)
    def arch(name,cx,y,span,spring,rise,mat,depth):
        points=[(cx-span*math.cos(math.pi*i/72),spring+rise*math.sin(math.pi*i/72)) for i in range(73)]
        outline = [(cx+span,4.04),(cx-span,4.04)]
        if brand == 'wanderlust':
            outline = [(cx+span+.34,spring),(cx+span+.34,4.04),
                       (cx-span-.34,4.04),(cx-span-.34,spring)]
        extrusion(name,points+outline,y,depth,mat)
        return points
    def plinth(x,y,w=1.18,d=.95):
        block('Smoked timber display plinth',x,y,.444,w,d,.89,oak,.095)
        block('Recessed metal plinth seam',x,y,.849,w+.014,d+.014,.023,trim,.008)
        block('Honed stone display top',x,y,.893,w+.065,d+.065,.083,stone,.025)
    def display_rail(x,y,width,d):
        block('Recessed oak cabinet',x,y,.39,width,d,.68,oak,.05)
        block('Stone merchandising shelf',x,y,.752,width+.08,d+.075,.075,stone,.025)
        if width>d:
            ends=[(x-width*.42,y),(x+width*.42,y)]
        else:
            ends=[(x,y-d*.42),(x,y+d*.42)]
        tube('Retail brass rail',[(a,b,1.98) for a,b in ends],.018,trim)
        for a,b in ends:tube('Retail rail upright',[(a,b,.78),(a,b,1.98)],.015,trim)
    for _,x,y,_ in plan['displays']:
        plinth(x,y,1.32 if brand=='concrete-rose' else 1.20)
    if brand=='wanderlust':
        ceramic = material('Glazed ceramic', (.33,.17,.09), .38)
        for x,y,w,d in plan['furniture']:
            display_rail(x,y,w,d)
        for cx,y,span,spring,rise in ((.73,3.55,2.4,2.12,1.48),(1.33,7.55,2.95,2.13,1.54)):
            arch('Deep limewash passage arch',cx,y,span,spring,rise,wall,.49)
            for side in (-1, 1):
                block('Limewash arch pier',cx+side*(span+.16),y+.245,spring/2,.36,.49,spring,wall,.025)
                block('Stone arch foot',cx+side*(span+.16),y+.245,.05,.40,.52,.10,stone,.022)
        block('Recessed olive travel-edit wall',1.28,11.79,2.0,8.75,.22,3.95,accent,.10)
        for y in [1.0,2.3,3.9,5.2,6.7,8.4,10.3,11.5]:
            block('Exposed oak ceiling beam',.22,y,3.84,10.8,.18,.29,oak,.023)
        for x, y, base in ((-4.84, 7.46, .7895), (6.97, 8.90, .7895)):
            profile = [(0, 0), (.099, 0), (.125, .045), (.155, .12),
                       (.14, .23), (.075, .32), (.07, .35), (.057, .35),
                       (.059, .31), (.11, .23), (.11, .05), (0, .05)]
            segments = 48
            vertices = [(x + radius * math.cos(angle * math.tau / segments),
                         y + radius * math.sin(angle * math.tau / segments), base + height)
                        for radius, height in profile for angle in range(segments)]
            faces = [(row * segments + angle, row * segments + (angle + 1) % segments,
                      (row + 1) * segments + (angle + 1) % segments,
                      (row + 1) * segments + angle)
                     for row in range(len(profile) - 1) for angle in range(segments)]
            mesh = bpy.data.meshes.new('Thrown ceramic profile')
            mesh.from_pydata(vertices, [], faces)
            mesh.update()
            vessel = bpy.data.objects.new('Shelf-mounted ceramic vessel', mesh)
            bpy.context.collection.objects.link(vessel)
            vessel.data.materials.append(ceramic)
            for polygon in mesh.polygons:
                polygon.use_smooth = True
    elif brand=='concrete-rose':
        for x,y,w,d in plan['furniture'][:2]:display_rail(x,y,w,d)
        block('Burgundy velvet ottoman',0,8.28,.32,2.07,.82,.54,linen,.23)
        for side in (-1,1):
            # Keep the open circulation path free of freestanding columns.
            x, y = side * 6.04, 12.67
            block('Tall ribbed salon pilaster',x,y,1.99,.33,.43,3.98,oak,.065)
            for j in range(5):
                block('Machined oak flute',x-.12+j*.058,y-.233,1.99,.023,.062,3.91,oak,.010)
            for x in (1.75,2.20,2.65,3.10,3.55,4):
                block('Dark oak rear wall rib',side*x,12.67,2.0,.114,.17,4.0,oak,.040)
        arch('Stone corset display niche',0,12.3,1.58,2.45,1.06,accent,.51)
        block('Corset niche velvet back',0,12.81,1.96,3.29,.13,3.92,accent,.06)
        tube('Rose gold corset alcove reveal',[(x,12.26,z) for x,z in [( -1.58,.84)]+[( -1.58*math.cos(math.pi*i/56),2.45+1.06*math.sin(math.pi*i/56)) for i in range(57)]+[(1.58,.84)]],.019,trim)
    elif brand=='hoe':
        for x,y,w,d in plan['furniture'][:2]:display_rail(x,y,w,d)
        block('Oak framed community bench',-2.37,8.68,.31,1.8,.64,.47,oak,.075)
        block('Bench woven cushion',-2.37,8.68,.575,1.69,.57,.13,linen,.06)
        block('Peace on Purpose plaster feature',0,10.03,1.95,4.0,.52,3.90,wall,.07)
        for side in (-1,1):
            for y in (2.42,4.80,7.08):
                block('Burnt orange recessed wall bay',side*7.31,y,1.93,.18,2.12,2.9,accent,.04)
                for z in (1.12,2.20,2.95):
                    block('Floating oak merchandising rail',side*7.10,y,z,.40,2.09,.059,oak,.024)
        for x in (-3.4,0,3.4):
            block('Blackened track-light rail',x,4.76,3.88,.064,8.84,.07,trim,.014)
    else:
        # Recessed, acoustically lined listening pods flank the rear performance zone.
        for side in (-1,1):
            x=side*4.75
            block('Listening pod acoustic backdrop',x,11.18,1.76,3.40,.18,3.51,accent,.065)
            for j in range(20):
                block('Listening pod acoustic wood slat',x-1.55+j*.163,11.04,1.7,.048,.084,3.30,oak,.016)
            for wall_x in (x-1.68,x+1.68):
                block('Listening pod side divider',wall_x,9.77,1.63,.16,2.68,3.26,oak,.055)
            block('Acoustic listening pod canopy',x,9.8,3.31,3.50,2.7,.25,ceiling,.075)
            tube('Recessed listening pod warm reveal',[(x-1.46,8.56,3.157),(x+1.46,8.56,3.157)],.018,warm)
            for y in (1.95,4.20,6.38):
                block('Peripheral LP display wall',side*7.30,y,1.65,.24,2.25,2.75,accent,.075)
                for z in (1.12,1.75,2.42):
                    block('Smoked oak wall ledge',side*7.03,y,z,.51,2.22,.07,oak,.025)
        block('Shallow DJ platform',0,11.13,.085,5.65,2.19,.17,oak,.06)
        tube('Warm stage nosing',[(-2.66,10.01,.114),(2.66,10.01,.114)],.018,warm)
        for j in range(7):
            block('Ceiling acoustic baffle',0,1.5+j*1.53,3.84,5.85,.62,.12,ceiling,.035)
    for x,y in [(-3,1.18),(3,1.18),(-3,3.1),(3,3.1),(-3,5.25),(3,5.25),(-3,7.5),(3,7.5),(-2.3,9.3),(2.3,9.3)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.054,depth=.058,location=(x,y,3.86))
        ob=bpy.context.object
        ob.name='Warm directional downlight'
        ob.data.materials.append(warm)
    bpy.ops.export_scene.gltf(filepath=str(root/f'{brand}-approved-interior.glb'),export_format='GLB')
file=root/'showroom-layouts.json'
file.write_text(json.dumps(layout,separators=(',',':')))
