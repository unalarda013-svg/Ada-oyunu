import { GameScene } from './game/GameScene.js';
import { IntroScene } from './game/IntroScene.js';
window.__game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#2f7fc4', pixelArt: true,
  scale: { mode: Phaser.Scale.RESIZE, width: innerWidth, height: innerHeight },
  scene: [GameScene, IntroScene],
});
