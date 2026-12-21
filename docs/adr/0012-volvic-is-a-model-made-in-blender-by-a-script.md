# Volvic is a model made in Blender by a script

Volvic, the cat of Rémy, ginger and white, sleeps on his side in the empty box of the pile. He is the one thing of the pile that is not drawn by the code at each visit (ADR 0011): he is a model, `public/models/volvic.glb`, loaded once the pile is there, as the GameBoy and the wheel are. A script, `models/volvic/build.py`, makes him in Blender from rough shapes, a tube along his spine, his thigh, his shoulder, his rump, his tail, his legs, his head, his cheeks and his ears, as `models/volvic/poses.py` lays them, then joins them into one surface, smooths it where they meet, and gives it the slight unevenness of fur. His coat is painted in his vertices from where each point is on him: stripes across his back, white on his belly, his muzzle, his paws and the tip of his tail, pink in his ears and on his nose. His eyes are shut. The script writes the model with its numbers on fewer bits, through `models/lighter.py`, as the wheel does: about 8,000 faces, 71 KB gzipped. He does not move: nothing on the pile moves by itself.

Rémy asked for it on 21 December 2026. The first Volvic, made of balls, cones and tori of three.js at each visit, then a second one where his body was a tube, looked too much like simple shapes in a portfolio that is a little realistic. A cat made with the same shapes in Blender, joined into one surface, no longer shows them. Curled up, he still read as a tube turned on itself: Rémy chose, among three poses that the script makes side by side in one `.blend` (on his side, as a loaf, curled up as one round mass), the one on his side, his thigh less round than at first.

## Considered Options

- **The cat drawn by the code at each visit, as the rest of the pile:** rejected, twice. Shapes of three.js only meet, they do not melt into each other, and smoothing them into one surface takes a remesh that a browser cannot afford at each visit.
- **A cat of a free model library:** rejected by Rémy, who asked for one made here. The one under CC0 that came closest was "Sleeping Curled Cat" of Mint, made by its own generator.
- **A photogrammetry scan under CC BY:** rejected. Its coat would be that of another cat, its 100,000 faces and more would have to be cut down, and it is downloaded only with an account.
- **A model sculpted by hand in Blender:** not done for now. A script can be changed and run again by anyone, and its shapes are written where they can be read.
- **Fur drawn in layers, or with hair particles:** rejected. Layers cost several drawings of the cat at each image, and particles do not go into glTF.

## Consequences

- The pages of the pile download one more file, after their scene: their weight in JavaScript does not change. Without it, the empty box is just empty, and the pile says all it has to say.
- `models/volvic/build.py` and `poses.py` are the source, not a `.blend`: run the script after every change, and commit the `.glb` with them. A new pose is tried with `--proposals`, in Blender, before it goes on the site. `models/volvic/README.md` says how.
- `models/lighter.py` holds what writes a model on fewer bits, for the wheel and for Volvic: `models/wheel/export.py` imports it too.
- The text version names him in one line, in both languages.
