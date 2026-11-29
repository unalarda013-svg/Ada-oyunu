// Karanlık katmanı: ekran boyu RenderTexture karartılır, ışıkların olduğu yerler silinir.
export class Lighting {
  constructor(scene) {
    this.scene = scene;
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    if (!scene.textures.exists('light')) scene.textures.addCanvas('light', c);
    this.brush = scene.make.image({ key: 'light', add: false }).setOrigin(0.5);
    this.make(scene.scale.width, scene.scale.height);
    scene.scale.on('resize', gs => { this.rt.destroy(); this.make(gs.width, gs.height); });
  }
  make(w, h) { this.rt = this.scene.add.renderTexture(0, 0, w, h).setOrigin(0).setScrollFactor(0).setDepth(9000); }
  render(phase, lights, t) {
    const rt = this.rt, cam = this.scene.cameras.main; rt.clear();
    if (phase.dark < 0.01) return;
    rt.fill(phase.name === 'aksam' ? 0x2a1640 : 0x0a0a26, phase.dark);
    for (const l of lights) {
      const fl = l.warm ? 1 + Math.sin(t * 9 + l.x) * 0.04 : 1;
      this.brush.setScale(l.r * 2 * fl / 256);
      rt.erase(this.brush, l.x - cam.scrollX, l.y - cam.scrollY);
    }
  }
}
