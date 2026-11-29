import { TILE, S } from './world.js';
// Küçük görsel efektler: parçacık patlaması ve yükselen yazı.
export function makeFx(scene) {
  return {
    burst(x, y, color, n = 6, scale = 1) {
      for (let i = 0; i < n; i++) {
        const s = scene.add.rectangle(x, y, S * 2 * scale, S * 2 * scale, color).setDepth(8000);
        const a = Math.random() * Math.PI * 2, d = TILE * (0.3 + Math.random() * 1.1) * scale;
        scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - TILE * 0.3, alpha: 0, duration: 350 + Math.random() * 350, ease: 'Quad.out', onComplete: () => s.destroy() });
      }
    },
    text(x, y, txt, color = '#fff6e0', size = 18) {
      const t = scene.add.text(x, y, txt, { fontFamily: 'Pixelify Sans, monospace', fontSize: size + 'px', color, stroke: '#1b1430', strokeThickness: 4 }).setOrigin(0.5).setDepth(8500);
      scene.tweens.add({ targets: t, y: y - TILE * 0.9, alpha: 0, duration: 1000, ease: 'Quad.out', onComplete: () => t.destroy() });
    },
  };
}
