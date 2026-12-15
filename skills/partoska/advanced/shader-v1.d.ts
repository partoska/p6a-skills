/*
 * p6a-shader - Runs image scripts (shaders) on photos in a sandbox.
 * Copyright (C) 2026 Fabrika Charvat s.r.o.
 * Developed by Partoska Laboratory team, <https://lab.partoska.com>
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// Types for scripts written against script API v1. A script imports
// defineShader from here, which also gives editors its types:
//
//   import { defineShader } from "@partoska/p6a-shader/v1";
//
//   export default defineShader({
//     size({ image }) { ... },             // optional
//     edit(ctx, { image, meta }) { ... },
//   });
//
// No DOM lib needed ("lib": ["ES2023"] is enough). Types are for editors and
// LLMs only: the runner strips them and never checks them.

/** Something drawImage() accepts: `img`, `ctx.canvas` or `sticker(name)`. */
export interface ShaderImage {
  readonly width: number;
  readonly height: number;
}

/** What size() returns: the output canvas size. */
export interface ShaderSize {
  width: number;
  height: number;
}

export interface ShaderGradient {
  addColorStop(offset: number, color: string): void;
}

export interface ShaderTextMetrics {
  readonly width: number;
  readonly actualBoundingBoxAscent: number;
  readonly actualBoundingBoxDescent: number;
  readonly actualBoundingBoxLeft: number;
  readonly actualBoundingBoxRight: number;
}

/** Pixels: RGBA, 4 bytes a pixel, row by row. */
export interface ShaderImageData {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

export type ShaderCompositeOperation =
  | "source-over"
  | "source-in"
  | "source-out"
  | "source-atop"
  | "destination-over"
  | "destination-in"
  | "destination-out"
  | "destination-atop"
  | "lighter"
  | "copy"
  | "xor"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "color-dodge"
  | "color-burn"
  | "hard-light"
  | "soft-light"
  | "difference"
  | "exclusion"
  | "hue"
  | "saturation"
  | "color"
  | "luminosity";

/**
 * The drawing context: the standard CanvasRenderingContext2D, limited to what
 * is listed here. Anything else fails the run with REJECTED.
 */
export interface ShaderContext {
  /** The output canvas; also a drawImage() source (what is drawn so far). */
  readonly canvas: ShaderImage;

  // Rectangles
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  roundRect(
    x: number,
    y: number,
    w: number,
    h: number,
    radii?: number | number[],
  ): void;

  // Paths. One path holds up to 1,000 segments (arc, arcTo, curves and
  // roundRect count 2, ellipse 3); beginPath() starts a new one.
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    counterclockwise?: boolean,
  ): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
  ellipse(
    x: number,
    y: number,
    radiusX: number,
    radiusY: number,
    rotation: number,
    startAngle: number,
    endAngle: number,
    counterclockwise?: boolean,
  ): void;
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void;
  bezierCurveTo(
    cp1x: number,
    cp1y: number,
    cp2x: number,
    cp2y: number,
    x: number,
    y: number,
  ): void;
  fill(fillRule?: "nonzero" | "evenodd"): void;
  stroke(): void;
  clip(fillRule?: "nonzero" | "evenodd"): void;

  // State and transforms
  save(): void;
  restore(): void;
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  setTransform(
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
  ): void;
  resetTransform(): void;

  // Lines
  setLineDash(segments: number[]): void;
  getLineDash(): number[];

  // Text (at most 500 characters a call)
  fillText(text: string, x: number, y: number, maxWidth?: number): void;
  strokeText(text: string, x: number, y: number, maxWidth?: number): void;
  measureText(text: string): ShaderTextMetrics;

  // Images
  drawImage(image: ShaderImage, dx: number, dy: number): void;
  drawImage(
    image: ShaderImage,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
  drawImage(
    image: ShaderImage,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;

  // Gradients
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): ShaderGradient;
  createRadialGradient(
    x0: number,
    y0: number,
    r0: number,
    x1: number,
    y1: number,
    r1: number,
  ): ShaderGradient;
  createConicGradient(startAngle: number, x: number, y: number): ShaderGradient;

  // Pixels (at most 50 getImageData/putImageData calls a run)
  getImageData(x: number, y: number, w: number, h: number): ShaderImageData;
  /** Only the 3-argument form. */
  putImageData(imageData: ShaderImageData, x: number, y: number): void;
  createImageData(width: number, height: number): ShaderImageData;
  createImageData(imageData: ShaderImageData): ShaderImageData;

  // Properties
  /** A CSS color or a gradient. */
  fillStyle: string | ShaderGradient;
  strokeStyle: string | ShaderGradient;
  /** 0..2000 */
  lineWidth: number;
  lineCap: "butt" | "round" | "square";
  lineJoin: "round" | "bevel" | "miter";
  /** 0..100 */
  miterLimit: number;
  lineDashOffset: number;
  /** 0..1 */
  globalAlpha: number;
  globalCompositeOperation: ShaderCompositeOperation;
  /**
   * "[style] [weight] <size>px <family>[, <family>...]", e.g. "bold 48px Inter".
   * Families: only those in the input's fontNames. Size: more than 0 and at
   * most 1000px by default, fractions included.
   */
  font: string;
  textAlign: "left" | "right" | "center" | "start" | "end";
  textBaseline:
    | "top"
    | "hanging"
    | "middle"
    | "alphabetic"
    | "ideographic"
    | "bottom";
  /** 0..100. Not together with a filter in one drawing call. */
  shadowBlur: number;
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  /**
   * "none" or up to 5 space-separated functions: blur(Npx) (N ≤ 50, one
   * blur at most), grayscale(), sepia(), invert(), opacity(), saturate(),
   * brightness(), contrast(), hue-rotate(Ndeg). Applies to the drawing calls
   * that follow. A drawing call cannot use a shadow and a filter together:
   * while it is not "none", keep shadowBlur and the shadow offsets at 0.
   */
  filter: string;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: "low" | "medium" | "high";
}

/** Photo metadata. Any section but image and extra can be null. */
export interface ShaderMeta {
  readonly image: {
    readonly originalWidth: number | null;
    readonly originalHeight: number | null;
    readonly megapixels: number | null;
    readonly format: string | null;
    readonly hasExif: boolean;
  };
  readonly taken: {
    /** Camera wall-clock time, "2026-06-14T19:42:10": print this. */
    readonly local: string;
    /** "+02:00", or null when the camera did not record it. */
    readonly offset: string | null;
    /** ISO 8601, with the offset when known. */
    readonly datetime: string;
    readonly year: number;
    readonly month: number;
    readonly day: number;
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
    /** 0 = Sunday */
    readonly weekday: number;
  } | null;
  readonly camera: {
    readonly make: string | null;
    readonly model: string | null;
    readonly lens: string | null;
    readonly software: string | null;
  } | null;
  readonly exposure: {
    readonly exposureTime: number | null;
    /** "1/250s" */
    readonly exposureText: string | null;
    readonly fNumber: number | null;
    readonly iso: number | null;
    readonly focalLength: number | null;
    readonly focalLength35mm: number | null;
    readonly flash: boolean | null;
  } | null;
  /** Null unless the app allows location for the run. */
  readonly gps: {
    readonly lat: number;
    readonly lon: number;
    /** Metres above sea level. */
    readonly altitude: number | null;
    readonly speedKmh: number | null;
    /** Degrees the camera pointed. */
    readonly direction: number | null;
    readonly directionRef: "true" | "magnetic" | null;
    readonly timeUtc: string | null;
    /** "50.08676° N, 14.42667° E" */
    readonly text: string;
  } | null;
  readonly author: {
    readonly artist: string | null;
    readonly copyright: string | null;
    readonly description: string | null;
  } | null;
  /**
   * Metadata the app adds beyond the photo's own, e.g. { event, link }.
   * {} when there is none.
   */
  readonly extra: { readonly [key: string]: unknown };
}

/** What edit() and size() get. */
export interface ShaderInput {
  /** The photo, already upright and possibly downscaled. */
  readonly image: ShaderImage;
  /** The photo's metadata, frozen. */
  readonly meta: ShaderMeta;
  /** A sticker the app provides; throws for an unknown name. */
  sticker(name: string): ShaderImage;
  /** The names sticker() accepts. */
  readonly stickerNames: readonly string[];
  /**
   * The font families ctx.font accepts: the app's, then sans-serif, serif
   * and monospace.
   */
  readonly fontNames: readonly string[];
}

export interface ShaderDefinition {
  /**
   * Optional: the output canvas size, e.g. to add a frame around the photo.
   * Called before edit(). Default: the size of the photo.
   */
  size?(input: ShaderInput): ShaderSize;
  /** Draws the output. The canvas starts transparent. */
  edit(ctx: ShaderContext, input: ShaderInput): void;
}

/** Defines the shader; the script's default export. */
export declare function defineShader(
  definition: ShaderDefinition,
): ShaderDefinition;

declare global {
  /** Goes to the run's logs (at most 100 lines of 500 characters). */
  interface Console {
    log(...args: unknown[]): void;
    info(...args: unknown[]): void;
    warn(...args: unknown[]): void;
    error(...args: unknown[]): void;
    debug(...args: unknown[]): void;
  }
  var console: Console;
}
