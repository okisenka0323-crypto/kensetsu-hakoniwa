// 仮の絵。あとで同じキー・同じ大きさの画像ファイルに差しかえる(設計のまとめ 8)。
const C = {
  snow: 0xdfe7f0, snowShade: 0xb9c6d6, night: 0x1b2740, wall: 0x8a7f74, wallDark: 0x6b6259,
  window: 0xffc861, roof: 0x4a3b36, steel: 0x7d8ea3, steelDark: 0x55657a, concrete: 0xa7a29a,
  soil: 0x6e5440, gravel: 0x9a948a, asphalt: 0x3a3d44, line: 0xf3efe6, helmet: 0xf2c230,
  skin: 0xe8c3a0, blue: 0x2f5fa0, orange: 0xe07b2e, green: 0x3e7a4f, red: 0xc94a3a, white: 0xf3efe6,
};

// 本物の絵(assets/ に置いた PNG)。ここにあるキーは仮の絵を作らない
// 人・乗り物・小物・景色は、画面に出す大きさで保存してある(拡大しない)
export const REAL_ART = ['bld_0', 'bld_1', 'bld_2', 'bld_3', 'road_0', 'road_1', 'road_2', 'road_3',
  'worker', 'inspector', 'guide', 'truck', 'excavator', 'roller', 'car', 'rail', 'cone', 'clutter', 'materials',
  'tree', 'house_bg', 'title_bg', 'button', 'tag', 'yard', 'bent_panel', 'hole', 'icon_safety', 'icon_quality', 'icon_schedule', 'icon_cost', 'ground', 'cheer_0', 'cheer_1', 'cheer_2'];

function bake(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ add: false });
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function diamond(g, cx, cy, w, h, color) {
  g.fillStyle(color);
  g.fillPoints([{ x: cx, y: cy - h / 2 }, { x: cx + w / 2, y: cy }, { x: cx, y: cy + h / 2 }, { x: cx - w / 2, y: cy }], true);
}

// 斜め見下ろしの箱(左面・右面・上面)
function isoBox(g, cx, baseY, w, depth, height, top, left, right) {
  const hw = w / 2, hd = depth / 2;
  g.fillStyle(left);
  g.fillPoints([{ x: cx - hw, y: baseY - hd }, { x: cx, y: baseY }, { x: cx, y: baseY - height }, { x: cx - hw, y: baseY - hd - height }], true);
  g.fillStyle(right);
  g.fillPoints([{ x: cx, y: baseY }, { x: cx + hw, y: baseY - hd }, { x: cx + hw, y: baseY - hd - height }, { x: cx, y: baseY - height }], true);
  g.fillStyle(top);
  g.fillPoints([{ x: cx - hw, y: baseY - hd - height }, { x: cx, y: baseY - height }, { x: cx + hw, y: baseY - hd - height }, { x: cx, y: baseY - depth - height }], true);
}

function person(g, body, hat = C.helmet) {
  g.fillStyle(0x222222); g.fillRect(5, 18, 2, 6); g.fillRect(9, 18, 2, 6);
  g.fillStyle(body); g.fillRect(4, 9, 8, 10);
  g.fillStyle(C.skin); g.fillRect(5, 4, 6, 5);
  g.fillStyle(hat); g.fillRect(4, 1, 8, 4);
}

export function makePlaceholderTextures(scene) {
  bake(scene, 'ground', 64, 32, g => { diamond(g, 32, 16, 64, 32, C.snow); diamond(g, 32, 17, 56, 26, C.snowShade); diamond(g, 32, 16, 54, 24, C.snow); });
  bake(scene, 'tree', 32, 48, g => {
    g.fillStyle(0x4a3628); g.fillRect(14, 36, 4, 12);
    g.fillStyle(C.green); g.fillTriangle(16, 4, 4, 38, 28, 38);
    g.fillStyle(C.white); g.fillTriangle(16, 4, 10, 16, 22, 16);
  });
  bake(scene, 'house_bg', 96, 96, g => {
    isoBox(g, 48, 92, 80, 40, 40, C.roof, C.wallDark, C.wall);
    g.fillStyle(C.window); g.fillRect(58, 62, 8, 8); g.fillRect(70, 56, 8, 8);
  });

  // ビル(192×256)。0:基礎 1:鉄骨 2:外壁・窓 3:完成
  const B = (i) => g => {
    isoBox(g, 96, 250, 176, 88, 10, C.concrete, 0x8d8880, 0x9d988f);
    if (i === 0) {
      g.lineStyle(2, C.steelDark);
      for (let x = 30; x <= 160; x += 16) g.lineBetween(x, 196, x, 186);
      return;
    }
    if (i === 1) {
      g.lineStyle(3, C.steel);
      for (const h of [60, 120, 180]) {
        g.lineBetween(8, 196 - h, 96, 240 - h); g.lineBetween(96, 240 - h, 184, 196 - h);
      }
      for (const x of [8, 52, 96, 140, 184]) {
        const y0 = x <= 96 ? 196 + (x - 8) / 2 : 240 - (x - 96) / 2;
        g.lineBetween(x, y0, x, y0 - 180);
      }
      return;
    }
    isoBox(g, 96, 240, 176, 88, 180, i === 3 ? 0x5d6470 : 0x6d7480, C.wallDark, C.wall);
    g.fillStyle(i === 3 ? C.window : 0x445066);
    for (let f = 0; f < 3; f++) for (let k = 0; k < 3; k++) {
      g.fillRect(112 + k * 24, 196 - f * 60 - k * 12, 12, 26);
      g.fillRect(20 + k * 24, 170 - f * 60 + k * 12, 12, 26);
    }
  };
  for (let i = 0; i < 4; i++) bake(scene, `bld_${i}`, 192, 256, B(i));

  // 道路(320×160)。0:掘った溝 1:砂利 2:アスファルト 3:白線
  const R = (i) => g => {
    const pts = [{ x: 0, y: 80 }, { x: 160, y: 0 }, { x: 320, y: 80 }, { x: 160, y: 160 }];
    g.fillStyle([C.soil, C.gravel, C.asphalt, C.asphalt][i]); g.fillPoints(pts, true);
    if (i === 1) { g.fillStyle(0x7f7a72); for (let k = 0; k < 120; k++) g.fillRect((k * 37) % 280 + 20, (k * 53) % 120 + 20, 2, 2); }
    if (i === 3) { g.fillStyle(C.line); for (let x = 30; x < 290; x += 40) g.fillRect(x, 79, 20, 3); }
  };
  for (let i = 0; i < 4; i++) bake(scene, `road_${i}`, 320, 160, R(i));

  bake(scene, 'worker', 16, 24, g => person(g, C.blue));
  bake(scene, 'inspector', 16, 24, g => person(g, C.white, C.white));
  bake(scene, 'guide', 16, 24, g => { person(g, C.orange); g.fillStyle(C.red); g.fillRect(12, 8, 4, 3); });
  bake(scene, 'truck', 64, 40, g => { isoBox(g, 40, 36, 44, 22, 16, 0x9aa3ad, 0x6f7883, 0x838c97); isoBox(g, 16, 30, 20, 12, 18, C.blue, 0x234a7d, C.blue); });
  bake(scene, 'excavator', 64, 48, g => { isoBox(g, 30, 44, 40, 20, 14, C.helmet, 0xb8931f, C.helmet); g.lineStyle(4, 0xb8931f); g.lineBetween(36, 20, 54, 8); g.lineBetween(54, 8, 60, 26); });
  bake(scene, 'roller', 56, 40, g => { isoBox(g, 30, 36, 34, 18, 14, C.helmet, 0xb8931f, C.helmet); g.fillStyle(0x555555); g.fillRect(4, 26, 12, 12); });
  bake(scene, 'car', 48, 28, g => { isoBox(g, 24, 26, 40, 18, 10, C.red, 0x8f3328, C.red); g.fillStyle(0x9fc3e0); g.fillRect(20, 4, 10, 5); });
  bake(scene, 'rail', 64, 16, g => { g.fillStyle(C.helmet); g.fillRect(0, 2, 64, 3); for (let x = 0; x < 64; x += 16) g.fillRect(x, 2, 3, 14); });
  bake(scene, 'cone', 12, 16, g => { g.fillStyle(C.orange); g.fillTriangle(6, 0, 0, 14, 12, 14); g.fillStyle(C.white); g.fillRect(3, 7, 6, 2); g.fillStyle(0x333333); g.fillRect(0, 14, 12, 2); });
  bake(scene, 'clutter', 32, 16, g => { g.fillStyle(0x7a5a3a); g.fillRect(2, 8, 14, 4); g.fillRect(12, 4, 4, 10); g.fillStyle(C.steel); g.fillRect(18, 10, 12, 3); });
  bake(scene, 'materials', 48, 32, g => { isoBox(g, 24, 30, 40, 20, 8, 0xb08a5a, 0x7f6240, 0x96744c); isoBox(g, 24, 22, 32, 16, 6, C.steel, C.steelDark, C.steel); });
}

export const TEXTURE_KEYS = ['ground', 'tree', 'house_bg', 'bld_0', 'bld_1', 'bld_2', 'bld_3', 'road_0', 'road_1', 'road_2', 'road_3',
  'worker', 'inspector', 'guide', 'truck', 'excavator', 'roller', 'car', 'rail', 'cone', 'clutter', 'materials'];
