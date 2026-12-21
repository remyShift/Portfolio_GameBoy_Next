"""Writes a model exported by Blender again, with its numbers on fewer bits (KHR_mesh_quantization).

Nothing to decode: it takes no Draco and no Meshopt, whose decoders need WebAssembly, which the content security policy
refuses (ADR 0006). A browser reads these numbers as they are.
"""

import json
import struct

import numpy as np

# Finer than this cannot be seen, and costs a third of the weight.
POSITION_STEP = 1 / 1024

FLOAT, UNSIGNED_SHORT, BYTE = 5126, 5123, 5120
ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER = 34962, 34963
NUMPY_TYPES = {FLOAT: "<f4", UNSIGNED_SHORT: "<u2", 5125: "<u4"}
WIDTHS = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}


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
