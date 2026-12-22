// 看板の形の枠(ボタン・説明の帯・進み具合の棒)。四すみ(ボルト)はそのままで、辺だけを伸ばす
const SLICE = 32; // 四すみのボルトまでの大きさ(assets/button.png で)
export const DONE_TINT = 0x9fd49a; // 押し終わったボタンを緑がかった色にする

export function makePanel(scene, x, y, w, h, key = 'button', slice = SLICE, tile = false) {
  // 小さい枠は大きく作って縮める(四すみが入りきらないため)
  const k = Math.max(1, Math.ceil((slice * 2 + 8) / h));
  return scene.add.nineslice(x, y, key, undefined, w * k, h * k, slice, slice, slice, slice, tile, tile).setScale(1 / k);
}

// 困りごとの札(黄色と黒のしまのふち)。しま模様は伸ばさずにくり返す。setText で札の幅も合わせる
export function makeTag(scene, x, y, text, font) {
  const t = scene.add.text(0, 0, text, { fontFamily: font, fontSize: '16px', fontStyle: 'bold', color: '#fff6e0' }).setOrigin(0.5);
  const bg = makePanel(scene, 0, 0, t.width + 44, 40, 'tag', 16, true); // しまの太さ 16px(絵)→ 画面で約8px
  const c = scene.add.container(x, y, [bg, t]);
  c.setText = s => { t.setText(s); bg.setSize((t.width + 44) / bg.scaleX, bg.height); return c; };
  return c;
}

export function makeButton(scene, x, y, w, h) {
  return makePanel(scene, x, y, w, h).setInteractive({ useHandCursor: true });
}
