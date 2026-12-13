// Disposable camera: warm flash colors, grain, darker corners and the
// orange date stamp in the corner.
import { defineShader } from "@partoska/p6a-shader/v1";

const two = (n: number) => String(n).padStart(2, "0");

export default defineShader({
  edit(ctx, { image, meta }) {
    const w = image.width;
    const h = image.height;
    const short = Math.min(w, h);

    // Cheap film and a flash: warm, punchy, a touch overexposed.
    ctx.filter = "contrast(112%) saturate(125%) brightness(106%) sepia(12%)";
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";

    // Grain, one pixel pass.
    const d = ctx.getImageData(0, 0, w, h);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const n = (Math.random() - 0.5) * 26;
      p[i] += n;
      p[i + 1] += n;
      p[i + 2] += n;
    }
    ctx.putImageData(d, 0, 0);

    // The plastic lens: darker corners.
    const v = ctx.createRadialGradient(w / 2, h / 2, short * 0.3, w / 2, h / 2, Math.hypot(w, h) / 2);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    // The date stamp: when the photo was taken, else the event's date.
    let text = "";
    const t = meta.taken;
    if (t) {
      text = "'" + two(t.year % 100) + " " + two(t.month) + " " + two(t.day);
    } else if (typeof meta.extra.date === "string") {
      const [y, m, day] = meta.extra.date.split("-");
      text = "'" + y.slice(2) + " " + m + " " + day;
    }
    if (!text) {
      return;
    }
    const size = Math.round(short * 0.05);
    ctx.font = "bold " + size + "px DejaVu Sans Mono";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#ff9a2e";
    ctx.shadowColor = "#ff6a00";
    ctx.shadowBlur = size * 0.45;
    ctx.globalAlpha = 0.92;
    const x = w - size * 1.3;
    const y = h - size * 1.0;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
    ctx.fillText(text, x, y);
  },
});
