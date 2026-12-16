# GameBoy model

The console of the GameBoy portfolio, with one cartridge shared by all the projects.

![The console open, its back with the stickers, and the cartridge](preview.jpg)

- `gameboy.blend` is the source, made with Blender 5.3. Edit this file: parts and materials are named, modifiers are not applied, fonts and images are packed.
- `export.py` writes `public/models/gameboy.glb` from it. Run it after every change, and commit both files together.
- `stickers.svg` is the source of the sticker image. Render it to a 1760 x 800 transparent PNG, then replace the `Stickers` image in Blender.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b models/gameboy/gameboy.blend -P models/gameboy/export.py
```

The script joins all that moves as one piece: what stays still on the base, the lid, the charm, the cartridge. Drawing each part on its own was the main cost of a frame on a phone. A part that the scene has to move or change keeps its own node only if it is in `PARTS_ON_THEIR_OWN`, in `export.py`. The parts stay separate in `gameboy.blend`.

The `.glb` weighs 859 KB, 440 KB gzipped. It is not compressed with Draco or Meshopt, whose decoders need WebAssembly (ADR 0006).

## What a scene can rely on

Axes are those of three.js: x to the right, y up, z towards the player. The console is 4 units wide. The origin of each part is its pivot.

| Node                                                                          | Use                                                                                          |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Lid`                                                                         | Turns around x: `0` upright, `Math.PI / 2` closed, about `-0.35` open                         |
| `Button_A`, `Button_B`, `Button_Start`, `Button_Select`, `Button_Light`       | Pressed along -y, 0.05 at most                                                               |
| `DPad`                                                                        | Tilts around x and z                                                                         |
| `Volume_Wheel`                                                                | Turns around y                                                                               |
| `Shoulder_L`, `Shoulder_R`                                                    | Pressed along +z                                                                             |
| `Screen`                                                                      | Flat, 3 x 2.5, its own UVs from 0 to 1: a 960 x 800 canvas fits without distortion           |
| `Cartridge`                                                                   | Clone it for each project, and clone `Cartridge_Plastic` to change its colour                |
| `Cartridge_Label`                                                             | Flat, 1.32 x 0.8, its own UVs from 0 to 1, for the image of the project                      |
| `Cartridge_Slot`                                                              | Empty: position and rotation of a cartridge once inserted                                    |
| `Charm`                                                                       | Hangs from `Lid`, in one piece: swings around x, and around z away from it                     |

A texture set by hand on `Screen` or `Cartridge_Label` needs `flipY = false`, as for any glTF model.
