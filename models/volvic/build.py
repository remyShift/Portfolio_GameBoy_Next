"""Builds Volvic, the cat of Rémy, asleep and curled up, and writes public/models/volvic.glb.

/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py -- --preview models/volvic/preview.jpg

The shapes are rough on purpose: they are joined into one surface, then smoothed, so that no ball or tube shows. The
coat is painted in the vertices, from where each point is on the cat. Coordinates are those of three.js, x to the
right, y up, z towards the front, and turned into those of Blender when the shapes are made.
"""

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector, noise

sys.path.append(str(Path(__file__).resolve().parents[1]))
from lighter import make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "volvic.glb"

GINGER = (0.88, 0.46, 0.15)
STRIPE = (0.6, 0.26, 0.07)
CREAM = (0.97, 0.8, 0.6)
WHITE = (1.0, 0.98, 0.95)
PINK = (0.93, 0.6, 0.6)
INK = (0.18, 0.1, 0.06)

# How much of himself he presses down on the bed: a cat asleep lies heavy.
FLAT = 0.8
# Seen from above, his spine turns around his back, from his neck at the front right to his rump at the front left.
SPINE = [(40, 0.17), (-20, 0.22), (-90, 0.24), (-150, 0.22), (-205, 0.18)]
# From under his rump, around the front of him, its tip under his chin.
TAIL = [(178, 0.38), (148, 0.5), (115, 0.58), (82, 0.6), (50, 0.54), (24, 0.44)]
HEAD = {"at": Vector((0.13, 0.27, 0.35)), "turn": Euler((-0.05, 0.42, -0.42)), "size": 1.22}
# Under his chin, where his chest meets his folded paws.
CHEST = Vector((0.08, 0.15, 0.36))
PAWS = [Vector((-0.02, 0.1, 0.46)), Vector((0.15, 0.1, 0.49))]


def blender(point):
    """From three.js to Blender, whose z is up and whose front is towards -y."""
    return Vector((point.x, -point.z, point.y))


def around(points):
    """[degrees around his middle, distance from it], seen from above, as points on the bed."""
    return [
        Vector((math.cos(math.radians(degrees)) * distance, 0, math.sin(math.radians(degrees)) * distance))
        for degrees, distance in points
    ]


def catmull_rom(points, along):
    """A point of the smooth curve through these points, from 0 at the first to 1 at the last."""
    spans = len(points) - 1
    span = min(int(along * spans), spans - 1)
    local = along * spans - span
    p0, p1, p2, p3 = (points[max(0, min(spans, span + offset))] for offset in (-1, 0, 1, 2))
    return 0.5 * (
        2 * p1
        + (p2 - p0) * local
        + (2 * p0 - 5 * p1 + 4 * p2 - p3) * local**2
        + (3 * p1 - p0 - 3 * p2 + p3) * local**3
    )


def tube(points, thickness, rings=90, sides=20):
    """Vertices and faces of a tube lying on the bed along a curve, as thick as told at each point, flattened."""
    vertices, faces = [], []
    for ring in range(rings + 1):
        along = ring / rings
        middle = catmull_rom(points, along)
        ahead = catmull_rom(points, min(1, along + 0.01)) - catmull_rom(points, max(0, along - 0.01))
        side = Vector((-ahead.z, 0, ahead.x)).normalized()
        radius = thickness(along)
        for corner in range(sides):
            angle = corner / sides * math.tau
            offset = side * math.cos(angle) * radius + Vector((0, math.sin(angle) * radius * FLAT, 0))
            vertices.append(blender(middle + offset + Vector((0, radius * FLAT, 0))))
    for ring in range(rings):
        for corner in range(sides):
            start, next_corner = ring * sides, (corner + 1) % sides
            # Why in this order: the faces look out, and the joining into one surface drops what looks in.
            faces.append((start + corner, start + sides + corner, start + sides + next_corner, start + next_corner))
    # Why closed at both ends: an open tube has no inside, and the joining into one surface would drop it.
    for ring, end in ((0, 0), (rings, 1)):
        middle = catmull_rom(points, end) + Vector((0, thickness(end) * FLAT, 0))
        vertices.append(blender(middle))
        first = ring * sides
        for corner in range(sides):
            pair = (first + corner, first + (corner + 1) % sides)
            faces.append((len(vertices) - 1, *(pair if end else pair[::-1])))
    return vertices, faces


def add_shape(name, vertices, faces):
    shape = bpy.data.meshes.new(name)
    shape.from_pydata(vertices, [], faces)
    part = bpy.data.objects.new(name, shape)
    bpy.context.collection.objects.link(part)
    return part


def add_ball(name, at, radii, turn=Euler()):
    """A ball as wide, high and deep as told, in three.js."""
    shape = bmesh.new()
    bmesh.ops.create_uvsphere(shape, u_segments=32, v_segments=20, radius=1)
    mesh = bpy.data.meshes.new(name)
    shape.to_mesh(mesh)
    part = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(part)
    stretch = Matrix.Diagonal((radii[0], radii[2], radii[1], 1))
    part.matrix_world = Matrix.Translation(blender(at)) @ to_blender(turn) @ stretch
    return part


def to_blender(turn):
    """A turn of three.js, as Blender sees it."""
    swap = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    return swap @ turn.to_matrix().to_4x4() @ swap.inverted()


def in_head(point):
    """A point given in the head, where the head is."""
    return HEAD["at"] + (HEAD["turn"].to_matrix() @ (point * HEAD["size"]))


def body_thickness(along):
    return 0.2 + 0.13 * smoothstep(along, 0, 0.3) - 0.04 * smoothstep(along, 0.8, 1)


def tail_thickness(along):
    return 0.088 + (0.058 - 0.088) * along


def smoothstep(value, low, high):
    part = max(0.0, min(1.0, (value - low) / (high - low)))
    return part * part * (3 - 2 * part)


def build_parts():
    spine, tail = around(SPINE), around(TAIL)
    parts = [
        add_shape("Body", *tube(spine, body_thickness)),
        add_shape("Tail", *tube(tail, tail_thickness, rings=60, sides=14)),
        add_ball("Neck", spine[0] + Vector((0, 0.2 * FLAT, 0)), (0.2, 0.2 * FLAT, 0.2)),
        add_ball("Rump", spine[-1] + Vector((0, 0.29 * FLAT, 0)), (0.29, 0.29 * FLAT, 0.29)),
        add_ball("TailTip", tail[-1] + Vector((0, 0.058 * FLAT, 0)), (0.058, 0.058 * FLAT, 0.058)),
        add_ball("Chest", CHEST, (0.22, 0.15, 0.2)),
        # Why: the middle of the curl, where his sides would leave a hollow.
        add_ball("Middle", Vector((-0.02, 0.24, -0.02)), (0.24, 0.26, 0.24)),
    ]
    size = HEAD["size"]
    parts.append(add_ball("Skull", HEAD["at"], (0.2 * 1.18 * size, 0.2 * 0.9 * size, 0.2 * size), HEAD["turn"]))
    for side in (-1, 1):
        parts.append(add_ball("Cheek", in_head(Vector((side * 0.055, -0.065, 0.15))), (0.07 * size,) * 3))
        parts.append(add_ear(side))
    for paw in PAWS:
        parts.append(add_ball("Paw", paw, (0.065, 0.05, 0.085), Euler((0, 0.3, 0))))
    return parts


def add_ear(side):
    """A cone flattened into a cup, leaning out."""
    shape = bmesh.new()
    bmesh.ops.create_cone(shape, segments=20, radius1=1, radius2=0, depth=1, cap_ends=True)
    mesh = bpy.data.meshes.new("Ear")
    shape.to_mesh(mesh)
    part = bpy.data.objects.new("Ear", mesh)
    bpy.context.collection.objects.link(part)
    size = HEAD["size"]
    turn = Euler((-0.1, side * 0.2, side * -0.38))
    # Why the cone is turned first: Blender makes it along z, the ear stands along the y of three.js.
    upright = to_blender(Euler((0, 0, 0)))
    stretch = Matrix.Diagonal((0.095 * size, 0.095 * size * 0.38, 0.19 * size, 1))
    where = in_head(Vector((side * 0.13, 0.17, -0.02)))
    head_turn = to_blender(HEAD["turn"])
    part.matrix_world = Matrix.Translation(blender(where)) @ head_turn @ to_blender(turn) @ upright @ stretch
    return part


def join(parts):
    bpy.ops.object.select_all(action="DESELECT")
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


def one_surface(cat):
    """Joins the shapes into one skin, smooths where they meet, and gives it the slight unevenness of fur."""
    remesh = cat.modifiers.new("Remesh", "REMESH")
    remesh.mode, remesh.voxel_size = "VOXEL", 0.008
    smooth = cat.modifiers.new("Smooth", "LAPLACIANSMOOTH")
    # Why the volume is kept: smoothed freely, his tail and his paws would melt away.
    smooth.iterations, smooth.lambda_factor, smooth.use_volume_preserve = 8, 0.8, True
    fur = bpy.data.textures.new("Fur", "CLOUDS")
    fur.noise_scale, fur.noise_depth = 0.025, 2
    displace = cat.modifiers.new("Fur", "DISPLACE")
    displace.texture, displace.strength, displace.mid_level = fur, 0.006, 0.5
    decimate = cat.modifiers.new("Lighter", "DECIMATE")
    decimate.ratio = 0.055
    bpy.context.view_layer.objects.active = cat
    for modifier in list(cat.modifiers):
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.ops.object.shade_smooth()


def coat_at(point):
    """The colour of his coat at a point, in three.js."""
    head = HEAD["turn"].to_matrix().inverted() @ (point - HEAD["at"]) / HEAD["size"]
    if (head - Vector((0, -0.03, 0.2))).length < 0.032:
        return PINK
    for side in (-1, 1):
        ear = head - Vector((side * 0.13, 0.17, -0.02))
        if ear.length < 0.17 and head.y > 0.13:
            return PINK if ear.z > 0.01 and abs(ear.x) < 0.035 and abs(ear.y - 0.01) < 0.05 else GINGER
    if head.length < 0.32:
        return face_at(head)
    if any((point - paw).length < 0.12 for paw in PAWS) or (point - CHEST).length < 0.2 or point.y < 0.03:
        return WHITE
    tail = along_the_tail(point)
    if tail is not None:
        return WHITE if tail > 0.86 else (STRIPE if (tail * 7.5) % 1 < 0.32 else GINGER)
    return back_at(point)


TAIL_POINTS = [catmull_rom(around(TAIL), step / 80) for step in range(81)]


def along_the_tail(point):
    """How far along his tail a point is, from 0 to 1, or None if it is not on it."""
    distance, step = min(((point - middle).length, step) for step, middle in enumerate(TAIL_POINTS))
    return step / 80 if distance < tail_thickness(step / 80) + 0.035 and point.y < 0.22 else None


def face_at(head):
    """White muzzle and chin, cream cheeks, an M of stripes on his forehead."""
    if head.z > 0.12 and head.y < -0.04 and abs(head.x) < 0.11:
        return WHITE
    is_forehead = 0.1 < head.y < 0.19 and head.z > 0.06
    if is_forehead and any(abs(head.x - stripe) < 0.012 for stripe in (-0.07, 0, 0.07)):
        return STRIPE
    return GINGER


def back_at(point):
    """Stripes that go across his back, around the curl, wavy, and paler down his sides."""
    angle = math.atan2(point.z, point.x)
    wave = noise.noise(Vector((point.x * 6, point.y * 6, point.z * 6))) * 0.9
    stripe = math.sin(angle * 13 + wave * 2.2)
    height = point.y / 0.5
    # Why not near the middle of the curl: stripes that met there made him a pumpkin.
    outside = math.hypot(point.x, point.z)
    if stripe > 0.5 - 0.25 * noise.noise(point * 9) and height > 0.28 and outside > 0.16:
        return STRIPE
    shade = 0.5 + 0.5 * noise.noise(Vector((point.x * 3, point.y * 3, point.z * 3)))
    return mix(CREAM, GINGER, min(1, height * 1.8) * (0.85 + 0.15 * shade))


def mix(first, second, part):
    return tuple(a + (b - a) * part for a, b in zip(first, second))


def paint(cat):
    colours = cat.data.color_attributes.new("Color", "BYTE_COLOR", "POINT")
    for vertex in cat.data.vertices:
        at = cat.matrix_world @ vertex.co
        colours.data[vertex.index].color_srgb = (*coat_at(Vector((at.x, at.z, -at.y))), 1)


def add_eyes():
    """Two short curves, his eyes shut, drawn on his face in ink."""
    eyes = []
    for side in (-1, 1):
        points = []
        for step in range(9):
            angle = math.pi * (1.15 + 0.7 * step / 8)
            local = Vector((side * 0.088 + math.cos(angle) * 0.045, 0.035 + math.sin(angle) * 0.03, 0.18))
            # Why: pushed out to the surface of the skull, an ellipsoid, so that the line lies on it.
            surface = Vector((local.x / 1.18, local.y / 0.9, local.z))
            local *= 0.205 / surface.length
            points.append(blender(in_head(local)))
        curve = bpy.data.curves.new("Eye", "CURVE")
        curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", 0.009, 2
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for point, position in zip(spline.points, points):
            point.co = (*position, 1)
        eye = bpy.data.objects.new("Eye", curve)
        bpy.context.collection.objects.link(eye)
        bpy.context.view_layer.objects.active = eye
        eye.select_set(True)
        bpy.ops.object.convert(target="MESH")
        colours = eye.data.color_attributes.new("Color", "BYTE_COLOR", "POINT")
        for vertex in eye.data.vertices:
            colours.data[vertex.index].color_srgb = (*INK, 1)
        eyes.append(eye)
    return eyes


def dress(cat):
    """One material, whose colours are in the vertices: the cat is drawn in one go."""
    fur = bpy.data.materials.new("Fur")
    surface = next(node for node in fur.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    surface.inputs["Roughness"].default_value = 0.85
    colour = fur.node_tree.nodes.new("ShaderNodeVertexColor")
    colour.layer_name = "Color"
    fur.node_tree.links.new(colour.outputs["Color"], surface.inputs["Base Color"])
    cat.data.materials.clear()
    cat.data.materials.append(fur)


def preview(cat, path):
    """A picture of him from where the visitor sees him, to judge the shapes without the site."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.render.resolution_x, scene.render.resolution_y = 900, 700
    world = bpy.data.worlds.new("World")
    world.color = (0.9, 0.85, 0.8)
    scene.world = world
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy = 3.5
    sun.rotation_euler = Euler((0.7, 0.2, 0.6))
    scene.collection.objects.link(sun)
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    camera.data.lens = 50
    scene.collection.objects.link(camera)
    camera.location = blender(Vector((0.9, 2.2, 2.4)))
    direction = Vector((0, -0.12, 0.1)) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 85
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
volvic = join(build_parts())
one_surface(volvic)
paint(volvic)
volvic = join([volvic, *add_eyes()])
volvic.name = "Volvic"
dress(volvic)

arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
if "--preview" in arguments:
    preview(volvic, arguments[arguments.index("--preview") + 1])
else:
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT),
        export_format="GLB",
        export_yup=True,
        export_texcoords=False,
        export_vertex_color="MATERIAL",
        export_animations=False,
        export_morph=False,
        export_skins=False,
        export_draco_mesh_compression_enable=False,
    )
    make_lighter(OUTPUT)
print("VOLVIC", len(volvic.data.polygons), "faces")
