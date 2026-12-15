"""Exports gameboy.blend to public/models/gameboy.glb, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/gameboy/gameboy.blend -P models/gameboy/export.py
"""

from pathlib import Path

import bpy

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "gameboy.glb"
# The Cutters collection only carves holes in the other parts: it never ships.
EXPORTED_COLLECTIONS = ("GameBoy", "Cartridge")

bpy.ops.object.select_all(action="DESELECT")
for name in EXPORTED_COLLECTIONS:
    for part in bpy.data.collections[name].objects:
        part.hide_set(False)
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
