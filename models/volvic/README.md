# Volvic

The cat of Rémy, ginger and white, asleep on his side in the empty box of the pile (ADR 0012).

![Volvic asleep on his side, seen from above and from the front, as in the empty box](preview.jpg)

- `poses.py` holds the poses he can sleep in, as rough shapes. `build.py` makes the chosen one, `CHOSEN`, in Blender: it joins the shapes into one surface, paints his coat in his vertices and writes `public/models/volvic.glb`. There is no `.blend` to edit: change the scripts, run them, and commit the `.glb` with them.
- `--proposals <folder>` makes every pose side by side in `volvic-proposals.blend`, each in its collection, with a picture of each, to choose from in Blender before anything is exported. `models/volvic/proposals/` is ignored by git.
- `preview.jpg` is the picture of the chosen pose that `--proposals` drew.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py -- --proposals models/volvic/proposals
```

## The poses

All three are in `poses.py`. Rémy chose the first one on 21 December 2026, its thigh less round than at first.

| Pose        | What it is                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `OnTheSide` | On his right side, his head on its cheek, his legs stretched out, his white belly to the front |
| `Loaf`      | On his belly, his paws folded under him, his head up, his tail round his side                  |
| `TuckedIn`  | Curled up as one round mass, not a ring, his nose on his tail                                   |

## What the script does

1. **Shapes**, in the coordinates of three.js: a tube along his spine, rounder parts for his thigh, his shoulder and his rump, his tail, his legs ending in paws, his head, his cheeks and the ears that show.
2. **One surface**: a voxel remesh joins them, a smoothing that keeps their volume melts them into each other, and a small displacement gives him the unevenness of fur. Then the surface is cut down to about 8,000 faces.
3. **Coat**, painted point by point: stripes across his back, wavy, white where his belly faces, rings on his tail and its tip white, white paws and muzzle, pink on his nose and in his ears.
4. **Eyes**, shut: two short curves in ink, laid on his face.
5. **Export**: one material, whose colours are in the vertices, then the numbers on fewer bits through `models/lighter.py`, which three.js reads without a decoder.

The `.glb` weighs about 150 KB, 71 KB gzipped. The pile loads it after its scene: without it, the empty box is just empty.

## What the scene relies on

He is about 1.75 long and 1 wide, lying at y = 0, his middle at the origin, his belly and his face towards z. `scene/box.ts` lays him on the bed of the empty box, and `scene/useVolvic.ts` loads him.

- **Tubes are closed at both ends, their faces looking out.** The remesh drops a shape that has no inside: an open tube vanished from the model.
- **The smoothing keeps the volume.** Without it, his tail and his paws melted away.
