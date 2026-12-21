"""The poses in which Volvic can sleep, as rough shapes, in the coordinates of three.js: x to the right, y up, z towards
the front, where the visitor is. He lies on the bed at y = 0. `build.py` joins the shapes into one surface.

A tube goes along points; its thickness, at each point along it, is (across, up): how far it goes on each side, and how
high it rises above its points.
"""

import math
from dataclasses import dataclass, field

from mathutils import Euler, Vector


@dataclass
class Pose:
    name: str
    spine: list
    body: object
    tail: list
    tail_size: tuple
    head_at: Vector
    head_turn: Euler
    head_size: float
    # Which ears show: the other one lies against the bed.
    ears: tuple = (-1, 1)
    # Rounder parts that make his shape: his thigh, his shoulder, his chest.
    lumps: list = field(default_factory=list)
    # Legs as tubes, each ending in a white paw.
    legs: list = field(default_factory=list)
    # Where his belly faces, from a point of his body: white there, stripes on the other side.
    belly: object = None
    # Patches of white on his coat, as (middle, radius).
    white: list = field(default_factory=list)


def on_the_side():
    """Asleep on his right side, his back away from the visitor, his white belly and his paws towards them."""
    return Pose(
        name="OnTheSide",
        spine=[Vector((-0.5, 0.15, -0.06)), Vector((-0.15, 0.16, -0.13)), Vector((0.2, 0.16, -0.1)), Vector((0.42, 0.14, -0.02))],
        body=lambda along: (0.24 + 0.06 * math.sin(along * math.pi), 0.14 + 0.03 * math.sin(along * math.pi)),
        tail=[Vector((-0.56, 0.08, -0.07)), Vector((-0.8, 0.05, 0.1)), Vector((-0.72, 0.05, 0.36)), Vector((-0.45, 0.05, 0.5)), Vector((-0.18, 0.05, 0.52))],
        tail_size=(0.07, 0.048),
        head_at=Vector((0.64, 0.22, 0.08)),
        head_turn=Euler((-0.35, 0.15, -1.45)),
        head_size=1.15,
        ears=(-1,),
        lumps=[
            # His thigh, only a little rounder than his flank.
            (Vector((-0.36, 0.17, -0.02)), (0.16, 0.06, 0.16)),
            # His rump, round, where his tail starts.
            (Vector((-0.5, 0.15, -0.06)), (0.17, 0.14, 0.22)),
            (Vector((0.24, 0.18, -0.04)), (0.17, 0.08, 0.17)),
        ],
        # Why so low: lying on his side, his legs rest on the bed, stretched out towards the visitor.
        legs=[
            [Vector((-0.32, 0.11, 0.14)), Vector((-0.14, 0.08, 0.34)), Vector((0.04, 0.07, 0.42))],
            [Vector((-0.44, 0.05, 0.14)), Vector((-0.32, 0.045, 0.34)), Vector((-0.16, 0.045, 0.46))],
            [Vector((0.28, 0.1, 0.1)), Vector((0.44, 0.08, 0.26)), Vector((0.6, 0.07, 0.34))],
            [Vector((0.24, 0.05, 0.1)), Vector((0.37, 0.045, 0.28)), Vector((0.5, 0.045, 0.4))],
        ],
        belly=lambda point, offset: Vector((0, -0.2, 1)).normalized(),
        white=[(Vector((0.42, 0.14, 0.12)), 0.12)],
    )


def loaf():
    """A loaf of bread, his paws folded under him, his head up and his eyes shut, his tail round his side."""
    return Pose(
        name="Loaf",
        spine=[Vector((0, 0.2, -0.38)), Vector((0, 0.24, -0.1)), Vector((0, 0.24, 0.12))],
        body=lambda along: (0.29 - 0.04 * along, 0.21),
        tail=[Vector((0.12, 0.06, -0.5)), Vector((0.34, 0.05, -0.32)), Vector((0.38, 0.05, -0.02)), Vector((0.3, 0.05, 0.25)), Vector((0.14, 0.05, 0.36))],
        tail_size=(0.07, 0.05),
        head_at=Vector((0, 0.44, 0.26)),
        head_turn=Euler((0.18, 0.12, 0.06)),
        head_size=1.18,
        lumps=[
            (Vector((-0.17, 0.2, -0.3)), (0.17, 0.17, 0.2)),
            (Vector((0.17, 0.2, -0.3)), (0.17, 0.17, 0.2)),
            (Vector((0, 0.2, 0.22)), (0.2, 0.18, 0.16)),
        ],
        legs=[
            [Vector((-0.1, 0.06, 0.24)), Vector((-0.1, 0.05, 0.36))],
            [Vector((0.1, 0.06, 0.24)), Vector((0.1, 0.05, 0.36))],
        ],
        belly=lambda point, offset: Vector((0, -1, 0)),
        white=[(Vector((0, 0.2, 0.36)), 0.15)],
    )


def tucked_in():
    """Curled up as one round mass, not a ring: a heavy thigh on one side, his head buried against his belly."""
    return Pose(
        name="TuckedIn",
        spine=[Vector((0.22, 0.2, 0.2)), Vector((0.18, 0.26, -0.12)), Vector((-0.12, 0.27, -0.2)), Vector((-0.26, 0.22, 0.08))],
        body=lambda along: (0.26 + 0.06 * math.sin(along * math.pi), 0.2 + 0.05 * math.sin(along * math.pi)),
        tail=[Vector((-0.42, 0.07, 0.12)), Vector((-0.32, 0.06, 0.4)), Vector((-0.02, 0.07, 0.5)), Vector((0.24, 0.1, 0.44))],
        tail_size=(0.08, 0.055),
        head_at=Vector((0.1, 0.24, 0.32)),
        head_turn=Euler((0.18, 0.3, -0.2)),
        head_size=1.12,
        lumps=[
            (Vector((-0.3, 0.3, -0.02)), (0.24, 0.2, 0.27)),
            (Vector((0.26, 0.24, -0.05)), (0.18, 0.17, 0.2)),
            (Vector((0, 0.2, 0.05)), (0.25, 0.2, 0.25)),
        ],
        legs=[[Vector((0.02, 0.07, 0.34)), Vector((-0.12, 0.06, 0.44))]],
        belly=lambda point, offset: Vector((0, -0.4, 1)).normalized(),
        white=[(Vector((0.05, 0.12, 0.38)), 0.14)],
    )


POSES = {pose.name: pose for pose in (on_the_side(), loaf(), tucked_in())}
