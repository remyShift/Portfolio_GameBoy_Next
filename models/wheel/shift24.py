"""Builds the miniature of the convenience store again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/shift24.py

It replaces `Miniature_Shift24` and `Shift24_Door`, and what was changed by hand in them is lost. It needs a build of the
site (`pnpm build`), for the typeface of the sign, and a Mac, for the one of the Korean and of the small "24".

A miniature is seen from the front: x to the right, z up, and y from its back, at 0, to the visitor, negative.
"""

import math
import random
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

NAME = "Miniature_Shift24"
DOOR = "Shift24_Door"
BUILT_FONTS = Path(__file__).resolve().parents[2] / ".next" / "static" / "media"
HEAVY = "/System/Library/Fonts/Supplemental/Arial Black.ttf"
KOREAN = "/System/Library/Fonts/AppleSDGothicNeo.ttc"

# The colours of the page: black, white, steel and one green. Red is for small things only.
COLOURS = {
    "Night": "#24272a",
    "Brick": "#4f3531",
    "Brick_Light": "#65443d",
    "Stone": "#9ba19e",
    "Pavement": "#4c5154",
    "Green": "#0b5a43",
    "Green_Dark": "#084634",
    "White": "#fbfdf9",
    "Glow": "#ffedc0",
    "Glass": "#dbe5e2",
    "Red": "#b3392b",
    "Ink": "#15181a",
    "Window": "#22333d",
    "Pale": "#c9d2cd",
    "Mustard": "#c79a4a",
}
SLOTS = {colour: slot for slot, colour in enumerate(COLOURS)}
# Twice in the list, twice as often on the shelves.
GOODS = ("Green", "Green", "Green_Dark", "White", "White", "Pale", "Pale", "Stone", "Red", "Mustard")

HALF_WIDTH = 0.55
SHOP_FRONT = -0.44
ROOF = 0.78
STRIPES = 10

# The same goods and the same bricks each time.
chance = random.Random(24)
shape = bmesh.new()


def linear(colour):
    channels = [int(colour[start : start + 2], 16) / 255 for start in (1, 3, 5)]
    return (*(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels), 1)


def material_of(colour):
    name = f"Shift24_{colour}"
    material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    material.use_nodes = True
    surface = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    surface.inputs["Base Color"].default_value = linear(COLOURS[colour])
    surface.inputs["Roughness"].default_value = 0.7
    material.diffuse_color = linear(COLOURS[colour])
    return material


def add(part, colour):
    for face in part.faces:
        face.material_index = SLOTS[colour]
    passing = bpy.data.meshes.new("Part")
    part.to_mesh(passing)
    part.free()
    shape.from_mesh(passing)
    bpy.data.meshes.remove(passing)


def box(colour, x, y, z, bevel=0):
    """Each axis goes from a side to the other."""
    part = bmesh.new()
    bmesh.ops.create_cube(part, size=1)
    size = [abs(end - start) for start, end in (x, y, z)]
    middle = [(start + end) / 2 for start, end in (x, y, z)]
    placed = Matrix.Translation(middle) @ Matrix.Diagonal((*size, 1))
    bmesh.ops.transform(part, matrix=placed, verts=part.verts)
    if bevel:
        bmesh.ops.bevel(part, geom=part.edges[:], offset=bevel, segments=1, affect="EDGES")
    add(part, colour)


def cone(colour, at, radii, height, sides, turned=Matrix()):
    """The first radius is the one of its foot."""
    part = bmesh.new()
    bmesh.ops.create_cone(part, cap_ends=True, segments=sides, radius1=radii[0], radius2=radii[1], depth=height)
    bmesh.ops.transform(part, matrix=Matrix.Translation(at) @ turned, verts=part.verts)
    add(part, colour)


def disc(colour, at, radius, depth, sides):
    """Faces the visitor."""
    cone(colour, at, (radius, radius), depth, sides, Matrix.Rotation(math.pi / 2, 4, "X"))


def beam(colour, x, profile):
    """An outline in y and z, pulled along x."""
    part = bmesh.new()
    start, end = ([part.verts.new((side, y, z)) for y, z in profile] for side in x)
    for corner in range(len(profile)):
        following = (corner + 1) % len(profile)
        part.faces.new((start[corner], start[following], end[following], end[corner]))
    part.faces.new(start[::-1])
    part.faces.new(end)
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    add(part, colour)


def lettering(words, colour, font, at, size, resolution=2, bold=0):
    """Words that fill this width and this height, whatever the font."""
    curve = bpy.data.curves.new("Lettering", "FONT")
    curve.body = words
    curve.font = font
    curve.align_x = curve.align_y = "CENTER"
    curve.resolution_u = resolution
    curve.extrude = 0.004
    curve.offset = bold
    written = bpy.data.objects.new("Lettering", curve)
    bpy.context.scene.collection.objects.link(written)
    bpy.context.view_layer.update()

    part = bmesh.new()
    part.from_mesh(written.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh())
    low = Vector([min(corner.co[axis] for corner in part.verts) for axis in (0, 1)] + [0])
    high = Vector([max(corner.co[axis] for corner in part.verts) for axis in (0, 1)] + [0])
    scale = Matrix.Diagonal((size[0] / (high.x - low.x), size[1] / (high.y - low.y), 1, 1))
    upright = Matrix.Translation(at) @ Matrix.Rotation(math.pi / 2, 4, "X")
    bmesh.ops.transform(part, matrix=upright @ scale @ Matrix.Translation(-(low + high) / 2), verts=part.verts)
    # Nobody sees the back of the letters.
    bmesh.ops.delete(part, geom=[face for face in part.faces if face.normal.y > 0.5], context="FACES")
    add(part, colour)
    bpy.data.objects.remove(written)
    bpy.data.curves.remove(curve)


def font_of_the_sign():
    """The italic Archivo of the logo, as next/font downloads it. Its files have no name to know them by, and `.p.` is
    the Latin alphabet."""
    for file in sorted(BUILT_FONTS.glob("*.p.*.woff2")):
        font = bpy.data.fonts.load(str(file))
        if font.name.startswith("Archivo ") and "Italic" in font.name:
            return font
        bpy.data.fonts.remove(font)
    raise SystemExit(f"The italic Archivo is not in {BUILT_FONTS}: run `pnpm build` first.")


def pavement():
    edge = HALF_WIDTH + 0.02
    box("Pavement", (-edge, edge), (0, -0.76), (-0.91, -0.85), 0.012)
    box("Stone", (-edge, edge), (-0.735, -0.765), (-0.912, -0.835), 0.008)


def shop():
    inside = HALF_WIDTH - 0.05
    box("Night", (-HALF_WIDTH, HALF_WIDTH), (0, -0.12), (-0.85, 0.06))
    box("Night", (-HALF_WIDTH, -inside), (0, SHOP_FRONT), (-0.85, 0))
    box("Night", (inside, HALF_WIDTH), (0, SHOP_FRONT), (-0.85, 0))
    box("Night", (-HALF_WIDTH, HALF_WIDTH), (0, SHOP_FRONT), (-0.06, 0.06))
    box("Glow", (-inside, inside), (-0.12, -0.13), (-0.85, -0.06))
    box("Glass", (-inside, inside), (-0.12, SHOP_FRONT), (-0.85, -0.835))
    shelves((-0.49, -0.17))
    shelves((0.17, 0.49))
    fridge()
    shop_window()


def shelves(x):
    for row in range(5):
        shelf = -0.82 + row * 0.145
        box("White", x, (-0.13, -0.33), (shelf - 0.014, shelf))
        left = x[0] + 0.012
        while left < x[1] - 0.05:
            width = chance.choice((0.034, 0.042, 0.052))
            height = chance.uniform(0.07, 0.1)
            box(chance.choice(GOODS), (left, left + width), (-0.2, -0.325), (shelf, shelf + height))
            left += width + 0.008


def fridge():
    box("Ink", (-0.15, 0.15), (-0.13, -0.17), (-0.835, -0.1))
    for middle in (-0.072, 0.072):
        box("Glass", (middle - 0.058, middle + 0.058), (-0.165, -0.176), (-0.79, -0.16))


def shop_window():
    frame = (SHOP_FRONT + 0.03, SHOP_FRONT)
    for post in (-0.5, -0.165, 0.165, 0.5):
        box("Stone", (post - 0.014, post + 0.014), frame, (-0.85, -0.06))
    box("Stone", (-0.5, 0.5), frame, (-0.86, -0.825))
    box("Stone", (-0.5, 0.5), frame, (-0.19, -0.165))


def sign():
    """What is read from far away."""
    edge = HALF_WIDTH + 0.034
    box("White", (-HALF_WIDTH - 0.03, HALF_WIDTH + 0.03), (-0.05, -0.56), (0, 0.29), 0.014)
    box("Green", (-edge, edge), (-0.05, -0.566), (0.245, 0.294), 0.01)
    box("Green", (-edge, edge), (-0.05, -0.566), (-0.004, 0.03), 0.01)
    lettering("SHIFT24", "Green", font_of_the_sign(), (0, -0.564, 0.138), (0.98, 0.155))


def awning():
    edge = HALF_WIDTH + 0.02
    width = 2 * edge / STRIPES
    outline = [
        (SHOP_FRONT, -0.005),
        (-0.68, -0.095),
        (-0.68, -0.15),
        (-0.665, -0.15),
        (-0.665, -0.105),
        (SHOP_FRONT, -0.03),
    ]
    for stripe in range(STRIPES):
        left = -edge + stripe * width
        beam("Green_Dark" if stripe % 2 else "Green", (left, left + width), outline)


def upstairs():
    box("Brick", (-0.5, 0.5), (0, -0.4), (0.29, ROOF))
    for row in range(8):
        low = 0.315 + row * 0.058
        for column in range(9):
            left = -0.47 + column * 0.108 + (row % 2) * 0.05
            if chance.random() <= 0.42 and left + 0.08 <= 0.5:
                box("Brick_Light", (left, left + 0.08), (-0.398, -0.408), (low, low + 0.034))
    box("Stone", (-0.53, 0.53), (0, -0.43), (ROOF, ROOF + 0.045), 0.008)
    window(-0.27, "Glow")
    window(0.13, "Window")
    for slat in range(4):
        box("Mustard", (-0.38 + slat * 0.028, -0.37 + slat * 0.028), (-0.425, -0.431), (0.415, 0.675))


def window(middle, light):
    box("Ink", (middle - 0.15, middle + 0.15), (-0.39, -0.42), (0.39, 0.7))
    for pane in (middle - 0.07, middle + 0.07):
        box(light, (pane - 0.058, pane + 0.058), (-0.41, -0.428), (0.415, 0.675))
    box("Stone", (middle - 0.17, middle + 0.17), (-0.39, -0.45), (0.365, 0.39))


def sign_that_sticks_out():
    """As everywhere in Seoul: "24 hours"."""
    box("White", (0.34, 0.5), (-0.4, -0.6), (0.33, 0.74), 0.012)
    box("Green", (0.336, 0.504), (-0.4, -0.604), (0.7, 0.744), 0.008)
    lettering("24", "Green", bpy.data.fonts.load(HEAVY), (0.42, -0.604, 0.63), (0.12, 0.09))
    korean = bpy.data.fonts.load(KOREAN)
    for letter, height in (("시", 0.52), ("간", 0.405)):
        lettering(letter, "Ink", korean, (0.42, -0.604, height), (0.1, 0.09), resolution=1, bold=0.02)


def on_the_roof():
    cone("Stone", (-0.24, -0.2, 0.885), (0.13, 0.12), 0.12, 18)
    cone("Stone", (-0.24, -0.2, 0.955), (0.12, 0.03), 0.035, 18)
    box("White", (0.12, 0.34), (-0.1, -0.3), (0.825, 0.94), 0.01)
    disc("Ink", (0.23, -0.302, 0.882), 0.042, 0.01, 14)


def on_the_pavement():
    # The cone that keeps the place of a car.
    cone("Red", (-0.4, -0.6, -0.835), (0.065, 0.065), 0.03, 16)
    cone("Red", (-0.4, -0.6, -0.735), (0.042, 0.018), 0.19, 14)
    disc("White", (-0.4, -0.6, -0.6), 0.062, 0.018, 18)
    disc("Red", (-0.4, -0.606, -0.6), 0.062, 0.012, 18)
    disc("White", (-0.4, -0.614, -0.6), 0.042, 0.008, 16)
    # The table, with two cups, and its stool.
    cone("White", (0.33, -0.6, -0.665), (0.125, 0.125), 0.02, 20)
    cone("Stone", (0.33, -0.6, -0.76), (0.016, 0.016), 0.18, 8)
    cone("Stone", (0.33, -0.6, -0.845), (0.06, 0.06), 0.012, 14)
    cone("Green", (0.33, -0.62, -0.625), (0.024, 0.02), 0.065, 12)
    cone("Red", (0.4, -0.57, -0.63), (0.02, 0.026), 0.05, 12)
    cone("Green", (0.12, -0.63, -0.785), (0.058, 0.048), 0.13, 16)


def remove_the_former_one():
    for name in (DOOR, NAME):
        if name in bpy.data.objects:
            bpy.data.objects.remove(bpy.data.objects[name])
    if NAME in bpy.data.meshes:
        bpy.data.meshes.remove(bpy.data.meshes[NAME])


def remove_unused_fonts():
    """The letters are shapes by now. A font left in the file would add up at each run, with its path on this Mac."""
    for font, users in bpy.data.user_map(subset=bpy.data.fonts).items():
        if not users:
            bpy.data.fonts.remove(font)


def place():
    """The miniature, and the empty where the camera goes in."""
    mesh = bpy.data.meshes.new(NAME)
    for colour in COLOURS:
        mesh.materials.append(material_of(colour))
    shape.to_mesh(mesh)
    shape.free()
    miniature = bpy.data.objects.new(NAME, mesh)
    door = bpy.data.objects.new(DOOR, None)
    door.parent = miniature
    door.location = (0, -0.565, -0.2)
    door.empty_display_size = 0.2
    for part in (miniature, door):
        bpy.data.collections["Miniatures"].objects.link(part)


remove_the_former_one()
for build_part in (pavement, shop, sign, awning, upstairs, sign_that_sticks_out, on_the_roof, on_the_pavement):
    build_part()
place()
remove_unused_fonts()
bpy.ops.wm.save_mainfile()
