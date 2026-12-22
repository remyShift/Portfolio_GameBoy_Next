# The convenience store is drawn by the code, one fridge for each project

The fourth portfolio is a convenience store in Seoul, at night, in the rain. Rémy spent three months there in 2026. It is called SHIFT24: shift for the night shift and for remyShift, 24 for the hours that such a shop is open. It answers at `/fr/shift24` and `/en/shift24`, and its name in the code is `shift24`. Rémy approved the third mock-up and the address on 21 December 2026.

The shop is shut when the visitor arrives. A poster on its doors, half on each, says who Rémy is: it is the title of the page, and the heading leaves the screen once the poster is drawn. The page scrolls as far as the doors and no further. They open when the visitor presses them, or the button under them, the down arrow, or anything that leads further, such as the button of the ticket. Then the camera walks in by itself to the first fridge, and the page becomes as long as the walk. Rémy chose on 22 December 2026 that scrolling alone would not open them.

From there, scrolling the page takes the camera along five fridges, then to the till, and back to the street. Each fridge holds one project of `PROJECTS` in `src/content/facts.ts`, the latest first, and nothing else. The project has become a product: a lunch tray for Kasten, a sheet mask for Oli's Lab, cup noodles whose noodles are laces for KicksFolio, a can that is a drum for Drum'n Learn, a rice triangle with a goblin on it for Enigma. The glass of each fridge is fogged. A finger across it wipes the fog, which comes back after a few seconds, and words are already written in it. A tap or a button opens the door: the product comes to the camera and turns, and its story is told under it, with its stack and its link. Wiping is never needed to open.

At the till, the ticket prints. It is the career, the latest step first: the talk at Lyon Craft, Oli's Lab, Spash, Le Wagon, Ada, the two tries at 42 and Maximo, each with its years and its text. Kasten and KicksFolio, the two other steps of `CAREER`, are printed below with the projects and their years. Then it says from when Rémy is available, and gives the address, to write to or to copy. A button leads to it from anywhere in the shop, for a visitor in a hurry. Volvic sleeps on the counter (ADR 0012).

The ticket is the page itself, not a picture of it: plain HTML that slides over the scene as the page goes on scrolling. It is there without JavaScript and without 3D, a screen reader reads it, and its text can be selected. The words of the products are in the HTML too, in `TextVersion.tsx`, as everywhere (ADR 0002).

Four colours and no more: black, white, steel and one green, `#0b5a43`, with small touches of red. The light comes from the shop. The front is painted almost black on its canvases, and only the sign, the windows and a neon shine.

Everything is drawn by the code, like the building (ADR 0008) and the pile (ADR 0011), with React Three Fiber (ADR 0006). The one model is Volvic. What looks expensive is painted:

- The fog of a door is a canvas laid on the glass. Wiping erases it where the finger goes.
- The wet street reflects a copy of what shines, turned upside down under paving stones that let some of it through.
- There is no shadow at all.

The scene draws when something changes, and calls `invalidate()` until it rests. Two things move by themselves: the rain, only while the street is in view, and the product of an open door. A visitor who asked for less motion gets no rain, a product that stands still, doors that open at once, those of the shop too, and a camera that goes from stop to stop.

The camera walks as somebody does. The way is counted in steps, six from the street to the first fridge and two from a stop to the next. The head goes up at each one and leans to one side then to the other, by a few centimetres, and it is straight again as soon as the visitor stops. A foot is heard at the same moment, on the wet street or on the tiles. A page that goes by faster than a walk shakes less and makes no more noise. With less motion there is no walk, so no steps either. The sounds are made with Web Audio, without any file, and wait for the first press, as browsers want it. A switch at the top right silences the shop, and the browser remembers it.

Music plays low in the shop once its doors are open, for a night without customers: a zither like the gayageum, a soft bass and an hourglass drum, in twelve beats and on the five notes of a Korean mode. It was composed for the shop, and it takes a little more than a minute to come back. The street hardly hears it. The same switch silences it. It is written as notes, like the music of the GameBoy, and both are read by `src/lib/music/`: a portfolio brings its tune and what plays it.

The page scrolls with a finger that goes up or down, and the fog takes one that goes sideways. This is what `src/scene/followDrag.ts` already does. A finger that scrolls leaves no mark on the glass.

It was built in production, at its own address, before the wheel could give it, as the pile was: in `PORTFOLIOS` first, then in `ON_THE_WHEEL` on 21 December 2026, once it was done and Rémy had approved its miniature. With four portfolios the wheel has eight seats, two for each. The miniature in `wheel.blend` is a small building of Seoul, the shop on the ground floor and a floor of bricks over it, because a seat is high and narrow: about 31 KB gzipped, with an empty at the doors where the camera goes in. Its seat is mint, its card in "Cheat" is the ten of spades, and its last image in `shots.ts` has the sign, the awning and the pavement where the page draws them on a phone.

## Considered Options

- **A basket to fill with the projects, printed on the ticket:** rejected by Rémy on 21 December 2026, on the first mock-up. The visitor gained nothing by adding a project to it.
- **Blue and yellow, as in the first mock-up:** rejected. With the products of every colour it went in all directions, and it looked like a furniture shop.
- **The brand of a real chain:** rejected. The signs, the products and the logo belong to nobody but this site.
- **A ticket that only names the steps:** rejected. The other portfolios tell what each step was, and a recruiter reads it there.
- **The ticket drawn on a canvas in the scene:** rejected. It is the longest text of the portfolio: it would be small on a phone, and written a second time for screen readers.
- **Real glass, with the transmission of three.js:** rejected. It draws the scene twice at each image, on a phone, for a blur that a painted veil gives.
- **The `Reflector` of three.js for the wet street:** rejected, for the same reason. Only what shines can be seen in it anyway.
- **A Blender model for each product:** rejected, as for the pile. Each is a few shapes, and what tells the project is printed on it.
- **Other products around those of the projects:** rejected. In the first mock-up, they hid the five that matter.

- **Doors that slide by themselves as the page scrolls:** what the shop did first, rejected by Rémy on 22 December 2026. A browser only lets a page make a sound after a press, so a visitor who only scrolled could never hear the shop.
- **The title on a label over the street:** what the shop did first, rejected by Rémy the same day. It belonged to the page and not to the street.
- **The poster on the window, beside the doors:** rejected. A phone in portrait only shows a strip of the window.
- **A traditional song, such as Arirang:** rejected. Everyone would know it, and it would tell a postcard instead of a shop at night.
- **A recording:** rejected. It weighs far more than notes, and its rights would have to be bought.

## Consequences

- A visitor who only scrolls stays in the street. The line and the button at the bottom of the screen say what to do, and "My career" leads to the ticket without the walk. Without JavaScript or without 3D there is no door: the ticket is on the page.
- The domain says where the visitor is, which door is open and how fogged each one is. It is plain TypeScript, built with tests (ADR 0004). The street, the shop and the gestures on the glass are checked by eye, on a phone first.
- A finger that wipes is the one gesture that a visitor has to discover. Words in the fog and a line under the door say it, and nothing depends on it.
- What is written in Korean still has to be read by a speaker. That was meant to come before the shop joined the wheel, and Rémy chose not to wait for it. It is only decoration: everything that tells something is in French or in English.
- A new project is one more fridge, the first after the doors, and one more stop.
- The pages of the shop keep the limit of weight of the others (`pnpm weight`).
