# Wheel model

The wheel that draws a portfolio, with a miniature of each one.

![The wheel at rest, then stopped on the GameBoy and on the door-to-door](preview.jpg)

- `wheel.blend` is the source, made with Blender 5.3. Edit this file: the parts and the materials are named. The `Wheel` and `Miniatures` collections hold one of each part. `Preview` shows them put together, with copies, and never ships.
- `export.py` writes `public/models/wheel.glb` from it. Run it after every change, and commit both files together.
- `preview.jpg` was drawn by three.js from the exported file, not by Blender.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/export.py
```

The script joins what moves as one piece, and moves the colours of each miniature into its vertices: a miniature is one material, drawn in one go.

The `.glb` weighs 405 KB, 147 KB gzipped: about 81 for the wheel, 42 for the GameBoy and 24 for the building. It has to show before the portfolio behind it, so a new miniature should stay under 40 KB gzipped. It is not compressed with Draco or Meshopt, whose decoders need WebAssembly (ADR 0006). Its normals and its colours are written on fewer bits instead (`KHR_mesh_quantization`), which three.js reads without a decoder.

## What a scene can rely on

The scene is in `src/wheel/scene/`. A new portfolio adds its miniature and the colour of its seat to `assembleWheel.ts`, and the last image before its page to `shots.ts`.

Axes are those of three.js: x to the right, y up, z towards the visitor. The axle is the origin, the wheel is 6.4 units wide, the ground is at y = -5.06 and the top of the stand at y = 4.01.

| Node                                     | Use                                                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `Wheel`                                  | Turns around z. Holds the body, and the seats, miniatures and pegs that the scene adds to it              |
| `Seat_5`, `Seat_6`, `Seat_8`             | One seat, at the top of a wheel of 5, 6 or 8. Copied around z                                             |
| `Seat_5_Miniature`, and the same for 6, 8 | Empty, in its seat: position and scale of the miniature                                                   |
| `Peg`                                    | One peg, at the top. Copied around z                                                                     |
| `Pointer`                                | The tongue, turns around z. Its pivot is the gold bolt                                                   |
| `Stand`                                  | Does not move                                                                                            |
| `Miniature_GameBoy`                      | The console, open. Its origin is the middle of its back                                                  |
| `Miniature_DoorToDoor`                   | The building, three floors. Its origin is the middle of its back                                         |
| `GameBoy_Screen`, `DoorToDoor_Door`      | Empties, in the miniatures: where the camera goes in. Their z axis points out, at the camera              |

- **Number of seats:** 6 for two or three portfolios, 8 for four, 5 for five. Miniatures repeat around the wheel, so no seat is empty and each portfolio has as many as the others.
- **Pegs:** 24 for 6 or 8 seats, 20 for 5. The first one is half a gap away from the top: the tongue then rests between two pegs when a seat is at the top.
- **Colour of a seat:** that of the portfolio behind it, so that the page is already there when the camera goes in. `#b9b1ac` for the GameBoy, `#eee3cf` for the door-to-door. All the seats are one mesh, and each copy has its own colour.
- **Shadows:** only the `basic` ones of three.js. The softer ones turn all the ground dark in the iOS simulator.
- **Gold:** a metal only shows what it reflects. With the reflections of the GameBoy scene it looks like dull brass. It needs its own `envMap`: a dark room with a few soft lamps, as in the `Studio` image of `wheel.blend`.
