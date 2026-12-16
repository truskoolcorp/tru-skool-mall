"""Model the stocked H.O.E. pullover in a hanging pose. Run with Blender 4.3+."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
OUTPUT = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else ROOT
OUTPUT.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

def surface(name, color, roughness):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Specular IOR Level"].default_value = .28
    return result

fleece = surface("H.O.E. brushed fleece", (.010, .009, .010), .92)
rib = surface("H.O.E. rib knit", (.010, .009, .010), .94)
seam = surface("H.O.E. seam thread", (.012, .011, .012), .97)
cord = surface("H.O.E. flat drawcord", (.011, .010, .011), .95)
metal = surface("Dark nickel drawcord eyelet", (.075, .065, .060), .44)
metal.node_tree.nodes.get("Principled BSDF").inputs["Metallic"].default_value = .66
beech = surface("Satin beech hanger", (.36, .21, .096), .57)

# Tangent-space yarn normals repeat at the mesh's UV scale.
def textile_normal(material, name, knit=False):
    image = bpy.data.images.new(name, width=64, height=64, alpha=False)
    image.colorspace_settings.name = "Non-Color"
    pixels = []
    for y in range(64):
        for x in range(64):
            warp = 2 * math.pi * x / 16
            weft = 2 * math.pi * y / 16
            nx = (.34 if knit else .21) * math.sin(warp) * (.83 + .17 * math.cos(weft))
            ny = (.06 if knit else .17) * math.sin(weft) * (.73 + .27 * math.cos(warp))
            nz = math.sqrt(1 - nx * nx - ny * ny)
            pixels.extend((nx * .5 + .5, ny * .5 + .5, nz * .5 + .5, 1))
    image.pixels.foreach_set(pixels)
    image.pack()
    nodes = material.node_tree.nodes
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    normal = nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = .32 if knit else .26
    material.node_tree.links.new(texture.outputs["Color"], normal.inputs["Color"])
    material.node_tree.links.new(normal.outputs["Normal"], nodes.get("Principled BSDF").inputs["Normal"])

textile_normal(fleece, "Fleece yarn micro-normal")
textile_normal(rib, "Rib knit micro-normal", knit=True)

def quad_surface(name, rows, material, loop=False, uv_scale=(1, 1), thickness=0):
    columns = len(rows[0])
    width = columns if loop else columns - 1
    faces = []
    uvs = []
    for row in range(len(rows) - 1):
        for column in range(width):
            nxt = (column + 1) % columns
            faces.append((row * columns + column, row * columns + nxt,
                          (row + 1) * columns + nxt, (row + 1) * columns + column))
            u, v = uv_scale[0] / width, uv_scale[1] / (len(rows) - 1)
            uvs.append(((column*u,row*v),((column+1)*u,row*v),
                        ((column+1)*u,(row+1)*v),(column*u,(row+1)*v)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([p for row in rows for p in row], [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    uv = mesh.uv_layers.new()
    for poly, coords in zip(mesh.polygons, uvs):
        poly.use_smooth = True
        for index, point in zip(poly.loop_indices, coords):
            uv.data[index].uv = point
    if thickness:
        solid = obj.modifiers.new("Cloth thickness", "SOLIDIFY")
        solid.thickness = thickness
        solid.offset = -.5
    return obj

def path(name, points, radius, material):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 12
    curve.bevel_resolution = 3
    curve.bevel_depth = radius
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for control, point in zip(spline.bezier_points, points):
        control.co = point
        control.handle_left_type = control.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj

def blend_profiles(profiles, steps=3):
    for a, b in zip(profiles, profiles[1:]):
        for index in range(steps):
            t = index / steps
            yield tuple(v + (w - v) * t for v, w in zip(a, b))
    yield profiles[-1]

body_profiles = [
    (.075,.233,.087), (.100,.247,.094), (.146,.257,.103),
    (.249,.252,.106), (.359,.247,.101), (.455,.265,.099),
    (.528,.278,.094), (.607,.265,.079), (.649,.237,.069),
    (.681,.160,.065), (.696,.109,.067)
]

def torso(z, width, depth, angle, pleat=1):
    front = math.cos(angle)
    side = math.sin(angle)
    radial = (.005 * math.sin(9*angle - z*13) + .004 * math.sin(6*angle + z*23))
    taper = .30 + .70 * (1 - abs(front))
    sweep = .004 * math.sin(10*z)
    x = side * (width + radial * taper * pleat) + sweep
    y = -front * (depth + radial * taper * pleat) + .010 * (1 - z)
    return (x, y, z)

def body_ring(profile):
    return [torso(*profile, i * math.tau / 64) for i in range(64)]

quad_surface("Draped pullover body", [body_ring(p) for p in blend_profiles(body_profiles)],
             fleece, loop=True, uv_scale=(19, 11), thickness=.003)

def front_at(x, z):
    for a, b in zip(body_profiles, body_profiles[1:]):
        if a[0] <= z <= b[0]:
            t = (z-a[0])/(b[0]-a[0])
            width = a[1] + t*(b[1]-a[1])
            depth = a[2] + t*(b[2]-a[2])
            angle = math.asin(max(-.999, min(.999, (x-.004*math.sin(10*z))/width)))
            return torso(z, width, depth, angle)[1]
    raise ValueError(z)

hem = []
for i in range(9):
    z = .019 + .061*i/8
    hem.append([
        ((.225+.010*i/8+.001*math.cos(32*a))*math.sin(a),
         -(.084+.003*i/8+.001*math.cos(32*a))*math.cos(a)+.009,z)
        for a in (j*math.tau/96 for j in range(96))
    ])
quad_surface("Ribbed waistband", hem, rib, loop=True, uv_scale=(20, 2), thickness=.003)

for side in [-1, 1]:
    sleeve_profiles = [
        (.155,.012,.642,.040,.043), (.203,.009,.618,.064,.055),
        (.266,.012,.589,.109,.088),
        (.305,.025,.531,.104,.083), (.330,.031,.457,.094,.076),
        (.347,.030,.367,.089,.068), (.357,.017,.290,.082,.067),
        (.360,-.005,.227,.077,.061), (.357,-.026,.167,.068,.051),
        (.348,-.049,.107,.052,.044)
    ]
    def sleeve_row(p, is_rib=False):
        x,y,z,w,d = p
        row = []
        for j in range(48):
            a = math.tau*j/48
            fold = .0012*math.cos(16*a) if is_rib else (
                .006*math.sin(6*a+z*44)+.0035*math.sin(4*a-z*55)
            ) * (.40 + .60 * math.exp(-((z-.29)/.15)**2))
            row.append((side*x+math.sin(a)*(w+fold),y-math.cos(a)*(d+fold),
                        z+side*.20*math.sin(a)*w))
        return row
    quad_surface("Dropped left sleeve" if side < 0 else "Dropped right sleeve",
                 [sleeve_row(p) for p in reversed(list(blend_profiles(sleeve_profiles, 4)))], fleece,
                 loop=True, uv_scale=(10, 9), thickness=.003)
    cuffs = [( .343,-.067,.048,.047,.039),(.348,-.056,.089,.049,.042), sleeve_profiles[-1]]
    quad_surface("Open rib cuff", [sleeve_row(p, True) for p in blend_profiles(cuffs)],
                 rib, loop=True, uv_scale=(9, 2), thickness=.004)

# Kangaroo pocket has two free side edges and sewn upper and lower edges.
pocket = []
for i in range(13):
    t = i/12
    z = .107 + .134*t
    span = .173 - .047*t
    pocket.append([
        (x, front_at(x,z) - (.005 + .021*math.sin(math.pi*t)*(1 - .5*abs(u))), z)
        for u in (j/12 - 1 for j in range(25)) for x in [u*span]
    ])
quad_surface("Kangaroo pocket", pocket, fleece, uv_scale=(6,3), thickness=.003)
for points in [pocket[0], pocket[-1], [r[0] for r in pocket], [r[-1] for r in pocket]]:
    path("Pocket edge topstitch", points[::2], .0016, seam)

# The hood is down. The outer shell folds into a shallow opening behind the neckline.
hood_profiles = [
    (.082,-.005,.648,.114),(.114,.001,.676,.123),(.136,.018,.714,.118),
    (.135,.044,.729,.100),(.129,.065,.711,.076),(.098,.084,.681,.045),
]
def hood_row(p):
    w,y,z,d = p
    return [(w*math.sin(a),y-d*math.cos(a)+.006*math.cos(3*a),
             z+.026*math.cos(2*a)+.005*math.sin(5*a))
            for a in (j*math.tau/60 for j in range(60))]
quad_surface("Hood down with turned opening", [hood_row(p) for p in blend_profiles(hood_profiles,4)],
             fleece, loop=True, uv_scale=(12, 6), thickness=.004)
opening = hood_row(hood_profiles[-1])
path("Folded hood edge", opening[::3] + [opening[0]], .003, seam)

for side, end in [(-1,.429),(1,.395)]:
    x = side*.069
    eye = (x,-.123,.671)
    points = [(x+.005*math.cos(i*math.tau/16),eye[1],eye[2]+.005*math.sin(i*math.tau/16))
              for i in range(17)]
    path("Drawcord eyelet", points, .00125, metal)
    path("Hood drawcord", [eye,(x*1.04,-.135,.633),(x*1.12,-.121,.553),
                           (x*.98,-.117,.486),(x*1.15,-.127,end)], .0038, cord)
    path("Drawcord tip", [(x*1.15,-.127,end),(x*1.15,-.127,end-.013)], .0035, metal)

# The print follows the chest curvature and uses the official artwork.
mark = surface("Official H.O.E. screen print", (1,1,1), .83)
nodes = mark.node_tree.nodes
art = nodes.new("ShaderNodeTexImage")
art.image = bpy.data.images.load(str(OUTPUT / "hoodie-mark.png"))
art.image.pack()
shader = nodes.get("Principled BSDF")
mark.node_tree.links.new(art.outputs["Color"], shader.inputs["Base Color"])
mark.node_tree.links.new(art.outputs["Alpha"], shader.inputs["Alpha"])
print_rows = []
logo_width = .252
logo_height = logo_width * art.image.size[1]/art.image.size[0]
for i in range(25):
    z = .452 - logo_height/2 + logo_height*i/24
    row = []
    for j in range(33):
        x = logo_width*(j/32-.5)
        row.append((x,front_at(x,z)-.0034,z))
    print_rows.append(row)
quad_surface("Chest print on the fleece", print_rows, mark)

for side in [-1,1]:
    path("Shaped beech hanger arm", [(0,.002,.676),(side*.095,.000,.654),
                                    (side*.19,.000,.619),(side*.231,.003,.602)], .012, beech)
path("Nickel hanger hook", [(0,.002,.670),(0,.002,.750),(.008,.002,.779),
                            (.035,.002,.788),(.054,.002,.778),(.058,.002,.757)], .004, metal)

# Convert the modeled seams to triangle meshes for reliable export.
bpy.ops.object.select_all(action="DESELECT")
for obj in bpy.context.scene.objects:
    if obj.type == "CURVE":
        obj.select_set(True)
bpy.context.view_layer.objects.active = next(obj for obj in bpy.context.scene.objects if obj.type == "CURVE")
bpy.ops.object.convert(target="MESH")

bpy.ops.export_scene.gltf(filepath=str(OUTPUT / "draft-hoe-premium-hoodie-black.glb"),
                          export_format="GLB",export_yup=True,export_image_format="AUTO")
