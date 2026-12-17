"""Build the black H.O.E. tank and fleece sweatpants from the catalog silhouettes."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(sys.argv[sys.argv.index("--") + 1])
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, color, roughness, metalness=0):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metalness
    shader.inputs["Specular IOR Level"].default_value = .25
    return result

cotton = material("Black combed cotton jersey", (.011, .010, .011), .92)
fleece = material("Black brushed fleece", (.015, .014, .015), .93)
rib = material("Black coverstitched rib knit", (.010, .009, .010), .94)
thread = material("Dark matching cotton thread", (.014, .013, .014), .94)
beech = material("Satin beech hanger", (.33, .19, .082), .57)
steel = material("Dull nickel hanger hardware", (.105, .100, .090), .46, .61)

print_ink = material("H.O.E. screen print", (1,1,1), .81)
graph = print_ink.node_tree
art = graph.nodes.new("ShaderNodeTexImage")
art.image = bpy.data.images.load(str(OUT / "hoodie-mark.png"))
art.image.pack()
shader = graph.nodes.get("Principled BSDF")
graph.links.new(art.outputs["Color"], shader.inputs["Base Color"])
graph.links.new(art.outputs["Alpha"], shader.inputs["Alpha"])

def group(name):
    result = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(result)
    return result

def shell(name, grid, parent, finish, wrap=False, reverse=False, thickness=0):
    count = len(grid[0])
    limit = count if wrap else count - 1
    faces = []
    for row in range(len(grid)-1):
        for column in range(limit):
            start = count * row
            next_column = (column + 1) % count
            face = (start+column, start+next_column, start+count+next_column, start+count+column)
            faces.append(face[::-1] if reverse else face)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([point for row in grid for point in row], [], faces)
    mesh.update()
    uv = mesh.uv_layers.new()
    for poly in mesh.polygons:
        poly.use_smooth = True
        for index in poly.loop_indices:
            offset = mesh.loops[index].vertex_index
            row, col = divmod(offset, count)
            uv.data[index].uv = (col/(count-1), row/(len(grid)-1))
    result = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(result)
    result.parent = parent
    mesh.materials.append(finish)
    if thickness:
        modifier = result.modifiers.new("Fabric thickness", "SOLIDIFY")
        modifier.thickness = thickness
    return result

def seam(parent, name, points, radius, finish=thread):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 4
    curve.bevel_resolution = 1
    curve.bevel_depth = radius
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points)-1)
    for node, point in zip(spline.bezier_points, points):
        node.co = point
        node.handle_left_type = "AUTO"
        node.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(finish)
    return obj

def interpolate(table, index):
    for first, second in zip(table, table[1:]):
        if index <= second[0]:
            fraction = (index-first[0])/(second[0]-first[0])
            return tuple(a+(b-a)*fraction for a,b in zip(first[1:],second[1:]))
    return table[-1][1:]

def mark(parent, center_x, center_z, width, contour):
    height = width*art.image.size[1]/art.image.size[0]
    grid = []
    for row in range(17):
        z = center_z + height*(row/16-.5)
        grid.append([(x, contour(x,z)-.0025,z)
                     for col in range(21) for x in [center_x+width*(col/20-.5)]])
    shell("Official placement of chest or thigh print", grid, parent, print_ink)

tank = group("Tank display")
tank_profile = [
    (.014,.239,.053),(.094,.231,.060),(.212,.224,.064),
    (.360,.228,.069),(.448,.234,.062),(.492,.197,.061),
    (.545,.168,.052),(.617,.138,.045),(.680,.120,.039),(.692,.114,.038),
]

def tank_depth(x, z):
    width, depth = interpolate(tank_profile, z)
    u = max(-1, min(1, x/width))
    drape = (.003*math.cos(11*u+9*z)+.002*math.sin(15*u-22*z))*(1-u*u)
    return depth*max(0, 1-u*u)**.62 + drape

for front in [True, False]:
    panel = []
    for row in range(33):
        points = []
        for col in range(41):
            u = col/20-1
            neck = .523 if front else .662
            neckline = neck + (.692-neck)*min(1, (abs(u)/.61)**2)
            z = .014 + (neckline - .013*max(0, (abs(u)-.62)/.38) - .014)*row/32
            x = u*interpolate(tank_profile,z)[0]
            points.append((x,(-1 if front else .82)*tank_depth(x,z),z))
        panel.append(points)
    shell("Tank front" if front else "Tank back", panel, tank, cotton, reverse=not front, thickness=.0017)
    seam(tank,"Bound scoop neckline",panel[-1][8:33:2],.0024,rib)
    seam(tank,"Double needle hem",panel[0][::4],.0015,rib)
    for edge in [0,-1]:
        seam(tank,"Bound arm opening",[row[edge] for row in panel[22::2]],.0023,rib)
mark(tank,0,.326,.270,lambda x,z: -tank_depth(x,z))
for side in [-1,1]:
    seam(tank,"Shaped beech shoulder",[(0,.022,.692),(side*.075,.016,.679),
         (side*.132,.012,.655)],.009,beech)
seam(tank,"Tank hanger hook",[(0,.020,.689),(0,.020,.737),(.012,.020,.754),
     (.035,.020,.752),(.043,.020,.735)],.0034,steel)

pants = group("Jogger display")
legs = [
    (.020,.130,.059,.038),(.069,.131,.062,.044),(.105,.132,.077,.057),
    (.209,.130,.087,.067),(.393,.125,.096,.072),(.555,.119,.109,.079),
    (.675,.111,.120,.091),(.746,.111,.126,.098),(.829,.108,.123,.097),
]
seat = [(.756,.211,.096),(.820,.226,.105),(.916,.211,.098),(.949,.194,.088),(.995,.190,.083)]

def ellipse(profile, x_center=0, fabric=True):
    z,w,d = profile
    return [
        (x_center+(w+fold)*math.sin(a), -(d+fold)*math.cos(a), z+.0015*math.cos(3*a))
        for a in (j*math.tau/42 for j in range(42))
        for fold in [(.004 if fabric else .001)*math.sin(8*a+16*z)+.002*math.sin(5*a-28*z)]
    ]

shell("Seat with cinched waist", [ellipse((z,*interpolate(seat,z))) for z in
      [.756+i*(.949-.756)/16 for i in range(17)]], pants, fleece, wrap=True, thickness=.002)
shell("Elastic ribbed waistband", [ellipse((z,*interpolate(seat,z)), fabric=False) for z in
      [.949+i*(.995-.949)/6 for i in range(7)]], pants, rib, wrap=True, thickness=.003)
for side in [-1,1]:
    rows = []
    for i in range(29):
        z = .020 + i*(.829-.020)/28
        x,w,d = interpolate(legs,z)
        rows.append(ellipse((z,w,d),side*x))
    shell("Tapered jogger leg",rows[2:],pants,fleece,wrap=True,thickness=.002)
    shell("Elastic ankle cuff",rows[:3],pants,rib,wrap=True,thickness=.003)
    seam(pants,"Angled welt pocket",[(side*.180,-.064,.917),(side*.202,-.056,.875),
         (side*.220,-.040,.834)],.0023)
    seam(pants,"Outer coverstitch",[(side*(x+w),0,z) for z,x,w,d in legs[1:7]],.0014)
    seam(pants,"Waist hanger clip",[(side*.132,0,.985),(side*.132,0,1.032)],.007,steel)

# Project the thigh print onto the exported cloth front, including its folds.
bpy.context.view_layer.update()
cloth_surfaces = [
    BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())
    for obj in pants.children
    if obj.type == "MESH" and obj.name.startswith(("Seat", "Tapered jogger leg"))
]

def thigh_depth(x, z):
    origin = Vector((x, -.4, z))
    direction = Vector((0, 1, 0))
    hits = [surface.ray_cast(origin, direction)[0] for surface in cloth_surfaces]
    return min(hit.y for hit in hits if hit is not None)

mark(pants,.159,.739,.078,thigh_depth)
for shift in [-1,1]:
    seam(pants,"Waist drawcord",[(-shift*.015,-.091,.972),(shift*.014,-.108,.959),
         (shift*.029,-.108,.937),(shift*.035,-.102,.917)],.0032,rib)
seam(pants,"Beech clip hanger",[( -.153,0,1.033),(0,0,1.035),(.153,0,1.033)],.010,beech)
seam(pants,"Clip hanger hook",[(0,0,1.031),(0,0,1.064),(.015,0,1.080),(.037,0,1.078),
     (.045,0,1.059)],.0034,steel)

bpy.ops.object.select_all(action="DESELECT")
for obj in bpy.context.scene.objects:
    if obj.type == "CURVE":
        obj.select_set(True)
bpy.context.view_layer.objects.active = next(obj for obj in bpy.context.scene.objects if obj.type == "CURVE")
bpy.ops.object.convert(target="MESH")
bpy.ops.export_scene.gltf(filepath=str(OUT / "draft-hoe-tank-and-joggers.glb"),
                          export_format="GLB", export_yup=True, export_image_format="AUTO")
