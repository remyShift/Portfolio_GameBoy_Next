"""Exports wheel.blend to public/models/wheel.glb, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/export.py
"""

import sys
from pathlib import Path

import bpy

sys.path.append(str(Path(__file__).resolve().parents[1]))
from lighter import make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "wheel.glb"
# The Preview collection only shows the wheel put together, in Blender: the scene does it again with these parts.
EXPORTED_COLLECTIONS = ("Wheel", "Miniatures")

# All that moves with one of these is joined to it: a phone spends most of its time going from one part to the next.
CARRIERS = ("Wheel", "Pointer", "Stand")
# A miniature has one material, whose colours are in its vertices, so that it is drawn in one go.
MINIATURES = {"Miniature_GameBoy": 0.5, "Miniature_DoorToDoor": 0.9, "Miniature_Sneakers": 0.75, "Miniature_Shift24": 0.7}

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
