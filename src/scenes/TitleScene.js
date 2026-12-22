import { makePlaceholderTextures, REAL_ART } from '../art/placeholder.js';
import { FONT } from './SiteScene.js';
import { SITES } from '../data/sites.js';
import { makeButton } from './ui.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('TitleScene'); }
  preload() {
    for (const k of REAL_ART) if (!this.textures.exists(k)) this.load.image(k, `assets/${k}.png`);
  }
  create() {
    if (!this.textures.exists('ground')) makePlaceholderTextures(this);
    this.starting = false;
    this.add.image(640, 360, 'title_bg');
    // 文字は夕焼けの空に重ねる。どの色の上でも読めるよう紺のふちを付ける
    this.add.text(640, 105, '建設の箱庭', { fontFamily: FONT, fontSize: '72px', fontStyle: 'bold', color: '#fff6e0', stroke: '#16203a', strokeThickness: 10 }).setOrigin(0.5);
    this.add.text(640, 178, '4つの管理で、困っている現場を良くしよう', { fontFamily: FONT, fontSize: '26px', color: '#fff6e0', stroke: '#16203a', strokeThickness: 6 }).setOrigin(0.5);
    [['building', 440], ['road', 840]].forEach(([key, x]) => {
      const r = makeButton(this, x, 580, 300, 100);
      this.add.text(x, 580, SITES[key]?.name ?? '道路', { fontFamily: FONT, fontSize: '40px', color: '#f3efe6' }).setOrigin(0.5);
      r.on('pointerdown', () => {
        if (this.starting || !SITES[key]) return;
        this.starting = true;
        this.scene.start('SiteScene', { siteKey: key });
      });
    });
    this.offline = this.add.text(640, 690, '', { fontFamily: FONT, fontSize: '18px', color: '#fff6e0', stroke: '#16203a', strokeThickness: 5 }).setOrigin(0.5);
    this.checkOffline();
  }

  // 全部保存できたら「オフラインでも遊べます」と出す(設計のまとめ 7)
  checkOffline() {
    if (!('serviceWorker' in navigator)) { this.offline.setText('このブラウザではオフラインで使えません'); return; }
    this.offline.setText('オフラインの準備中…(ネットにつないだまま待ってください)');
    const onMsg = e => {
      if (e.data?.type !== 'cached' || !this.offline.active) return;
      this.offline.setText(e.data.ok ? 'オフラインでも遊べます' : 'オフラインの準備中…(ネットにつないだまま待ってください)');
      if (!e.data.ok) this.time.delayedCall(1500, ask);
    };
    const ask = () => navigator.serviceWorker.ready.then(r => r.active?.postMessage({ type: 'status' }));
    navigator.serviceWorker.addEventListener('message', onMsg);
    this.events.once('shutdown', () => navigator.serviceWorker.removeEventListener('message', onMsg));
    ask();
    this.time.delayedCall(5000, () => navigator.serviceWorker.getRegistration().then(r => {
      if (!r && this.offline.active) this.offline.setText('オフラインの準備ができませんでした。ネットにつないで開き直してください');
    }));  }
}
