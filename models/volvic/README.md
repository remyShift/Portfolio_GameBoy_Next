# Volvic

The cat of Rémy, ginger and white, asleep and curled up in the empty box of the pile (ADR 0012).

![Volvic asleep, seen from above and from the front, as in the empty box](preview.jpg)

- `build.py` is the source. It makes him in Blender from rough shapes, joins them into one surface, paints his coat in his vertices and writes `public/models/volvic.glb`. There is no `.blend` to edit: change the script, run it, and commit both files together.
- `preview.jpg` is drawn by Blender, by the same script.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/volvic/build.py -- --preview models/volvic/preview.jpg
```

## What the script does

1. **Shapes**, in the coordinates of three.js: a tube along his spine, curled from his neck at the front right to his rump at the front left, his rump, the middle of the curl, his chest under his chin, his tail around the front of him, his head turned on one side, his cheeks, his ears and his paws. Their sizes are at the top of the script.
2. **One surface**: a voxel remesh joins them, a smoothing that keeps their volume melts them into each other, and a small displacement gives him the unevenness of fur. Then the surface is cut down to about 8,100 faces.
3. **Coat**, painted point by point: stripes across his back, wavy and not near the middle of the curl, rings on his tail, white on his chin, his chest, his paws, under him and at the tip of his tail, pink on his nose and in his ears.
4. **Eyes**, shut: two short curves in ink, laid on his face.
5. **Export**: one material, whose colours are in the vertices, then the numbers on fewer bits through `models/lighter.py`, which three.js reads without a decoder.

The `.glb` weighs about 150 KB, 76 KB gzipped. The pile loads it after its scene: without it, the empty box is just empty.

## What the scene relies on

He is about 1.2 wide, lying at y = 0, his middle at the origin, his face towards z. `scene/box.ts` lays him on the bed of the empty box, and `scene/useVolvic.ts` loads him.

- **Tubes are closed at both ends.** The remesh drops a shape that has no inside: an open tube vanished from the model.
- **The smoothing keeps the volume.** Without it, his tail and his paws melted away.
