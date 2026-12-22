# Wheel model

The wheel that draws a portfolio, with a miniature of each one.

![The wheel at rest, then stopped on the GameBoy, on the door-to-door, on the pile and on the convenience store](preview.jpg)

- `wheel.blend` is the source, made with Blender 5.3. Edit this file: the parts and the materials are named. The `Wheel` and `Miniatures` collections hold one of each part. `Preview` shows them put together, with copies, and never ships.
- `export.py` writes `public/models/wheel.glb` from it. Run it after every change, and commit both files together.
- `shift24.py` builds the miniature of the convenience store again, in `wheel.blend`. Change that miniature there and not by hand, which the next run would lose. It needs `pnpm build` first, for the typeface of the sign, and a Mac. The other miniatures are edited in Blender.
- `preview.jpg` was drawn by three.js from the exported file, not by Blender.

```bash
# Only after a change to shift24.py:
/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/shift24.py
# After every change:
/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/export.py
```

The script joins what moves as one piece, and moves the colours of each miniature into its vertices: a miniature is one material, drawn in one go.

The `.glb` weighs 646 KB, 190 KB gzipped: about 81 for the wheel, 42 for the GameBoy, 24 for the building, 12 for the pile and 31 for the convenience store. It has to show before the portfolio behind it, so a new miniature should stay under 40 KB gzipped. It is not compressed with Draco or Meshopt, whose decoders need WebAssembly (ADR 0006). Its normals and its colours are written on fewer bits instead (`KHR_mesh_quantization`), which three.js reads without a decoder.

## What a scene can rely on

The scene is in `src/wheel/scene/`. A new portfolio adds its miniature and the colour of its seat to `assembleWheel.ts`, and the last image before its page to `shots.ts`.

Axes are those of three.js: x to the right, y up, z towards the visitor. The axle is the origin, the wheel is 6.4 units wide, the ground is at y = -5.06 and the top of the stand at y = 4.01.

| Node                                     | Use                                                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `Wheel`                                  | Turns around z. Holds the body, and the seats, miniatures and pegs that the scene adds to it              |
| `Seat_5`, `Seat_6`, `Seat_8`             | One seat, at the top of a wheel of 5, 6 or 8. Copied around z                                             |
| `Seat_5_Miniature`, and the same for 6, 8 | Empty, in its seat: position and scale of the miniature                                                   |
| `Peg`                                    | One peg, at the top. Copied around z                                                                     |
| `Pointer`                                | The tongue, turns around z. Its pivot is the pink bolt                                                   |
| `Stand`                                  | Does not move                                                                                            |
| `Miniature_GameBoy`                      | The console, open. Its origin is the middle of its back                                                  |
| `Miniature_DoorToDoor`                   | The building, three floors. Its origin is the middle of its back                                         |
| `Miniature_Sneakers`                     | Three shoe boxes, piled, with their lids and labels. Its origin is the middle of its back                |
| `Miniature_Shift24`                      | A building of Seoul: the shop, and a floor of bricks over it. Its origin is the middle of its back       |
| `GameBoy_Screen`, `DoorToDoor_Door`      | Empties, in the miniatures: where the camera goes in. Their z axis points out, at the camera              |
| `Sneakers_Box`                           | The same, on the label of the top box, turned a little to the left as the pile is seen                   |
| `Shift24_Door`                           | The same, in front of the doors, at the height of the awning                                             |

- **Number of seats:** 6 for two or three portfolios, 8 for four, 5 for five. Miniatures repeat around the wheel, so no seat is empty and each portfolio has as many as the others.
- **Pegs:** 24 for 6 or 8 seats, 20 for 5. The first one is half a gap away from the top: the tongue then rests between two pegs when a seat is at the top.
- **Colour of a seat:** pink `#f9b6ca` for the GameBoy, ivory `#f6ead0` for the door-to-door, sky blue `#a9cdea` for the pile, mint `#b5dcc3` for the convenience store. The pile is not in the colour of its page: a peach one could not be told from the pink, and Rémy found an orange one too loud beside the pink and the ivory. While the camera goes in, it turns into the background of the portfolio, `#b9b1ac`, `#eee3cf`, `#ffdacc` and `#07080b`, so that the page is already there. All the seats are one mesh, and each copy has its own colour.
- **Shadows:** only the `basic` ones of three.js. The softer ones turn all the ground dark in the iOS simulator.
- **Enamel:** the thin ring, the pegs, the tongue and the line of the foot are `Ivory`, the cap and the bolt are `Pink`. They were gold, which looked cheap and needed reflections of its own.
