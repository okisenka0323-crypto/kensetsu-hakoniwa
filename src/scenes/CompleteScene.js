import { FONT } from './SiteScene.js';
import { SITES } from '../data/sites.js';

const BACK_MS = 8000; // 完成の場面のあと、自動でタイトルへ(設計のまとめ 5)

export class CompleteScene extends Phaser.Scene {
  constructor() { super('CompleteScene'); }
  init(data) { this.siteKey = data.siteKey || 'building'; }
  create() {
    const site = SITES[this.siteKey];
    const pic = this.add.image(640, site.flat ? 330 : 420, site.stageTexture + '3').setScale(site.flat ? 2 : 1.5);
    if (!site.flat) pic.setOrigin(0.5, 1).setY(520);
    this.add.text(640, 90, '完成!', { fontFamily: FONT, fontSize: '72px', color: '#ffd27a' }).setOrigin(0.5);
    this.add.text(640, 600, site.done, { fontFamily: FONT, fontSize: '26px', color: '#f3efe6', align: 'center', wordWrap: { width: 1000, useAdvancedWrap: true } }).setOrigin(0.5);
    // タイマーは1つだけ。触っても二重にタイトルが始まらない
    this.time.delayedCall(BACK_MS, () => this.scene.start('TitleScene'));
  }
}
