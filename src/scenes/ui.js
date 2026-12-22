// 看板の形のボタン。四すみ(ボルト)はそのままで、辺だけを伸ばす
const SLICE = 32; // 四すみのボルトまでの大きさ(assets/button.png で)
export const DONE_TINT = 0x9fd49a; // 押し終わったボタンを緑がかった色にする

export function makeButton(scene, x, y, w, h) {
  // 小さいボタンは2倍の大きさで作って縮める(四すみが入りきらないため)
  const k = h < SLICE * 2 + 8 ? 2 : 1;
  return scene.add.nineslice(x, y, 'button', undefined, w * k, h * k, SLICE, SLICE, SLICE, SLICE)
    .setScale(1 / k).setInteractive({ useHandCursor: true });
}
