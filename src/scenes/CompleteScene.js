import { FONT, DAY_SKY } from './SiteScene.js';
import { SITES } from '../data/sites.js';

const BACK_MS = 8000; // 完成の場面のあと、自動でタイトルへ(設計のまとめ 5)

export class CompleteScene extends Phaser.Scene {
  constructor() { super('CompleteScene'); }
  init(data) { this.siteKey = data.siteKey || 'building'; }
  create() {
    const site = SITES[this.siteKey];
    this.cameras.main.setBackgroundColor(DAY_SKY);
    const pic = this.add.image(640, site.flat ? 330 : 420, site.stageTexture + '3').setScale(site.flat ? 2 : 1.5);
    if (!site.flat) pic.setOrigin(0.5, 1).setY(520);
    this.add.text(640, 90, '完成!', { fontFamily: FONT, fontSize: '72px', fontStyle: 'bold', color: '#fff6e0', stroke: '#a3470f', strokeThickness: 10 }).setOrigin(0.5).setDepth(20); // 紙吹雪より手前
    this.add.text(640, 600, site.done, { fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: '#1b2740', align: 'center', wordWrap: { width: 1000, useAdvancedWrap: true } }).setOrigin(0.5).setDepth(20);
    this.confetti();
    // 喜ぶ作業員。順番にぴょんぴょん跳ねる
    [[230, 0], [350, 1], [1050, 2]].forEach(([x, n], i) => {
      const w = this.add.image(x, 565, 'cheer_' + n).setOrigin(0.5, 1).setDepth(5);
      this.tweens.add({ targets: w, y: 540, duration: 260, yoyo: true, repeat: -1, repeatDelay: 300, delay: i * 180, ease: 'Sine.easeOut' });
    });
    // タイマーは1つだけ。触っても二重にタイトルが始まらない
    this.time.delayedCall(BACK_MS, () => this.scene.start('TitleScene'));
  }

  // 完成のお祝いの紙吹雪。小さな四角をくるくる回しながら降らせる
  confetti() {
    const colors = [0xffcc00, 0xe8553e, 0x3f7fd0, 0x5fb86a, 0xfff6e0];
    for (let i = 0; i < 70; i++) {
      const x = Phaser.Math.Between(0, 1280);
      const p = this.add.rectangle(x, Phaser.Math.Between(-400, -10), 8, 12, colors[i % colors.length]).setDepth(10);
      this.tweens.add({ targets: p, y: 760, x: x + Phaser.Math.Between(-80, 80), angle: Phaser.Math.Between(180, 720),
        duration: Phaser.Math.Between(2500, 4500), delay: Phaser.Math.Between(0, 1500), repeat: -1 });
    }
  }
}
