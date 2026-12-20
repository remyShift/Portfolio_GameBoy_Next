# The pile of sneaker boxes is drawn by the code, one box for each project

The third portfolio is a pile of shoe boxes, one for each project of `PROJECTS` in `src/content/facts.ts`, and none for decoration. From the top: Kasten, Oli's Lab, KicksFolio, Drum'n Learn and Enigma, the latest first. Each box wears the brand of its project, and on its front the label of a pair of sneakers: the name, one sentence, the stack as its colourway, the years as its size, a reference and its barcode. At the foot of the pile lies the steel gauge that shoe shops use to measure a foot, graduated from 2020 to 2027, and its cursor goes from step to step of `CAREER`. The talk at Lyon Craft links to its video. Beside the gauge stands a sixth box, empty and open, "À toi": the place of the visitor, where they read the email address, copy it, or choose to write. It answers at `/fr/sneakers` and `/en/sneakers`, and its name in the code is `sneakers`. Rémy approved the mock-up and the address on 20 December 2026.

Scrolling the page takes the camera down the pile, turning around it, and it stops a moment at each box, then at the gauge and at the empty box. The background takes the colour of the box in view. A finger across the screen turns the pile, which twists before it follows: the box in view first, the others after. On the gauge, the same gesture goes from one step to the next. Pressing a box takes it out of the pile, and the boxes above fall into its place. Its lid, hinged at the back, stands up, the tissue paper opens, and an object rises: a drawer of cards for Kasten, bottles for Oli's Lab, a phone that scans a box for KicksFolio, a drum machine for Drum'n Learn, an island of goblins, lava and a grandfather for Enigma. The finger turns it, and the story of the project comes under it. Put away, the box goes back, and the pile lifts to let it in. When the page opens, the boxes fall onto each other.

From the keyboard, the arrows go from stop to stop, a button opens the box in view, and Escape puts it away. A row of the colours of the boxes leads to each stop. A visitor who asked for less motion finds the boxes already piled, the camera jumps from stop to stop, and a box opens in half a second.

Everything is drawn by the code, like the building (ADR 0008). Boxes, lids, tissue paper and objects are geometries of three.js, and what is printed on them, labels, logos, patterns and the scale of the gauge, is drawn on canvases. Nothing is downloaded but code, fonts and one picture: the screenshot of KicksFolio on the App Store, which `facts.ts` already has. The mock-up is three.js alone. The pile is ported to React Three Fiber (ADR 0006), with `frameloop: 'demand'`: whatever moves, a fall, a lid, an object, the camera catching up with the scroll, calls `invalidate()` until it rests.

The shadows are those of `VSMShadowMap`. On 20 December 2026, the PCF ones turned all the floor black in the Safari of the iOS simulator, as `models/wheel/README.md` says of the wheel. A real iPhone has yet to confirm it.

The labels and the brands use six families, through `next/font/google`: Zilla Slab for Kasten, Italiana for Oli's Lab, Archivo Black for KicksFolio, Rubik Mono One for Drum'n Learn, Silkscreen for Enigma, and Archivo Narrow for the labels, whose large figures are in Archivo Black. A canvas writes only once its font is there, through `src/scene/fontReady.ts`: Android has no Arial, and one missing font fails the whole request (PR #132).

The pile is built in production, at its own address, without the wheel ever giving it. Until now `PORTFOLIOS` in `src/lib/portfolioChoice.ts` gave both the addresses and the draw. It splits in two: `PORTFOLIOS` keeps every portfolio that has an address, and a second list holds those that are on the wheel. That second list is what the wheel draws from, gives seats to and names in "Cheat", and what it knows of each portfolio is keyed by its type: the colour of its seat and of its page, its last image, its card, what to fetch under the wheel. While it is built, the pile is in the first list only. It answers at its address in both languages, with its link back to the wheel, and each step of its plan is a pull request merged into `main`. Nothing links to it, and like every portfolio it gives the home page as its canonical address and is not in the sitemap (ADR 0002).

The day the pile joins the wheel is one pull request: its name goes into the second list, and TypeScript lists every record that misses it. With three portfolios the wheel keeps six seats, two for each. The pile brings its miniature in `wheel.blend`, under 40 KB gzipped, with an empty where the camera goes in, the colour of its seat, its last image in `shots.ts`, its card in "Cheat", and its inner route `/<language>/sneakers/wheel`.

## Considered Options

- **A long branch that holds the pile until it is done:** rejected. It goes against one pull request for each step of the plan: the whole portfolio would be reviewed at once, at the end, on a branch that falls behind `main` while the wheel and the shared scene change.
- **A list of the portfolios under construction, which the wheel leaves out:** rejected. Every record of the wheel would still need an entry for a portfolio that it never shows, such as the last image of a scene that does not exist yet. A list of what the wheel draws is what the wheel reads.
- **The pile only on the previews of Vercel, through an environment variable:** rejected. The site reads none, and Rémy could not check the pile at its real address on his phone.
- **A page of cards that scrolls:** rejected. It is the simple version that no portfolio has (ADR 0002), and the boxes are the subject.
- **The dark stock room of the first mock-up:** rejected. It was too dark, and almost all of its boxes were decoration, standing for no project.
- **A Blender model for each object:** rejected. Five objects to model and keep alike, when each is a few shapes of three.js. The labels would be drawn on canvases anyway, to hold the words of both languages.
- **A pile in another order at each visit:** rejected. The order tells the career, from the latest project to the first. A visitor who comes back would not find a box where they left it, and the words of the page are read in one order.
- **The PCF shadows, softer:** rejected, see above.
- **The `basic` shadows, as on the wheel:** rejected. They cut a hard, jagged line under each box, and the pile stands on its shadows.
- **The fonts from Google Fonts at each visit, as in the mock-up:** rejected. The content security policy only allows the fonts of the site, which next/font serves with the page.

## Consequences

- The pages of the pile keep the limit of weight of the others (`pnpm weight`). The rounded boxes come from the examples of three.js, `RoundedBoxGeometry`, and count there. The reflections go through `src/scene/useReflections.ts`.
- The domain says where the visitor is: the stop of the scroll, the box that is out, the step of the gauge. It is plain TypeScript, built with tests (ADR 0004). The fall, the bounce and the twist belong to the scene and are checked by eye.
- The name, the stack and the years of a label come from the facts (ADR 0003). The sentence and the story are the copy of the pile, in both languages, in `src/portfolios/sneakers/words/`, and its `TextVersion.tsx` puts them in the HTML, in the order of the pile.
- A new project is one more box, at the top: the pile grows by one, and the camera has one more stop.
- An open box keeps drawing while it is out, because its object moves. On the pile, nothing moves by itself: the slow sway of the camera and the trembling lid of the empty box, in the mock-up, are dropped. A phone draws nothing while the visitor reads.
- The six fonts are downloaded only by the pages of the pile, which have their own root layout (ADR 0001).
- ADR 0002 says that a portfolio is one name in the list of `portfolioChoice.ts`. Since this decision, a new portfolio is first a name in `PORTFOLIOS`, then in the list of the wheel when it joins it.
- A visitor who leaves the pile by its link to the wheel gets a draw among the two others.
