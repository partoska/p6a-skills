// Dashcam: a cool, contrasty frame with a recording dot and a strip of
// time, place and speed. What the photo does not record is left out.
import { defineShader } from "@partoska/p6a-shader/v1";

const two = (n: number) => String(n).padStart(2, "0");

export default defineShader({
  edit(ctx, { image, meta }) {
    const w = image.width;
    const h = image.height;
    const short = Math.min(w, h);
    const size = Math.round(short * 0.032);
    const pad = size;

    ctx.filter = "contrast(118%) saturate(80%) brightness(96%) hue-rotate(-8deg)";
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";

    // The wide lens: dark corners.
    const v = ctx.createRadialGradient(w / 2, h / 2, short * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);

    ctx.font = "bold " + size + "px DejaVu Sans Mono";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = size * 0.3;

    // REC, top left.
    ctx.fillStyle = "#ff3030";
    ctx.beginPath();
    ctx.arc(pad + size * 0.4, pad + size * 0.5, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText("REC", pad + size, pad + size * 0.5);

    // The event, top right.
    if (typeof meta.extra.event === "string" && meta.extra.event) {
      ctx.textAlign = "right";
      ctx.fillText(meta.extra.event.toUpperCase(), w - pad, pad + size * 0.5, w * 0.6);
    }

    // The strip: time, position, speed.
    const parts: string[] = [];
    const t = meta.taken;
    if (t) {
      parts.push(t.year + "/" + two(t.month) + "/" + two(t.day) + " " + two(t.hour) + ":" + two(t.minute) + ":" + two(t.second));
    }
    if (meta.gps) {
      parts.push(meta.gps.text);
    } else if (typeof meta.extra.place === "string" && meta.extra.place) {
      parts.push(meta.extra.place);
    }
    if (meta.gps?.speedKmh != null) {
      parts.push(Math.round(meta.gps.speedKmh) + " km/h");
    }
    if (parts.length === 0) {
      return;
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, h - size * 2.2, w, size * 2.2);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText(parts.join("   "), pad, h - size * 1.1, w - 2 * pad);
  },
});
