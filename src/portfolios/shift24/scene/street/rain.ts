import { BufferAttribute, BufferGeometry, LineBasicMaterial, LineSegments } from 'three';
import { createChance } from '../chance';

const DROPS = 200;
const HIGHEST = 10;

/** Fine rain, mostly seen in the light of the shop. */
export function createRain() {
  const chance = createChance(41);
  const drops = Array.from({ length: DROPS }, () => ({
    x: chance(-3.5, 3.5),
    z: chance(1.2, 8.2),
    speed: chance(9, 14),
  }));
  const heights = drops.map(() => chance(0, HIGHEST));
  const positions = new BufferAttribute(new Float32Array(DROPS * 6), 3);
  const geometry = new BufferGeometry().setAttribute('position', positions);
  const rain = new LineSegments(geometry, new LineBasicMaterial({ color: '#cfe2dc', transparent: true, opacity: 0.2 }));
  rain.frustumCulled = false;

  return {
    rain,
    fall: (elapsed: number) => {
      drops.forEach((drop, index) => {
        const lower = (heights[index] ?? 0) - drop.speed * elapsed;
        const y = lower < 0 ? HIGHEST : lower;
        heights[index] = y;
        positions.setXYZ(index * 2, drop.x, y, drop.z);
        positions.setXYZ(index * 2 + 1, drop.x + 0.015, y + 0.2, drop.z);
      });
      positions.needsUpdate = true;
    },
  };
}
