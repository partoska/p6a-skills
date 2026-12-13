// Lomo: saturated colors, cross-processed curves, soft edges, a heavy
// vignette and a warm light leak.
import { defineShader } from "@partoska/p6a-shader/v1";

// An S-curve through (0,0) and (1,1); k is its steepness.
const sCurve = (x: number, k: number) => {
  const f = (v: number) => 1 / (1 + Math.exp(-k * (v - 0.5)));
  return (f(x) - f(0)) / (f(1) - f(0));
};

const lut = (fn: (x: number) => number) => {
  const t = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    t[i] = 255 * fn(i / 255);
  }
  return t;
};

export default defineShader({
  edit(ctx, { image }) {
    const w = image.width;
    const h = image.height;
    const short = Math.min(w, h);

    const film = "saturate(145%) contrast(120%)";
    const blur = Math.min(50, Math.round(short * 0.003 + 1));
    ctx.filter = film + " blur(" + blur + "px)";
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";

    // Let the sharp exposure show through the blur. In unit coordinates
    // the same falloff reaches both the long and short edges of the photo.
    ctx.save();
    ctx.scale(w, h);
    const softness = ctx.createRadialGradient(0.5, 0.5, 0.1, 0.5, 0.5, 0.6);
    softness.addColorStop(0, "rgba(0,0,0,0)");
    softness.addColorStop(0.25, "rgba(0,0,0,0.12)");
    softness.addColorStop(0.75, "rgba(0,0,0,0.72)");
    softness.addColorStop(1, "rgba(0,0,0,0.85)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = softness;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();

    ctx.globalCompositeOperation = "destination-over";
    ctx.filter = film;
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-over";

    // Cross-processing: steep red and green, lifted blue blacks.
    const R = lut((x) => sCurve(x, 7));
    const G = lut((x) => sCurve(x, 5.5));
    const B = lut((x) => 0.13 + 0.72 * x);
    const d = ctx.getImageData(0, 0, w, h);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const n = (Math.random() - 0.5) * 8;
      p[i] = R[p[i]] + n;
      p[i + 1] = G[p[i + 1]] + n;
      p[i + 2] = B[p[i + 2]] + n;
    }
    ctx.putImageData(d, 0, 0);

    // A heavy vignette.
    const v = ctx.createRadialGradient(w / 2, h * 0.47, short * 0.22, w / 2, h * 0.47, Math.hypot(w, h) / 2);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.55, "rgba(0,0,0,0.28)");
    v.addColorStop(1, "rgba(0,0,0,0.76)");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);

    // A warm light leak from the top right corner.
    const l = ctx.createRadialGradient(w * 0.98, h * 0.08, 0, w * 0.98, h * 0.08, short * 0.75);
    l.addColorStop(0, "rgba(255,140,40,0.7)");
    l.addColorStop(0.4, "rgba(255,140,40,0.22)");
    l.addColorStop(1, "rgba(255,140,40,0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = l;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  },
});
