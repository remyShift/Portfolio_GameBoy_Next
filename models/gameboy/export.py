"""Exports gameboy.blend to public/models/gameboy.glb, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/gameboy/gameboy.blend -P models/gameboy/export.py
"""

from pathlib import Path

import bpy

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "gameboy.glb"
# The Cutters collection only carves holes in the other parts: it never ships.
EXPORTED_COLLECTIONS = ("GameBoy", "Cartridge")

# A phone spends most of its time going from one part to the next: all that moves with one of these is joined to it.
CARRIERS = ("GameBoy", "Lid", "Charm", "Cartridge")
# The scene moves these parts, or changes how they look. They stay as they are, with what they carry.
PARTS_ON_THEIR_OWN = (
    "Button_A",
    "Button_B",
    "Button_Start",
    "Button_Select",
    "Button_Light",
    "DPad",
    "Volume_Wheel",
    "Shoulder_L",
    "Shoulder_R",
    "Screen",
    "Led_Green",
    "Led_Red",
    "Cartridge_Label",
    "Cartridge_Slot",
)


def exported_parts():
    return [part for name in EXPORTED_COLLECTIONS for part in bpy.data.collections[name].objects]


def parts_joined_to(carrier):
    """All that the carrier carries, at any depth, but for the parts on their own and the other carriers."""
    for part in carrier.children:
        if part not in exported_parts() or part.name in CARRIERS + PARTS_ON_THEIR_OWN:
            continue
        yield part
        yield from parts_joined_to(part)


def has_picture(part):
    materials = [slot.material for slot in part.material_slots if slot.material]
    return any(node.type == "TEX_IMAGE" for material in materials for node in material.node_tree.nodes)


def shape_of(part):
    """The part as it is seen, its modifiers applied, with a place on a picture only if it shows one."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    shape = bpy.data.meshes.new_from_object(part.evaluated_get(depsgraph), depsgraph=depsgraph)
    if not has_picture(part):
        for layer in list(shape.uv_layers):
            shape.uv_layers.remove(layer)
    return shape


def join(parts, carrier, name):
    """One object with the shape of them all, at the place of the carrier."""
    joined = bpy.data.objects.new(name, bpy.data.meshes.new(name))
    joined.matrix_world = carrier.matrix_world
    copies = [bpy.data.objects.new(part.name, shape_of(part)) for part in parts]
    for copy, part in zip(copies, parts):
        copy.matrix_world = part.matrix_world
    for thing in (joined, *copies):
        bpy.context.scene.collection.objects.link(thing)

    bpy.context.view_layer.update()
    with bpy.context.temp_override(active_object=joined, selected_editable_objects=[joined, *copies]):
        bpy.ops.object.join()
    return joined


def join_what_moves_together(carrier):
    """Returns the new objects to export."""
    parts = [part for part in parts_joined_to(carrier) if part.type != "EMPTY"]
    pictures = [part for part in parts if has_picture(part)]
    plain = [part for part in (carrier, *parts) if part.type != "EMPTY" and part not in pictures]
    joined = [join(plain, carrier, f"{carrier.name}_Shell")]
    if pictures:
        joined.append(join(pictures, carrier, f"{carrier.name}_Pictures"))

    for thing in joined:
        thing.parent = carrier
        thing.matrix_parent_inverse.identity()
        thing.matrix_basis.identity()
    for part in parts:
        bpy.data.objects.remove(part)
    if carrier.type == "MESH":
        # The carrier takes the shape that it is now part of.
        carrier.modifiers.clear()
        carrier.data = joined[0].data
        bpy.data.objects.remove(joined.pop(0))
    return joined


bpy.ops.object.select_all(action="DESELECT")
for part in exported_parts():
    part.hide_set(False)

joined_parts = [thing for name in CARRIERS for thing in join_what_moves_together(bpy.data.objects[name])]
for part in exported_parts() + joined_parts:
    part.select_set(True)

# No Draco, no Meshopt: the content security policy refuses the WebAssembly of their decoders (ADR 0006).
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_animations=False,
    export_morph=False,
    export_skins=False,
    export_draco_mesh_compression_enable=False,
    export_meshopt_compression_enable=False,
    export_use_gltfpack=False,
)
