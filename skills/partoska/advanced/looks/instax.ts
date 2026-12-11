// Instax mini: a white instant-film card with the event name below the photo.
import { defineShader } from "@partoska/p6a-shader/v1";

const border = (w: number, h: number) => Math.round(Math.min(w, h) * 0.075);
const bottom = (w: number, h: number) => Math.round(Math.min(w, h) * 0.15);

export default defineShader({
  size({ image: { width, height } }) {
    const b = border(width, height);
    return {
      width: width + 2 * b,
      height: height + b + bottom(width, height),
    };
  },

  edit(ctx, { image, meta }) {
    const b = border(image.width, image.height);
    const strip = bottom(image.width, image.height);
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;

    // The card: warm white with a faint sheen.
    const card = ctx.createLinearGradient(0, 0, W, H);
    card.addColorStop(0, "#fbfaf5");
    card.addColorStop(1, "#f1efe7");
    ctx.fillStyle = card;
    ctx.fillRect(0, 0, W, H);

    // Instant film: a little soft, warm and gentle in the shadows.
    ctx.filter = "contrast(92%) saturate(112%) sepia(10%) brightness(104%)";
    ctx.drawImage(image, b, b);
    ctx.filter = "none";
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = Math.max(1, b * 0.04);
    ctx.strokeRect(b, b, image.width, image.height);

    const name = typeof meta.extra.event === "string" ? meta.extra.event : "";
    if (name) {
      ctx.fillStyle = "#2b2b38";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic " + Math.max(1, Math.round(strip * 0.38)) + "px DejaVu Serif";
      ctx.fillText(name, W / 2, H - strip / 2, W - 4 * b);
    }
  },
});
