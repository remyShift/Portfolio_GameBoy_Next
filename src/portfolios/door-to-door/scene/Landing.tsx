import { LANDING_END } from '../character';
import { INK } from './drawing/marks';

const LINE = 6;
const DEPTH = -90;
// Past the end of the walk, for an arm and what it carries.
const WALL = LANDING_END + 170;
const WALL_HEIGHT = 900;
const BOARD = 130;
const BOARDS = Array.from({ length: 2 * Math.floor(WALL / BOARD) + 1 }, (_, index) => {
  return (index - Math.floor(WALL / BOARD)) * BOARD;
});

/** The ground and two walls, until there is a building. The boards show how far the character walks. */
export default function Landing() {
  return (
    <group position={[0, 0, DEPTH]}>
      <InkedLine x={0} y={0} width={2 * WALL} height={LINE} />
      <InkedLine x={-WALL} y={WALL_HEIGHT / 2} width={LINE} height={WALL_HEIGHT} />
      <InkedLine x={WALL} y={WALL_HEIGHT / 2} width={LINE} height={WALL_HEIGHT} />
      {BOARDS.map((x) => (
        <InkedLine key={x} x={x} y={12} width={4} height={24} />
      ))}
    </group>
  );
}

interface InkedLineProps {
  x: number;
  y: number;
  width: number;
  height: number;
}

function InkedLine({ x, y, width, height }: InkedLineProps) {
  return (
    <mesh position={[x, y, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial color={INK} toneMapped={false} />
    </mesh>
  );
}
