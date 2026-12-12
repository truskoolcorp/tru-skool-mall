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

plaster = material('Wall plaster', (.19, .048, .11), .92)
ceiling = material('Ceiling', (.04, .023, .034), .86)
stone = material('Display surface', (.47, .39, .35), .88)
floor = material('Matte showroom limestone', (.45,.40,.35), .96)
oxblood = material('Oxblood lacquer', (.145, .023, .068), .48)
velvet = material('Plum upholstery', (.092, .014, .062), .92)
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

# The plan expands from a shallow entry into two rounded merchandising wings.
profile_width=[(0,2.65),(1.15,3.55),(3.10,5.87),(5.15,7.53),(7.60,8.48),(9.85,8.05),(11.45,7.18),(12.4,5.76)]
def half_width(y):
    for (a,x0),(b,x1) in zip(profile_width,profile_width[1:]):
        if a<=y<=b:
            t=(y-a)/(b-a)
            t=t*t*(3-2*t)
            return x0+(x1-x0)*t
    return profile_width[-1][1]

wing=[(half_width(12.4*i/124),12.4*i/124) for i in range(125)]
back_wall=[(5.76*math.cos(math.pi*i/80),12.4+.86*math.sin(math.pi*i/80)) for i in range(81)]
outline=wing+back_wall[1:]+[(-x,y) for x,y in reversed(wing[:-1])]

def shell_surface(name,z,material):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,y,z) for x,y in outline],[],[tuple(range(len(outline)))])
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(material)
    solid=obj.modifiers.new('Structural thickness','SOLIDIFY')
    solid.thickness=.18

shell_surface('Flared limestone floor',0,floor)
shell_surface('Curved plan ceiling',4.24,ceiling)
wall_mesh=bpy.data.meshes.new('Continuous flared shell')
wall_mesh.from_pydata([(x,y,z) for x,y in outline for z in (0,4.24)],[],
                     [(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(outline)-1)])
wall_mesh.update()
wall=bpy.data.objects.new('Continuous curved shopping wings',wall_mesh)
bpy.context.collection.objects.link(wall)
wall_mesh.materials.append(plaster)
for face in wall_mesh.polygons:
    face.use_smooth=True
edge=wall.modifiers.new('Wall thickness','SOLIDIFY')
edge.thickness=.19
edge.offset=0
for side in (-1,1):
    block('Entry return',side*2.,0,2.11,1.35,.17,4.22,oxblood)
    block('Rounded doorway jamb',side*1.35,-.10,1.36,.16,.27,2.72,oxblood,.055)
    cove = [(side*(x-.13),y,3.95) for x,y in wing[8:]]
    tube('Continuous curved wall cornice',cove,.125,oxblood)
    tube('Recessed rose cove',[(x-side*.11,y,z-.078) for x,y,z in cove],.019,pink)
    tube('Continuous smoked-oak skirting',[(side*(x-.075),y,.096) for x,y in wing],.068,charcoal)
    # Vertical joinery follows the curve rather than hiding it behind square walls.
    for y in (3.4,4.6,6.0,7.5,9.0,10.4,11.55):
        x=half_width(y)-.19
        angle=math.atan2(-(half_width(y+.04)-half_width(y-.04))*side,.08)
        seam=block('Smoked oak wall reveal',side*x,y,2.04,.10,.045,3.71,charcoal,.012)
        seam.rotation_euler.z=angle
    for y,x in ((1.5,1.65),(3.0,2.5),(5.0,4.6),(6.9,6.7),(8.6,6.85),(10.1,5.85),(11.55,3.7)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.077,depth=.068,location=(side*x,y,4.12))
        bpy.context.object.name='Recessed warm spotlight'
        bpy.context.object.data.materials.append(warm)
tube('Rear curved cove',[(x,y-.13,3.95) for x,y in back_wall],.023,pink)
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

for x,y in ((-3.75,2.65),(3.75,2.65),(-6.48,5.12),(6.48,5.12)):
    round_fixture('Wall-side retail pedestal',x,y,.44,.52,.88,charcoal)
    round_fixture('Wall-side retail pedestal top',x,y,.89,.59,.085,stone)

# An upholstered sectional follows each wing, leaving the central sightline clear.
gold = material('Champagne cushion upholstery', (.47,.32,.10), .89)
case_back = material('Smoked glass case backing', (.075,.033,.059), .58)
floor_glow = material('Concealed seat lighting', (.75,.035,.28), .66, glow=.65)

def ribbon(name, pairs, mat):
    vertices=[point for pair in pairs for point in pair]
    faces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pairs)-1)]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if bpy.context.view_layer.objects.active:
        bpy.context.view_layer.objects.active.select_set(False)
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
    return obj

for side in (-1,1):
    for half in range(2):
        for i in range(3):
            t=(half*3+i)/5
            x=side*(3.37+2.01*t)
            y=6.68-.45*math.sin(math.pi*t)
            yaw=side*.37*(t-.5)
            for name,offset,z,w,d,h,mat in (
                ('Sectional floating plinth',0,.19,.52,.70,.21,charcoal),
                ('Plum sectional upholstered base',0,.37,.53,.78,.28,velvet),
                ('Plum sectional seat',-.035,.545,.54,.67,.15,velvet),
                ('Plum sectional back',.34,.72,.54,.23,.49,velvet),
                ('Concealed sectional pink light',-.32,.145,.49,.038,.032,floor_glow),
            ):
                part=block(name,x,y+offset,z,w,d,h,mat,min(.10,h*.23))
                part.rotation_euler.z=yaw
            if i==1:
                pillow=block('Champagne throw cushion',x,y+.19,.79,.34,.15,.37,gold,.068)
                pillow.rotation_euler=(.3,side*.23,yaw)
    for x,y in ((7.22,7.42),(6.83,9.04)):
        cx=side*x
        shell=block('Illuminated merchandise case',cx,y,1.55,.77,.35,2.60,oxblood,.06)
        shell.rotation_euler.z=side*-.27
        block('Smoked merchandise case inset',cx,y-.19,1.57,.64,.035,2.37,case_back,.02)
        for z in (.54,1.10,1.66,2.22,2.72):
            block('Stone accessory shelf',cx,y-.31,z,.64,.29,.041,stone,.01)
            block('Warm case light',cx,y-.40,z-.029,.61,.022,.015,warm,.004)
    tube('Curved brass wing rail',[(side*(2.36+i*.16),9.10-.30*math.sin(i*math.pi/25),1.92) for i in range(26)],.026,brass)
    for x in (2.48,6.21):
        tube('Retail rail upright',[(side*x,9.04,.04),(side*x,9.04,1.92)],.022,brass)

# The canopy sweeps forward above the projecting butterfly wall and back over both wings.
def soffit(x):
    prominence=math.exp(-(x/2.50)**4)
    return (8.69-1.45*prominence,3.29+.58*prominence)
sample=[-7.75+15.50*i/120 for i in range(121)]
ribbon('Sculpted continuous canopy fascia', [((x,y,z),(x,y,4.17)) for x in sample for y,z in [soffit(x)]], oxblood)
ribbon('Sculpted canopy underside', [((x,y,z),(x,y+.92,z)) for x in sample for y,z in [soffit(x)]], oxblood)
tube('Continuous pink canopy reveal',[(x,y-.025,z+.12) for x in sample for y,z in [soffit(x)]],.027,pink)
for side in (-1,1):
    for x in (1.45,3.60,5.55):
        tube('Dark curved ceiling rib',[(side*(x-.13*math.sin(i*math.pi/36)),.26+i*.267,4.11-.08*math.sin(i*math.pi/36)) for i in range(37)],.037,charcoal)

def rounded_panel(half,bottom,top,r):
    corners=((half-r,top-r,0),( -half+r,top-r,90),(-half+r,bottom+r,180),(half-r,bottom+r,270))
    return [(cx+r*math.cos(math.radians(angle+i*90/16)),cz+r*math.sin(math.radians(angle+i*90/16))) for cx,cz,angle in corners for i in range(17)]

profile=rounded_panel(1.54,.10,3.49,.47)
extrusion('Sculpted butterfly feature wall',rounded_panel(1.72,.02,3.63,.52),7.21,1.28,oxblood)
extrusion('Dark butterfly feature inset',profile,7.18,.04,charcoal)
tube('Pink butterfly wall perimeter',[(x,7.158,z) for x,z in profile+[profile[0]]],.027,pink)

# Moulded ceiling coffers carry the canopy's curves into both wings.
for side in (-1,1):
    for center_y,center_x,span in ((3.8,3.8,1.8),(6.35,4.65,2.38),(8.9,4.75,2.45),(11.35,3.8,1.72)):
        for inset in (0,.075):
            points=[]
            for n in range(73):
                a=math.tau*n/72
                x=side*(center_x+(span-inset)*math.copysign(abs(math.cos(a))**.45,math.cos(a)))
                y=center_y+(1.10-inset)*math.copysign(abs(math.sin(a))**.45,math.sin(a))
                points.append((x,y,4.103-.035*math.cos(a)**2))
            tube('Curved ceiling coffer trim',points,.021 if inset else .026,charcoal)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1] / 'assets/showrooms/faithfully-faded-flared-showroom.glb'), export_format='GLB')
