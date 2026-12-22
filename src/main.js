import { TitleScene } from './scenes/TitleScene.js';
import { SiteScene } from './scenes/SiteScene.js';
import { CompleteScene } from './scenes/CompleteScene.js';

const game = window.__game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0e1626',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 1280, height: 720 },
  scene: [TitleScene, SiteScene, CompleteScene],
});

// 縦向きの案内が出ている間は、工事も演出も止める(横に戻すと続きから)
const portrait = matchMedia('(orientation: portrait)');
const syncPause = () => (portrait.matches ? game.pause() : game.resume());
portrait.addEventListener('change', syncPause);
game.events.once('ready', syncPause);
