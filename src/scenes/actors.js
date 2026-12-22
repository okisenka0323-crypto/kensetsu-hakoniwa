import { REAL_ART } from '../art/placeholder.js';

// 人・車・重機を点から点へなめらかに動かす。前後の重なりは足元の y で決める。
export function moveAlong(scene, sprite, points, speedPxPerSec, { loop = false, onDone } = {}) {
  let prev = { x: sprite.x, y: sprite.y };
  const tweens = points.map(p => {
    const d = Math.hypot(p.x - prev.x, p.y - prev.y);
    const flip = p.x === prev.x ? null : p.x < prev.x;
    prev = p;
    return {
      x: p.x, y: p.y, duration: Math.max(1, (d / speedPxPerSec) * 1000), ease: 'Linear',
      onStart: () => { if (flip !== null) sprite.setFlipX(flip); },
      onUpdate: () => sprite.setDepth(sprite.y),
    };
  });
  return scene.tweens.chain({ targets: sprite, tweens, loop: loop ? -1 : 0, onComplete: onDone });
}

// iPad で見やすいよう、仮の絵を整数倍で大きくする(ドット絵がにじまない)
const SCALE = { worker: 2, inspector: 2, guide: 2, cone: 2, truck: 2, excavator: 2, roller: 2, car: 2, clutter: 2, materials: 2, rail: 2 };
export function place(scene, x, y, key) {
  return scene.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y).setScale(REAL_ART.includes(key) ? 1 : SCALE[key] || 1);
}
