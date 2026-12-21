"""Builds Volvic, the cat of Rémy, asleep, and writes public/models/volvic.glb.

/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py -- --proposals out/

The poses are in `poses.py`, as rough shapes: they are joined into one surface, then smoothed, so that no ball or tube
shows. The coat is painted in the vertices, from where each point is on the cat. `--proposals` builds every pose side
by side in one .blend, with a picture of each, to choose from before anything is exported.
"""

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector, noise

sys.path.append(str(Path(__file__).resolve().parents[1]))
sys.path.append(str(Path(__file__).resolve().parent))
from lighter import make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.
from poses import POSES  # noqa: E402

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "volvic.glb"
# The pose of the site, which Rémy chose among the proposals on 21 December 2026.
CHOSEN = "OnTheSide"

GINGER = (0.88, 0.46, 0.15)
STRIPE = (0.6, 0.26, 0.07)
WHITE = (1.0, 0.98, 0.95)
PINK = (0.93, 0.6, 0.6)
INK = (0.18, 0.1, 0.06)
# Of the paw at the end of each leg, and of the tip of his tail.
PAW, TAIL_TIP = 0.065, 0.86


def blender(point):
    """From three.js to Blender, whose z is up and whose front is towards -y."""
    return Vector((point.x, -point.z, point.y))


def three(point):
    return Vector((point.x, point.z, -point.y))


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
    """Vertices and faces of a closed tube along a curve, as thick across and up as told at each point."""
    vertices, faces = [], []
    for ring in range(rings + 1):
        along = ring / rings
        middle = catmull_rom(points, along)
        ahead = catmull_rom(points, min(1, along + 0.01)) - catmull_rom(points, max(0, along - 0.01))
        side = Vector((-ahead.z, 0, ahead.x)).normalized()
        upward = side.cross(ahead).normalized()
        upward = upward if upward.y >= 0 else -upward
        across, up = thickness(along)
        for corner in range(sides):
            angle = corner / sides * math.tau
            vertices.append(blender(middle + side * math.cos(angle) * across + upward * math.sin(angle) * up))
    for ring in range(rings):
        start = ring * sides
        for corner in range(sides):
            next_corner = (corner + 1) % sides
            faces.append((start + corner, start + sides + corner, start + sides + next_corner, start + next_corner))
    # Why closed at both ends: an open tube has no inside, and the joining into one surface would drop it.
    for ring, end in ((0, 0), (rings, 1)):
        vertices.append(blender(catmull_rom(points, end)))
        first = ring * sides
        for corner in range(sides):
            pair = (first + corner, first + (corner + 1) % sides)
            faces.append((len(vertices) - 1, *(pair if end else pair[::-1])))
    return vertices, faces


def add_shape(name, vertices, faces):
    shape = bpy.data.meshes.new(name)
    shape.from_pydata(vertices, [], faces)
    shape.validate()
    part = bpy.data.objects.new(name, shape)
    bpy.context.collection.objects.link(part)
    turned_out(part)
    return part


def turned_out(part):
    """Why: a tube can go either way, and the joining into one surface drops a shape whose faces look in."""
    shape = bmesh.new()
    shape.from_mesh(part.data)
    bmesh.ops.recalc_face_normals(shape, faces=shape.faces)
    shape.to_mesh(part.data)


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


def in_head(pose, point):
    """A point given in the head, where the head is."""
    return pose.head_at + (pose.head_turn.to_matrix() @ (point * pose.head_size))


def build_parts(pose):
    parts = [add_shape("Body", *tube(pose.spine, pose.body))]
    small, tip = pose.tail_size
    parts.append(add_shape("Tail", *tube(pose.tail, lambda along: (small + (tip - small) * along,) * 2, 60, 14)))
    parts.append(add_ball("TailTip", pose.tail[-1], (tip, tip, tip)))
    for at, radii in pose.lumps:
        parts.append(add_ball("Lump", at, radii))
    for leg in pose.legs:
        parts.append(add_shape("Leg", *tube(leg, lambda along: (0.058 - 0.012 * along,) * 2, 30, 12)))
        parts.append(add_ball("Paw", leg[-1], (PAW, PAW * 0.7, PAW * 1.3), Euler((0, 0.3, 0))))
    size = pose.head_size
    parts.append(add_ball("Skull", pose.head_at, (0.2 * 1.18 * size, 0.2 * 0.9 * size, 0.2 * size), pose.head_turn))
    for side in (-1, 1):
        parts.append(add_ball("Cheek", in_head(pose, Vector((side * 0.055, -0.065, 0.15))), (0.07 * size,) * 3))
    for side in pose.ears:
        parts.append(add_ear(pose, side))
    return parts


def add_ear(pose, side):
    """A cone flattened into a cup, leaning out."""
    shape = bmesh.new()
    bmesh.ops.create_cone(shape, segments=20, radius1=1, radius2=0, depth=1, cap_ends=True)
    mesh = bpy.data.meshes.new("Ear")
    shape.to_mesh(mesh)
    part = bpy.data.objects.new("Ear", mesh)
    bpy.context.collection.objects.link(part)
    size = pose.head_size
    stretch = Matrix.Diagonal((0.095 * size, 0.095 * size * 0.38, 0.19 * size, 1))
    where = in_head(pose, Vector((side * 0.13, 0.17, -0.02)))
    leaning = to_blender(Euler((-0.1, side * 0.2, side * -0.38)))
    part.matrix_world = Matrix.Translation(blender(where)) @ to_blender(pose.head_turn) @ leaning @ stretch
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


class Coat:
    """The colour of his coat at each point, from where it is on him."""

    def __init__(self, pose):
        self.pose = pose
        self.spine = [catmull_rom(pose.spine, step / 120) for step in range(121)]
        self.tail = [catmull_rom(pose.tail, step / 80) for step in range(81)]
        self.paws = [leg[-1] for leg in pose.legs]

    def at(self, point):
        pose = self.pose
        head = pose.head_turn.to_matrix().inverted() @ (point - pose.head_at) / pose.head_size
        if (head - Vector((0, -0.03, 0.2))).length < 0.032:
            return PINK
        for side in pose.ears:
            ear = head - Vector((side * 0.13, 0.17, -0.02))
            if ear.length < 0.17 and head.y > 0.13:
                return PINK if ear.z > 0.01 and abs(ear.x) < 0.035 and abs(ear.y - 0.01) < 0.05 else GINGER
        if head.length < 0.32:
            return face_at(head)
        if any((point - paw).length < 0.1 for paw in self.paws):
            return WHITE
        if any((point - middle).length < radius for middle, radius in pose.white):
            return WHITE
        tail = self.along_the_tail(point)
        if tail is not None:
            return WHITE if tail > TAIL_TIP else (STRIPE if (tail * 7.5) % 1 < 0.32 else GINGER)
        return self.body_at(point)

    def along_the_tail(self, point):
        distance, step = min(((point - middle).length, step) for step, middle in enumerate(self.tail))
        return step / 80 if distance < self.pose.tail_size[0] + 0.03 else None

    def body_at(self, point):
        """Stripes across his back, wavy, and white where his belly faces."""
        _, step = min(((point - middle).length, step) for step, middle in enumerate(self.spine))
        offset = (point - self.spine[step]).normalized()
        facing = offset.dot(self.pose.belly(point, offset))
        if facing > 0.72:
            return WHITE
        wave = noise.noise(point * 6) * 1.4
        stripe = math.sin((step / 120) * 9 * math.tau + wave)
        return STRIPE if stripe > 0.45 - 0.25 * noise.noise(point * 9) and facing < 0.1 else GINGER


def face_at(head):
    """White muzzle and chin, three short stripes on his forehead."""
    if head.z > 0.12 and head.y < -0.04 and abs(head.x) < 0.11:
        return WHITE
    is_forehead = 0.1 < head.y < 0.19 and head.z > 0.06
    if is_forehead and any(abs(head.x - stripe) < 0.012 for stripe in (-0.07, 0, 0.07)):
        return STRIPE
    return GINGER


def paint(cat, pose):
    coat = Coat(pose)
    colours = cat.data.color_attributes.new("Color", "BYTE_COLOR", "POINT")
    for vertex in cat.data.vertices:
        colours.data[vertex.index].color_srgb = (*coat.at(three(cat.matrix_world @ vertex.co)), 1)


def add_eyes(pose):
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
            points.append(blender(in_head(pose, local)))
        eyes.append(ink_line(points))
    return eyes


def ink_line(points):
    curve = bpy.data.curves.new("Eye", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", 0.009, 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, position in zip(spline.points, points):
        point.co = (*position, 1)
    line = bpy.data.objects.new("Eye", curve)
    bpy.context.collection.objects.link(line)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = line
    line.select_set(True)
    bpy.ops.object.convert(target="MESH")
    colours = line.data.color_attributes.new("Color", "BYTE_COLOR", "POINT")
    for vertex in line.data.vertices:
        colours.data[vertex.index].color_srgb = (*INK, 1)
    return line


def fur_material():
    """One material, whose colours are in the vertices: the cat is drawn in one go."""
    fur = bpy.data.materials.new("Fur")
    surface = next(node for node in fur.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    surface.inputs["Roughness"].default_value = 0.85
    colour = fur.node_tree.nodes.new("ShaderNodeVertexColor")
    colour.layer_name = "Color"
    fur.node_tree.links.new(colour.outputs["Color"], surface.inputs["Base Color"])
    return fur


def build(pose):
    cat = join(build_parts(pose))
    one_surface(cat)
    paint(cat, pose)
    cat = join([cat, *add_eyes(pose)])
    cat.name = f"Volvic_{pose.name}"
    cat.data.materials.clear()
    cat.data.materials.append(fur_material())
    return cat


def stage(scene):
    """A light and a camera from where the visitor sees the empty box: above, in front, a little on the right."""
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.render.resolution_x, scene.render.resolution_y = 900, 700
    scene.render.image_settings.file_format = "JPEG"
    world = bpy.data.worlds.new("World")
    world.color = (0.95, 0.85, 0.86)
    scene.world = world
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy = 3.5
    sun.rotation_euler = Euler((0.7, 0.2, 0.6))
    scene.collection.objects.link(sun)
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    camera.data.lens = 50
    scene.collection.objects.link(camera)
    scene.camera = camera
    return camera


def look_at(camera, target):
    camera.location = target + blender(Vector((0.9, 2.2, 2.4)))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()


def proposals(folder):
    """Every pose side by side, each in its collection, a picture of each, and the .blend to open in Blender."""
    folder.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    camera = stage(scene)
    cats = []
    for index, pose in enumerate(POSES.values()):
        collection = bpy.data.collections.new(pose.name)
        scene.collection.children.link(collection)
        layer = bpy.context.view_layer.layer_collection.children[pose.name]
        bpy.context.view_layer.active_layer_collection = layer
        cat = build(pose)
        cat.location.x = index * 2.0
        cats.append((pose, cat))
    for pose, cat in cats:
        for _, other in cats:
            other.hide_render = other is not cat
        look_at(camera, blender(Vector((cat.location.x, 0.1, 0.12))))
        scene.render.filepath = str(folder / f"{pose.name}.jpg")
        bpy.ops.render.render(write_still=True)
    for _, cat in cats:
        cat.hide_render = False
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / "volvic-proposals.blend"))


def export(pose):
    build(pose)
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


bpy.ops.wm.read_factory_settings(use_empty=True)
arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
if "--proposals" in arguments:
    proposals(Path(arguments[arguments.index("--proposals") + 1]).resolve())
else:
    export(POSES[CHOSEN])
