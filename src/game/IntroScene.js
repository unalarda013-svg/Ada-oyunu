import { S } from './world.js';
// Giriş sahnesi: son fener söner, karanlıktan gözler belirir, fenerin son ışığı denizden bir ada yükseltir.
// Herhangi bir tuş ya da tıkla geçilir. init({ onDone }).
const LINES = [
  [0, 'Dünya sulara gömüldü.'],
  [5000, 'Geriye tek bir fener kaldı. Sen onun bekçisisin.'],
  [10500, 'Bir gece ışık söndü...'],
  [16500, 'Son ışık sana bir sığınak verdi.'],
  [21500, 'Adayı büyüt. Işığı koru.'],
];
export class IntroScene extends Phaser.Scene {
  constructor() { super('intro'); }
  init(data) { this.onDone = data.onDone; this.finished = false; }
  create() {
    this.t0 = this.time.now;
    const W = this.scale.width, H = this.scale.height, sea = H * 0.62;
    this.cameras.main.setBackgroundColor('#0b0818').fadeIn(800);
    const sky = this.add.graphics(); sky.fillGradientStyle(0x0b0818, 0x0b0818, 0x1b1f4a, 0x1b1f4a, 1); sky.fillRect(0, 0, W, sea);
    for (let i = 0; i < 60; i++) this.add.rectangle(Math.random() * W, Math.random() * sea * 0.9, 2, 2, 0xfff6e0, 0.3 + Math.random() * 0.6);
    this.sea = this.add.tileSprite(0, sea, W, H - sea, 'sea0').setOrigin(0).setTileScale(S, S).setTint(0x4a5a9a);
    // fener solda bir kayanın üstünde
    const fx = W * 0.26, fy = sea + 10;
    const rock = this.add.graphics(); rock.fillStyle(0x2a2a36, 1); rock.fillEllipse(fx, fy + 4, 120, 30); rock.fillStyle(0x3e3e4e, 1); rock.fillEllipse(fx - 10, fy - 2, 80, 18);
    this.fener = this.add.image(fx, fy, 'fener0').setOrigin(0.5, 1).setScale(S * 1.6);
    const lampY = fy - this.fener.displayHeight * 0.82;
    this.glow = this.add.circle(fx, lampY, 34, 0xffcf4a, 0.22).setBlendMode(Phaser.BlendModes.ADD);
    const bg = this.add.graphics(); bg.fillStyle(0xfff0a0, 0.22); bg.fillTriangle(0, 0, 560, -70, 560, 70);
    this.beam = this.add.container(fx, lampY, [bg]).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: this.beam, angle: { from: -25, to: 205 }, duration: 3800, repeat: -1, yoyo: true, ease: 'Sine.inOut' });
    this.dark = this.add.rectangle(0, 0, W, H, 0x05030c, 0).setOrigin(0);
    // ada (sağda), başta deniz altında
    const ix = W * 0.66;
    this.island = this.add.container(ix, sea + 40);
    const g = this.add.graphics();
    g.fillStyle(0xbfe6ff, 0.8); g.fillEllipse(0, 8, 230, 40);
    g.fillStyle(0xe8cf8e, 1); g.fillEllipse(0, 0, 200, 46);
    g.fillStyle(0x5bb04a, 1); g.fillEllipse(0, -8, 160, 30);
    this.island.add(g); this.island.setScale(1, 0).setAlpha(0);
    this.hero = this.add.image(ix, sea - 10, 'player0').setOrigin(0.5, 1).setScale(S * 1.4).setAlpha(0);
    this.text = this.add.text(W / 2, H * 0.84, '', { fontFamily: '"Pixelify Sans", monospace', fontSize: '28px', color: '#fff6e0', align: 'center', stroke: '#0b0818', strokeThickness: 6 }).setOrigin(0.5);
    this.add.text(W - 16, H - 14, 'Geçmek için bir tuşa bas', { fontFamily: '"Pixelify Sans", monospace', fontSize: '15px', color: '#c9b8ff' }).setOrigin(1, 1).setAlpha(0.8);
    for (const [t, line] of LINES) this.time.delayedCall(t + 400, () => this.say(line));
    this.time.delayedCall(10000, () => this.lightsOut(fx, lampY, W, sea));
    this.time.delayedCall(16000, () => this.rise(fx, lampY, ix, sea));
    this.time.delayedCall(26500, () => this.finish());
    // Geç: açılıştan 300 ms sonra gelen ilk tuş ya da tık (açan tıkın hemen geçirmesini önler).
    const t0 = Date.now(), skip = () => { if (Date.now() - t0 > 300) this.finish(); };
    this.input.keyboard.on('keydown', skip); this.input.on('pointerdown', skip);
  }
  say(line) {
    this.tweens.add({ targets: this.text, alpha: 0, duration: 250, onComplete: () => { this.text.setText(line); this.tweens.add({ targets: this.text, alpha: 1, duration: 500 }); } });
  }
  lightsOut(fx, lampY, W, sea) {
    this.tweens.add({ targets: [this.glow, this.beam], alpha: 0.05, duration: 120, yoyo: true, repeat: 4, onComplete: () => {
      this.glow.setVisible(false); this.beam.setVisible(false); this.fener.setTexture('fener_off0');
      this.tweens.add({ targets: this.dark, fillAlpha: 0.55, duration: 900 });
      for (let i = 0; i < 9; i++) {
        const x = W * (0.1 + Math.random() * 0.8), y = sea * (0.55 + Math.random() * 0.5);
        const eyes = this.add.container(x, y, [this.add.rectangle(-5, 0, 4, 3, 0xff4d6d), this.add.rectangle(5, 0, 4, 3, 0xff4d6d)]).setAlpha(0);
        this.tweens.add({ targets: eyes, alpha: 1, delay: 300 + i * 260, duration: 500 });
        (this.eyes ||= []).push(eyes);
      }
    } });
  }
  rise(fx, lampY, ix, sea) {
    this.fener.setTexture('fener0'); this.glow.setVisible(true).setAlpha(0.6);
    const ray = this.add.rectangle(ix, sea - 200, 70, 420, 0xfff0a0, 0).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: ray, fillAlpha: 0.35, duration: 700, yoyo: true, hold: 1600 });
    this.tweens.add({ targets: this.dark, fillAlpha: 0.2, duration: 1500 });
    this.tweens.add({ targets: this.eyes || [], alpha: 0, duration: 1200, delay: 600 });
    this.time.delayedCall(900, () => {
      this.cameras.main.shake(1400, 0.004);
      this.tweens.add({ targets: this.island, scaleY: 1, alpha: 1, y: sea + 6, duration: 1800, ease: 'Back.out' });
      for (let i = 0; i < 24; i++) {
        const f = this.add.circle(ix + (Math.random() - 0.5) * 220, sea + 10, 3 + Math.random() * 4, 0xe8fbff, 0.9);
        this.tweens.add({ targets: f, y: f.y - 20 - Math.random() * 40, alpha: 0, duration: 900 + Math.random() * 700, delay: Math.random() * 900, onComplete: () => f.destroy() });
      }
    });
    this.time.delayedCall(3600, () => this.tweens.add({ targets: this.hero, alpha: 1, y: this.hero.y - 4, duration: 700 }));
  }
  update(_, dms) { this.sea.tilePositionX += dms * 0.004; }
  finish() {
    if (this.finished) return; this.finished = true;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(360, () => this.onDone?.());
  }
}
