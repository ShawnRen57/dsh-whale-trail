// Scan-convert at sprite resolution. A one-pixel ink mark always stays a single palette colour.
export type Point = [number, number];
export type Pattern = readonly Point[];

export class PixelPainter {
  private readonly pixels: Uint32Array;
  private readonly originX: number;
  private readonly originY: number;
  private readonly image: ImageData;
  constructor(private readonly context: CanvasRenderingContext2D, readonly width: number, readonly height: number) {
    this.originX = Math.floor(width / 2);
    this.originY = Math.floor(height / 2);
    this.image = context.createImageData(width, height);
    this.pixels = new Uint32Array(this.image.data.buffer);
  }
  dot(x: number, y: number, color: number) {
    x = this.originX + Math.round(x); y = this.originY + Math.round(y);
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) this.pixels[y * this.width + x] = color;
  }
  shape(points: Pattern, color: number) {
    let min = this.height, max = -this.height;
    for (const [, y] of points) { min = Math.min(min, y); max = Math.max(max, y); }
    for (let y = Math.ceil(min - .5); y < max; y++) {
      const sample = y + .5, cross: number[] = [];
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[j], b = points[i];
        if ((a[1] > sample) !== (b[1] > sample))
          cross.push(a[0] + (sample - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      cross.sort((a,b) => a - b);
      const row = this.originY + y;
      if (row < 0 || row >= this.height) continue;
      for (let j = 1; j < cross.length; j += 2) {
        const left = Math.max(0, this.originX + Math.ceil(cross[j-1] - .5));
        const right = Math.min(this.width, this.originX + Math.ceil(cross[j] - .5));
        if (right > left) this.pixels.fill(color, row * this.width + left, row * this.width + right);
      }
    }
  }
  line(points: Pattern, color: number) {
    for (let i = 1; i < points.length; ++i) {
      let x = Math.round(points[i-1][0]), y = Math.round(points[i-1][1]);
      const x1 = Math.round(points[i][0]), y1 = Math.round(points[i][1]);
      const dx = Math.abs(x1-x), dy = -Math.abs(y1-y), sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1;
      let error = dx+dy;
      while (true) {
        this.dot(x, y, color);
        if (x === x1 && y === y1) break;
        const e = error * 2;
        if (e >= dy) {error += dy; x += sx;}
        if (e <= dx) {error += dx; y += sy;}
      }
    }
  }
  finish(x: number, y: number) { this.context.putImageData(this.image, x, y); }
}

// Use the platform byte order of ImageData's RGBA bytes.
export function ink(hex: string, alpha = 255): number {
  const rgb = parseInt(hex, 16);
  return new Uint32Array(Uint8Array.of(rgb >> 16, rgb >> 8 & 255, rgb & 255, alpha).buffer)[0];
}
