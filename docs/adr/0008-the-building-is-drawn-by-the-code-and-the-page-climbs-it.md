# The building is drawn by the code and the page climbs it

The building of the door-to-door is ten times the same floor, seen in section: a landing with a door, and a staircase in two flights, one in front of the other. Everything is a volume in real 3D, written as outlines with a depth in `scene/building/`, like the paper of the character (ADR 0007). Each edge becomes a thin black bar of the scene, cut in parts that waver like a line drawn by hand. Every sketch is drawn twice, and one drawing takes the place of the other about four times a second: that is how the lines tremble.

Scrolling the page is what makes the character climb. The scroll says where they have to be, in floors, and they walk there at a pace that can be seen. They are never more than one floor behind: a visitor who goes straight to a distant floor sees them arrive by its stairs, and not ten flights in a blur. The building has one shape, its plan in `plan.ts`, which the domain uses to walk and the scene to draw.

## Considered Options

- **Lines as thick on the screen wherever they are**, with the `Line2` of three.js as in the mock-up: rejected. It brings classes and shaders that the GameBoy does not use, and a line that gets no thinner with distance belongs less to the building.
- **One mesh for each wall, step or line:** rejected. The cost of an image on a phone comes mostly from the number of drawing calls. A whole floor is one.
- **Lines that tremble at every image:** rejected. It would keep a phone drawing sixty times a second for a page where nothing moves.
- **A lift for the distant floors:** rejected for now. It is one more thing to draw and to wait for. Arriving by the stairs needs nothing new.

## Consequences

- The lines stop trembling while the page is hidden, and for a visitor who prefers less motion, who also goes from door to door without seeing the climb.
- The floors share the geometry of their landing and stairs. Only the plates of a floor, and later what is behind its door, are its own.
- What is out of view is not drawn: three.js skips it, floor by floor.
- A decor has no say in how a visit goes: the domain opens the doors, and the scene shows the room behind the ones that are not closed.
- Strong orange belongs to the rooms. The building is black, white and sand, so that an open door is what one sees first.
