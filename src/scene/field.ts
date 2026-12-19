// Each point carries its horizontal coordinates, layer, brightness and scatter flag.
// The CPU projection is also the static renderer for low-power and non-WebGL clients.
export function field(side: number) {
  let seed = 9932;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const points: number[] = [];
  for (let layer = -1; layer <= 1; layer++) {
    for (let i = 0; i < side; i++)
      for (let j = 0; j < side; j++) {
        const u = (2 * i) / (side - 1) - 1,
          v = (2 * j) / (side - 1) - 1;
        const rim = Math.max(Math.abs(u), Math.abs(v));
        const scatter = random() < 0.013 + 0.2 * Math.pow(rim, 12);
        const noise = scatter ? 0.66 : 0;
        const intensity = random();
        points.push(
          u + (random() - 0.5) * noise,
          v + (random() - 0.5) * noise,
          layer + (random() - 0.5) * noise * 1.4,
          (rim === 1 ? 1.4 : 0.24 + intensity ** 3 * 0.87) * (scatter ? 0.85 : 1),
          scatter ? 1 : 0,
        );
      }
  }
  for (let i = 0; i < side * 14; i++)
    points.push(
      random() * 3.7 - 1.85,
      random() * 3.7 - 1.85,
      4.8 * random() - 2.4,
      random() ** 3 * 1.4 + 0.09,
      1,
    );
  return new Float32Array(points);
}

export function poster(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = 1100);
  canvas.height = w;
  const data = field(106);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < data.length; i += 5) {
    const [u, v, l, b] = data.subarray(i, i + 4);
    const y = l * 0.57 + 0.14 * Math.sin(u * 3.6 + v * 1.8 + l * 0.5) + 0.075 * Math.cos(v * 4 - u * 2);
    const x = 0.8 * u - 0.6 * v,
      z = 0.6 * u + 0.8 * v;
    const k = (w * 0.275) / (1 - (0.92 * z + 0.39 * y) * 0.129);
    const orange = Math.abs(l) < 0.48;
    const size = b > 1.03 ? 3.1 : 1.95;
    ctx.fillStyle = orange ? "#ff4610" : "#fff5e7";
    ctx.globalAlpha = Math.min(1, b * (orange ? 1.1 : 0.75));
    ctx.fillRect(w / 2 + x * k, w / 2 - (0.92 * y - 0.39 * z) * k, size, size);
  }
}
