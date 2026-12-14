"""Build an entrance display from the staged H.O.E. apparel meshes."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, rgb, roughness, metalness=0):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    bsdf = result.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metalness
    return result

body = material('Graphite painted retail form', (.023, .022, .022), .53)
trousers = material('Neutral charcoal display trousers', (.028, .025, .024), .93)
boots = material('Neutral matte display shoes', (.014, .013, .012), .65)
steel = material('Darkened display steel', (.039, .033, .027), .53, .45)

def loft(name, profiles, finish, facets=44, pleat=0):
    verts = []
    for row, (x, y, z, wx, wy) in enumerate(profiles):
        for col in range(facets):
            theta = 2 * math.pi * col / facets
            ripples = 1 + pleat * (math.cos(7 * theta + 1.2 * row) + .33 * math.sin(11 * theta - row))
            verts.append((x + wx * math.cos(theta) * ripples,
                          y + wy * math.sin(theta) * ripples, z))
    faces = [tuple(reversed(range(facets)))]
    for row in range(len(profiles)-1):
        for col in range(facets):
            i = row * facets + col
            j = row * facets + (col+1) % facets
            faces.append((i,j,j+facets,i+facets))
    faces.append(tuple(range((len(profiles)-1)*facets,len(profiles)*facets)))
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(finish)
    for face in data.polygons:
        face.use_smooth = len(face.vertices) == 4
    return ob

def sphere(name, at, scales, finish):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, location=at)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scales
    ob.data.materials.append(finish)
    for face in ob.data.polygons:
        face.use_smooth = True
    return ob

loft('Beveled floor display base', [
    (0,0,0,.342,.241),(0,0,.008,.352,.251),(0,0,.024,.352,.251),(0,0,.029,.341,.240)
],steel,52)
loft('Trousers high hip',[
    (0,.017,.881,.158,.076),(0,.014,.921,.158,.080),(0,.012,.974,.148,.061),
    (0,.006,1.046,.132,.051)],trousers,pleat=.012)
for side in (-1,1):
    x = side * .096
    y = .021 if side > 0 else -.048
    loft('Tailored display trouser leg',[
        (x*1.05,y,.104,.059,.057),(x*1.05,y,.135,.065,.058),(x,y,.182,.062,.057),
        (x,y*.90,.231,.064,.061),(x*1.03,y*.80,.355,.071,.063),
        (x*1.06,y*.66,.48,.069,.067),(x*1.02,y*.50,.54,.072,.073),
        (x*.93,y*.4,.70,.079,.080),(x*.87,y*.23,.846,.09,.090),
        (x*.71,.021,.942,.082,.072),
    ],trousers,pleat=.028)
    shoe=sphere('Low-profile display shoe',(x*1.05,y-.050,.074),(.064,.137,.047),boots)
    shoe.rotation_euler.z=side*.095
    sphere('Shoe outsole',(x*1.05,y-.054,.042),(.066,.138,.013),steel)
    shift=.013 if side > 0 else -.008
    loft('Mannequin arm',[
        (side*.268,-.015+shift,.855,.031,.023),(side*.277,-.016+shift,.891,.032,.025),
        (side*.287,-.009+shift,.950,.037,.032),(side*.282,.004+shift,1.026,.044,.041),
        (side*.274,.012+shift,1.119,.048,.044),(side*.249,.003,1.225,.052,.045),
        (side*.240,.004,1.290,.052,.039),(side*.208,0,1.359,.045,.030),
        (side*.169,0,1.414,.035,.025)
    ],body)
    palm=sphere('Mannequin palm',(side*.268,-.020+shift,.823),(.031,.023,.046),body)
    palm.rotation_euler.y=side*.10
    for index,height in enumerate((.050,.059,.056,.047)):
        finger=sphere('Relaxed sculpted finger',(side*(.248+.012*index),-.032+shift,.789-height*.21),(.009,.012,height*.58),body)
        finger.rotation_euler.x=.15
    thumb=sphere('Relaxed sculpted thumb',(side*.239,-.037+shift,.814),(.012,.014,.029),body)
    thumb.rotation_euler.y=side*.28

loft('Mannequin neck',[
    (0,.008,1.43,.069,.063),(0,.009,1.483,.061,.055),
    (0,.006,1.542,.056,.054),(0,.006,1.59,.059,.057)
],body)
loft('Abstract sculpted mannequin head',[
    (0,-.021,1.55,.034,.040),(0,-.019,1.567,.050,.057),(0,-.007,1.605,.063,.077),
    (0,.002,1.638,.071,.073),(0,.009,1.671,.075,.076),(0,.011,1.711,.076,.080),
    (0,.013,1.749,.071,.073),(0,.012,1.779,.058,.062),(0,.01,1.804,.028,.030)
],body)
for side in (-1,1):
    sphere('Low-relief sculpted ear',(side*.073,.012,1.646),(.012,.022,.032),body)
nose=sphere('Low-relief sculpted nose',(0,-.071,1.645),(.017,.021,.031),body)
nose.rotation_euler.x = -.26
for side in (-1,1):
    brow=sphere('Low-relief eyebrow plane',(side*.032,-.067,1.674),(.028,.010,.012),body)
    brow.rotation_euler.y=side*.13

def dress(file,name,location,scale):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ROOT/file))
    imported=set(bpy.data.objects)-before
    bpy.ops.object.empty_add(type='PLAIN_AXES',location=(0,0,0))
    root=bpy.context.object
    root.name=name
    for obj in imported:
        if obj.parent not in imported:
            obj.parent=root
    root.location=location
    root.scale=(scale,)*3
    return root

dress('draft-hoe-tee-burnt-orange.glb','Burnt-orange H.O.E. crewneck',(0,0,.923),1.055)
hat=dress('draft-hoe-cap-black.glb','Black embroidered H.O.E. dad hat',(0,.014,1.669),.94)
hat.rotation_euler.z=math.radians(-7)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'draft-hoe-entrance-mannequin.glb'),export_format='GLB',export_image_format='AUTO')

# Export all faces before adding the camera and lights.
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=36
scene.cycles.use_denoising=False
scene.render.resolution_x=600
scene.render.resolution_y=760
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new("Review studio ambient")
scene.world.color=(.25,.25,.25)
center=Vector((0,0,.93))
for at,power,size in [((1.3,-2.4,3.0),225,1.2),((-1.5,-1.3,1.8),100,1.8),((0,1.2,2.6),165,1.6)]:
    bpy.ops.object.light_add(type='AREA',location=at)
    light=bpy.context.object
    light.rotation_euler=(center-light.location).to_track_quat('-Z','Y').to_euler()
    light.data.energy=power
    light.data.size=size
for name,at in [('front',(0,-4.1,1.67)),('angle',(2.5,-4,1.77))]:
    bpy.ops.object.camera_add(location=at)
    camera=bpy.context.object
    camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=2.04
    scene.camera=camera
    scene.render.filepath=str(ROOT/f'mannequin-{name}-review.png')
    bpy.ops.render.render(write_still=True)
