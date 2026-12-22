import { MANAGEMENTS, createSite, fix, step, stageIndex, fixedCount } from '../logic/site.js';
import { SITES, BUTTONS, METER_LABELS } from '../data/sites.js';
import { moveAlong, place } from './actors.js';
import { makePlaceholderTextures } from '../art/placeholder.js';
import { SPEED } from '../config.js';
import { makeButton, makePanel, makeTag, DONE_TINT } from './ui.js';

export const FONT = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", sans-serif';
const INK = '#f3efe6';   // 紺のボタン・説明の帯の上の文字
const DARK = '#1b2740';  // 明るい背景の上の文字
const PANEL_STRAIGHT = -13; // bent_panel をまっすぐに起こす角度
export const DAY_SKY = '#a9c4dc'; // 現場の画面の背景(冬の昼の空)

export class SiteScene extends Phaser.Scene {
  constructor() { super('SiteScene'); }

  init(data) {
    this.siteKey = data.siteKey || 'building';
    this.site = SITES[this.siteKey];
    this.state = createSite();
    this.stage = -1;
    this.leaving = false;
    this.safetyReady = this.scheduleReady = this.working = false;
    this.waitSafety = null;
    this.speed = 1;
  }

  create() {
    if (!this.textures.exists('ground')) makePlaceholderTextures(this);
    this.cameras.main.setBackgroundColor(DAY_SKY);
    this.tweens.timeScale = 1;
    this.drawGround();
    const m = this.site.main;
    this.main = this.site.flat
      ? this.add.image(m.x, m.y, this.site.stageTexture + '0').setScale(1.6).setDepth(-5000)
      : place(this, m.x, m.y, this.site.stageTexture + '0');
    this.zones = {};
    for (const k of MANAGEMENTS) this.zones[k] = this.buildBad(k);
    this.makeMeters();
    this.makeProgress();
    this.makeButtons();
    this.lineBox = makePanel(this, 640, 112, 980, 68).setDepth(5000).setVisible(false);
    this.lineText = this.add.text(640, 112, '', { fontFamily: FONT, fontSize: '20px', color: INK, wordWrap: { width: 920, useAdvancedWrap: true }, align: 'center' })
      .setOrigin(0.5).setDepth(5001);
  }

  drawGround() {
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const x = 640 + (i - j) * 32, y = 330 + (i + j) * 16;
      if (y < 84 || y > 580 || x < -32 || x > 1312) continue;
      this.add.image(x, y, 'ground').setDepth(-10000);
    }
    for (const [x, y] of [[180, 300], [230, 330], [1080, 300], [1130, 340], [300, 230], [990, 230]]) place(this, x, y, 'tree');
    for (const [x, y] of [[150, 470], [1150, 480]]) place(this, x, y, 'house_bg');
  }

  label(z, text) {
    return makeTag(this, z.x, z.y - 64, text, FONT).setDepth(4000);
  }

  // 4つの困りごと。管理ごとに場所を分ける(設計のまとめ 6-2)
  buildBad(k) {
    const z = this.site.zones[k];
    const o = { label: this.label(z, k === 'quality' ? '検査していない' : this.site.bad[k]), items: [] };
    const idle = s => this.tweens.add({ targets: s, y: s.y - 2, duration: 600, yoyo: true, repeat: -1 });
    const road = this.siteKey === 'road';
    if (k === 'safety') {
      o.clutter = place(this, z.x + 10, z.y + 4, 'clutter');
      o.workers = [place(this, z.x - 24, z.y, 'worker'), place(this, z.x + 30, z.y + 10, 'worker')];
      o.workers.forEach(idle);
      if (road) o.car = place(this, z.x - 170, z.y - 50, 'car');
    } else if (k === 'quality') {
      if (road) {
        o.bumps = [0, 1, 2].map(i => this.add.image(z.x - 30 + i * 30, z.y - 6 + i * 4, 'hole').setDepth(z.y - 300).setAlpha(0));
      } else {
        o.panel = this.add.image(z.x, z.y - 30, 'bent_panel').setDepth(this.site.main.y + 1).setAlpha(0); // 壁の手前に出す。絵がもともと傾いている
      }
    } else if (k === 'schedule') {
      o.machine = place(this, z.x, z.y, road ? 'roller' : 'excavator');
      if (road) o.machine.setTexture('excavator');
      o.workers = [place(this, z.x + 50, z.y + 6, 'worker'), place(this, z.x + 74, z.y - 6, 'worker')];
      o.wait = this.add.text(z.x + 62, z.y - 40, '…', { fontFamily: FONT, fontSize: '22px', color: DARK }).setOrigin(0.5).setDepth(4000);
    } else if (k === 'cost') {
      o.sign = this.add.image(z.x - 10, z.y + 4, 'yard').setDepth(z.y - 50);
    }
    return o;
  }

  // ボタンを押したときの変化。「だれが何を確かめ、次の作業がどう変わったか」を1つ見せる
  playGood(k) {
    const z = this.site.zones[k], o = this.zones[k], road = this.siteKey === 'road';
    this.tweens.add({ targets: o.label, alpha: 0, duration: 400, onComplete: () => o.label.destroy() });
    if (k === 'safety') {
      o.workers.forEach(w => this.tweens.killTweensOf(w));
      const meet = { x: z.x, y: z.y + 18 };
      const leader = place(this, z.x - 120, z.y + 40, road ? 'guide' : 'inspector');
      moveAlong(this, leader, [{ x: meet.x - 10, y: meet.y + 6 }], 90);
      o.workers.forEach((w, i) => moveAlong(this, w, [{ x: meet.x + (i ? 22 : -30), y: meet.y + (i ? -4 : 2) }], 70));
      this.time.delayedCall(2200, () => {
        this.tweens.add({ targets: o.clutter, alpha: 0, duration: 500 });
        if (road) {
          for (let i = 0; i < 4; i++) place(this, z.x + 50 + i * 22, z.y - 10 - i * 11, 'cone').setAlpha(0).setData('in', 1);
          this.children.list.filter(c => c.getData && c.getData('in')).forEach(c => this.tweens.add({ targets: c, alpha: 1, duration: 500 }));
          moveAlong(this, leader, [{ x: z.x + 40, y: z.y + 30 }], 60);
          // 車は道路の外側の車線を、コーンの外を通る
          if (o.car) moveAlong(this, o.car, [{ x: 560, y: 120 }, { x: 820, y: 250 }, { x: 560, y: 120 }, { x: 300, y: 250 }], 70, { loop: true });
        } else {
          // 手すりは基礎の左手前のふちに沿って立てる(ビルの足元の位置から決める)
          const m = this.site.main;
          const rail = place(this, m.x - 43, m.y + 14, 'rail').setAlpha(0);
          this.tweens.add({ targets: rail, alpha: 1, duration: 500 });
        }
        o.workers.forEach((w, i) => moveAlong(this, w, [{ x: z.x - 40 + i * 70, y: z.y - 6 }, { x: z.x + 20 + i * 40, y: z.y + 20 }], 40, { loop: true }));
        this.safetyReady = true;
        this.startWork();
      });
    } else if (k === 'quality') {
      const insp = place(this, 1320, z.y + 50, 'inspector');
      moveAlong(this, insp, [{ x: z.x + 40, y: z.y + 20 }], 110, {
        onDone: () => this.tweens.add({ targets: insp, y: insp.y - 4, duration: 180, yoyo: true, repeat: 3, onComplete: () => {
          o.checked = true;
          this.finishQuality();
          const ok = this.add.text(z.x, z.y - 70, '合格', { fontFamily: FONT, fontSize: '20px', color: '#1d2b1f', backgroundColor: '#cfe3c4', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(4000);
          this.tweens.add({ targets: ok, y: ok.y - 12, alpha: 0, delay: 1600, duration: 800, onComplete: () => ok.destroy() });
        } }),
      });
    } else if (k === 'schedule') {
      o.wait.destroy();
      // まず待ち場所で段取りの打ち合わせ。作業を始めるのは安全がそろってから
      const [a, b] = o.workers;
      moveAlong(this, a, [{ x: z.x + 30, y: z.y + 14 }], 40);
      moveAlong(this, b, [{ x: z.x + 46, y: z.y + 2 }], 40);
      this.scheduleReady = true;
      this.time.delayedCall(1500, () => this.startWork());
    } else if (k === 'cost') {
      const truck = place(this, 1340, z.y + 70, 'truck');
      const deliver = () => moveAlong(this, truck, [{ x: z.x + 50, y: z.y + 20 }], 120, { onDone: () => {
        if (!o.stock) {
          o.stock = place(this, z.x - 10, z.y, 'materials').setAlpha(0);
          const crew = place(this, z.x - 50, z.y + 14, 'worker').setAlpha(0);
          this.tweens.add({ targets: [o.stock, crew], alpha: 1, duration: 500 });
          moveAlong(this, crew, [{ x: z.x - 140, y: z.y - 30 }, { x: z.x - 50, y: z.y + 14 }], 40, { loop: true });
        }
        this.time.delayedCall(1500, () => moveAlong(this, truck, [{ x: 1340, y: z.y + 70 }], 120, { onDone: () => this.time.delayedCall(6000, deliver) }));
      } });
      deliver();
    }
  }

  // 段取りと安全の両方がそろったら、重機と職人さんが順番どおりに動き出す
  startWork() {
    if (this.working || !this.safetyReady || !this.scheduleReady) {
      if (this.scheduleReady && !this.safetyReady && !this.waitSafety) {
        const z = this.site.zones.schedule;
        this.waitSafety = this.label(z, '安全の準備ができたら作業開始');
      }
      return;
    }
    this.working = true;
    this.waitSafety?.destroy();
    const z = this.site.zones.schedule, o = this.zones.schedule, [a, b] = o.workers;
    moveAlong(this, o.machine, [{ x: z.x + 60, y: z.y - 30 }, { x: z.x - 20, y: z.y + 10 }, { x: z.x, y: z.y }], 45, { loop: true });
    moveAlong(this, a, [{ x: z.x - 40, y: z.y - 50 }, { x: z.x - 90, y: z.y - 20 }, { x: z.x + 50, y: z.y + 6 }], 45, { loop: true });
    moveAlong(this, b, [{ x: z.x + 110, y: z.y - 40 }, { x: z.x + 74, y: z.y - 6 }], 45, { loop: true });
  }

  // 品質:ゆがみ・でこぼこは仕上げの段階(3段目)から見える。検査が済んでいれば、きれいに仕上がる
  updateQuality(look) {
    const o = this.zones.quality;
    if (look < 2 || o.shown) return;
    o.shown = true;
    if (!o.checked) {
      if (o.label.active) o.label.setText(this.site.bad.quality);
      this.tweens.add({ targets: o.panel ?? o.bumps, alpha: 1, duration: 600 });
    } else {
      o.panel?.setAngle(PANEL_STRAIGHT);
      this.finishQuality();
    }
  }

  finishQuality() {
    const o = this.zones.quality, z = this.site.zones.quality;
    if (!o.shown || o.finished) return;
    o.finished = true;
    if (o.panel) {
      // まっすぐに直したら、壁になじむよう消す(本物の絵の壁に板が残らないように)
      this.tweens.add({ targets: o.panel, angle: PANEL_STRAIGHT, duration: 700, ease: 'Back.easeOut',
        onComplete: () => this.tweens.add({ targets: o.panel, alpha: 0, delay: 600, duration: 800 }) });
    }
    if (o.bumps) {
      const r = place(this, z.x - 70, z.y + 4, 'roller');
      moveAlong(this, r, [{ x: z.x + 70, y: z.y + 4 }], 50, { onDone: () => moveAlong(this, r, [{ x: z.x - 70, y: z.y + 4 }, { x: z.x + 70, y: z.y + 4 }], 50, { loop: true }) });
      this.tweens.add({ targets: o.bumps, alpha: 0, duration: 2600 });
    }
  }

  makeMeters() {
    this.meters = {};
    MANAGEMENTS.forEach((k, i) => {
      const x = 120 + i * 290;
      this.add.image(x - 22, 40, 'icon_' + k).setDepth(5000);
      this.add.text(x, 40, METER_LABELS[k], { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: DARK }).setOrigin(0, 0.5).setDepth(5000);
      const cells = [0, 1, 2, 3, 4].map(c => this.add.rectangle(x + 64 + c * 34, 40, 28, 18, c === 0 ? 0xd9a441 : 0x2a3550).setStrokeStyle(2, 0x16203a).setDepth(5000));
      this.meters[k] = cells;
    });
  }

  fillMeter(k) {
    this.meters[k].forEach((c, i) => this.time.delayedCall(i * 150, () => c.setFillStyle(0x6fbf73)));
  }

  makeProgress() {
    makePanel(this, 640, 596, 676, 34).setDepth(4999); // 棒のまわりの枠
    this.add.rectangle(640, 596, 640, 14, 0x16203a).setDepth(5000);
    this.bar = this.add.rectangle(320, 596, 0, 12, 0xd9a441).setOrigin(0, 0.5).setDepth(5001);
    this.stageText = this.add.text(320, 562, '', { fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: DARK }).setOrigin(0, 0.5).setDepth(5000);
    this.holdText = this.add.text(960, 562, '', { fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#a3470f' }).setOrigin(1, 0.5).setDepth(5000);
    // 作業の速さ。4つの管理がそろってから出す(×1 → ×2 → … → ×5 → ×1)
    this.speedBtn = makeButton(this, 1110, 590, 112, 34).setDepth(5000).setVisible(false).disableInteractive();
    this.speedText = this.add.text(1110, 590, '', { fontFamily: FONT, fontSize: '16px', color: INK }).setOrigin(0.5).setDepth(5001).setVisible(false);
    this.speedBtn.on('pointerdown', () => this.setSpeed(this.speed % 5 + 1));
  }

  setSpeed(n) {
    this.speed = n;
    this.tweens.timeScale = n; // 人や車の動きも同じ速さに
    this.speedText.setText(`早送り ×${n}`);
  }

  makeButtons() {
    this.buttons = {};
    const mk = (x, w, text, onPress) => {
      const r = makeButton(this, x + w / 2, 672, w, 76).setDepth(5000);
      const t = this.add.text(x + w / 2, 672, text, { fontFamily: FONT, fontSize: '20px', color: INK, align: 'center', wordWrap: { width: w - 40, useAdvancedWrap: true } }).setOrigin(0.5).setDepth(5001);
      r.on('pointerdown', onPress);
      return { r, t };
    };
    MANAGEMENTS.forEach((k, i) => { this.buttons[k] = mk(40 + i * 248, 236, BUTTONS[k], () => this.press(k)); });
    mk(1040, 200, '最初に戻る', () => { if (!this.leaving) { this.leaving = true; this.scene.start('TitleScene'); } });
  }

  press(k) {
    if (this.state.fixed[k] || this.leaving) return; // 一度良くした管理は戻らない・押し直しても変わらない
    this.state = fix(this.state, k);
    if (fixedCount(this.state) === 4) {
      this.speedBtn.setVisible(true).setInteractive({ useHandCursor: true });
      this.speedText.setVisible(true);
      this.setSpeed(1);
    }
    const b = this.buttons[k];
    b.r.setTint(DONE_TINT).disableInteractive();
    b.t.setText('✓' + BUTTONS[k]).setFontSize(18).setColor('#e6f5dc'); // 印が1行目に収まる大きさ
    this.fillMeter(k);
    this.showLine(this.site.lines[k]);
    this.playGood(k);
  }

  showLine(text) {
    this.lineBox.setVisible(true);
    this.lineText.setText(text);
    this.lineTimer?.remove();
    this.lineTimer = this.time.delayedCall(5000, () => { this.lineBox.setVisible(false); this.lineText.setText(''); });
  }

  update(_, delta) {
    if (this.leaving) return;
    // iPad で一時停止や回転から戻った直後に、一気に進まないよう1コマの時間に上限
    this.state = step(this.state, (Math.min(delta, 100) / 1000) * SPEED * this.speed);
    const s = stageIndex(this.state.progress);
    // 最後の段階の絵は完成したときだけ。止まっている間は1つ前の絵のまま
    const look = s === 3 && !this.state.completed ? 2 : s;
    if (look !== this.stage) {
      this.stage = look;
      this.main.setTexture(this.site.stageTexture + look);
    }
    this.updateQuality(look);
    this.bar.width = 6.4 * this.state.progress;
    this.stageText.setText(`${s + 1}/4 ${s === 3 && !this.state.completed ? '仕上げ中' : this.site.stages[s]}`);
    const left = 4 - fixedCount(this.state);
    this.holdText.setText(this.state.progress >= 75 && left > 0 ? `あと${left}つ良くすると完成します` : '');
    if (this.state.completed) {
      this.leaving = true;
      this.time.delayedCall(1200, () => this.scene.start('CompleteScene', { siteKey: this.siteKey }));
    }
  }
}
