# The building is drawn by the code and the page climbs it

The building of the door-to-door is ten times the same floor, seen in section: a landing with a door, and a staircase in two flights, one in front of the other. Everything is a volume in real 3D, written as outlines with a depth in `scene/building/`, like the paper of the character (ADR 0007). Each edge becomes a thin black bar of the scene, cut in parts that waver like a line drawn by hand. Every sketch is drawn twice, and one drawing takes the place of the other about four times a second: that is how the lines tremble.

Scrolling the page is what makes the character climb. The scroll says where they have to be, in floors, and they walk there at a pace that can be seen. They are never more than one floor behind: a visitor who goes straight to a distant floor sees them arrive by its stairs, and not ten flights in a blur. The building has one shape, its plan in `plan.ts`, which the domain uses to walk and the scene to draw.

Every door opens when the character rings, but for the one of School 42, slammed twice in their face. The last one, the place of the visitor, opens like the others. Only then can the visitor read the email address, copy it, or choose to write. Until 16 December 2026 pressing that door opened the mail app at once: those who have none saw nothing happen, and the others had not asked for it.

A door that has answered speaks in two steps. A hook of two or three lines comes under it, while its room stays in view, and opens the whole story on a sheet over the building. School 42 speaks too, after its second refusal. The sheet is a `<dialog>` of the browser: it holds the focus, closes with Escape, and the page behind it does not climb. The last door has no sheet: its hook and the address are all there is to say. The same words are in the HTML of the page (ADR 0002).

The floors and the other language are in a menu. Its button, at the top right, tells the floor, and a sheet of paper folded like an accordion opens from it. It is drawn with the transforms of the browser, over the scene, for the text to stay text. A large screen that lies down has room for the panel of a lift instead, with the language under the floors. Until 16 December 2026 that panel was on every screen: on a phone held upright it covered a good part of the building, and nothing led to the other language.

The page that opens on a floor, after a change of language or a reload, finds the character already there.

## Considered Options

- **Lines as thick on the screen wherever they are**, with the `Line2` of three.js as in the mock-up: rejected. It brings classes and shaders that the GameBoy does not use, and a line that gets no thinner with distance belongs less to the building.
- **One mesh for each wall, step or line:** rejected. The cost of an image on a phone comes mostly from the number of drawing calls. A whole floor is one.
- **Lines that tremble at every image:** rejected. It would keep a phone drawing sixty times a second for a page where nothing moves.
- **The address as a drawing in the last room:** rejected. It could be neither selected nor read aloud. It is plain HTML, over the scene.
- **The whole story under the door:** rejected. On a phone held upright it would leave nothing of the room. The hook alone said too little about the projects.
- **The menu on every screen:** rejected. A large screen has the room to show every floor at once, one press away.
- **The menu as a `<dialog>`, like the sheet of a story:** rejected. Its button has to stay within reach to fold it again, and everything outside an open dialog is out of reach.
- **A lift for the distant floors:** rejected for now. It is one more thing to draw and to wait for. Arriving by the stairs needs nothing new.

## Consequences

- The lines stop trembling while the page is hidden, and for a visitor who prefers less motion, who also goes from door to door without seeing the climb.
- The floors share the geometry of their landing and stairs. Only the plates of a floor and what is behind its door are its own. A room is furnished the first time somebody rings there, and drawn while its door is open.
- A room is composed for a phone held upright, where its door is less than half as wide as the screen: one idea, a few large things. The camera stands on the right, so the left wall of a room is seen, and hardly the right one.
- The camera leaves the words their place on a phone held upright. Their height is written in the scene, because the camera moves before they show: a longer hook, or one more line at the last door, changes it there too.
- Nothing climbs behind the open menu: the page does not scroll and the arrows do nothing, until a floor is chosen or the menu is folded.
- The menu is a list of parts between two creases. A new entry is one more part, and one more row in the height that they share on a small phone.
- Over the building, orange also marks the one thing to press in the words of a door: to read more, or to write. Rémy asked for it on 16 December 2026.
- What is out of view is not drawn: three.js skips it, floor by floor.
- A decor has no say in how a visit goes: the domain opens the doors, and the scene shows the room behind the ones that are not closed.
- The building and its rooms are black, white and sand. In a room, orange is kept for its subject: the goblins, the pads of the drum machine, the empty chair. The rooms had orange walls at first, and it was everywhere at once: on 16 December 2026 Rémy found that the eye had nowhere to rest.
