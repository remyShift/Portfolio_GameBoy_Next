"""Exports wheel.blend to public/models/wheel.glb, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/export.py
"""

import json
import struct
from pathlib import Path

import bpy
import numpy as np

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "wheel.glb"
# The Preview collection only shows the wheel put together, in Blender: the scene does it again with these parts.
EXPORTED_COLLECTIONS = ("Wheel", "Miniatures")

# All that moves with one of these is joined to it: a phone spends most of its time going from one part to the next.
CARRIERS = ("Wheel", "Pointer", "Stand")
# A miniature has one material, whose colours are in its vertices, so that it is drawn in one go.
MINIATURES = {"Miniature_GameBoy": 0.5, "Miniature_DoorToDoor": 0.9, "Miniature_Sneakers": 0.75}

# Finer than this cannot be seen, even when the camera goes into a miniature, and costs a third of the weight.
POSITION_STEP = 1 / 1024

FLOAT, UNSIGNED_SHORT, BYTE = 5126, 5123, 5120
ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER = 34962, 34963
NUMPY_TYPES = {FLOAT: "<f4", UNSIGNED_SHORT: "<u2", 5125: "<u4"}
WIDTHS = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}


def exported_parts():
    return [part for name in EXPORTED_COLLECTIONS for part in bpy.data.collections[name].objects]


def principled_of(material):
    return next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")


def join_what_moves_with(carrier):
    # The carrier also holds the copies of the Preview collection.
    parts = [part for part in carrier.children if part in exported_parts() and part.type == "MESH"]
    shell = bpy.data.objects.new(f"{carrier.name}_Shell", bpy.data.meshes.new(f"{carrier.name}_Shell"))
    carrier.users_collection[0].objects.link(shell)
    shell.parent = carrier
    bpy.context.view_layer.update()
    with bpy.context.temp_override(active_object=shell, selected_editable_objects=[shell, *parts]):
        bpy.ops.object.join()


def move_colours_to_vertices(miniature, roughness):
    shape = miniature.data
    colours = [tuple(principled_of(material).inputs["Base Color"].default_value) for material in shape.materials]
    painted = shape.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
    for face in shape.polygons:
        for corner in face.loop_indices:
            painted.data[corner].color = colours[face.material_index]

    paint = bpy.data.materials.new(f"{miniature.name}_Paint")
    surface = principled_of(paint)
    surface.inputs["Roughness"].default_value = roughness
    vertex_colour = paint.node_tree.nodes.new("ShaderNodeVertexColor")
    vertex_colour.layer_name = painted.name
    paint.node_tree.links.new(vertex_colour.outputs["Color"], surface.inputs["Base Color"])

    shape.polygons.foreach_set("material_index", [0] * len(shape.polygons))
    shape.materials.clear()
    shape.materials.append(paint)


def lighter(name, values):
    """The same values on fewer bits, and the type that says so. A browser reads them as they are."""
    if name == "POSITION":
        return (np.round(values / POSITION_STEP) * POSITION_STEP).astype("<f4"), {}
    # Each vertex has to start on a multiple of four bytes: both get a fourth number.
    if name == "NORMAL":
        return pad(np.round(values * 127).astype("<i1"), 0), {"componentType": BYTE, "normalized": True}
    if name == "COLOR_0":
        colours = np.round(values[:, :3].clip(0, 1) * 65535).astype("<u2")
        return pad(colours, 65535), {"componentType": UNSIGNED_SHORT, "normalized": True, "type": "VEC4"}
    return values, {}


def pad(values, filler):
    return np.hstack([values, np.full((len(values), 1), filler, values.dtype)])


def read_glb(path):
    content = path.read_bytes()
    header_length = struct.unpack_from("<I", content, 12)[0]
    return json.loads(content[20 : 20 + header_length]), content[28 + header_length :]


def write_glb(path, document, binary):
    header = json.dumps(document, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    length = 28 + len(header) + len(binary)
    path.write_bytes(
        struct.pack("<4sII", b"glTF", 2, length)
        + struct.pack("<I4s", len(header), b"JSON")
        + header
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )


def read_values(document, binary, accessor):
    view = document["bufferViews"][accessor["bufferView"]]
    width = WIDTHS[accessor["type"]]
    start = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
    number = NUMPY_TYPES[accessor["componentType"]]
    return np.frombuffer(binary, number, accessor["count"] * width, start).reshape(-1, width)


def make_lighter(path):
    """Writes the model again with its numbers on fewer bits. Nothing to decode: it takes no Draco, no Meshopt."""
    document, binary = read_glb(path)
    lighter_binary, views = bytearray(), []
    uses = {
        index: name
        for mesh in document["meshes"]
        for primitive in mesh["primitives"]
        for name, index in (*primitive["attributes"].items(), ("indices", primitive["indices"]))
    }
    for index, name in uses.items():
        accessor = document["accessors"][index]
        values, type_of_values = lighter(name, read_values(document, binary, accessor))
        accessor.update(type_of_values, bufferView=len(views))
        accessor.pop("byteOffset", None)
        if name == "POSITION":
            accessor.update(min=values.min(0).tolist(), max=values.max(0).tolist())
        target = ELEMENT_ARRAY_BUFFER if name == "indices" else ARRAY_BUFFER
        view = {"buffer": 0, "byteOffset": len(lighter_binary), "byteLength": values.nbytes, "target": target}
        views.append(view | ({"byteStride": 4} if name == "NORMAL" else {}))
        lighter_binary += values.tobytes() + b"\0" * (-values.nbytes % 4)

    document |= {"bufferViews": views, "buffers": [{"byteLength": len(lighter_binary)}]}
    for key in ("extensionsUsed", "extensionsRequired"):
        document[key] = [*document.get(key, []), "KHR_mesh_quantization"]
    write_glb(path, document, bytes(lighter_binary))


for part in exported_parts():
    part.hide_viewport = False
    part.hide_set(False)
bpy.context.view_layer.update()

for carrier_name in CARRIERS:
    join_what_moves_with(bpy.data.objects[carrier_name])
for miniature_name, roughness in MINIATURES.items():
    move_colours_to_vertices(bpy.data.objects[miniature_name], roughness)

bpy.ops.object.select_all(action="DESELECT")
for part in exported_parts():
    part.select_set(True)

# No Draco, no Meshopt: the content security policy refuses the WebAssembly of their decoders (ADR 0006).
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_texcoords=False,
    export_vertex_color="MATERIAL",
    export_animations=False,
    export_morph=False,
    export_skins=False,
    export_draco_mesh_compression_enable=False,
    export_meshopt_compression_enable=False,
    export_use_gltfpack=False,
)
make_lighter(OUTPUT)
