// Rebuild the fallback using the same deterministic lattice as the GPU.
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage();
  const compiled = await build({
    entryPoints: ["src/scene/field.ts"],
    bundle: true,
    format: "iife",
    globalName: "lattice",
    write: false,
  });
  await page.addScriptTag({ content: compiled.outputFiles[0].text });
  for (const width of [640, 1100]) {
    const uri = await page.evaluate((size) => {
      const canvas = document.createElement("canvas");
      lattice.poster(canvas);
      const output = document.createElement("canvas");
      output.width = output.height = size;
      const context = output.getContext("2d");
      context.fillStyle = "#000";
      context.fillRect(0, 0, size, size);
      context.drawImage(canvas, 0, 0, size, size);
      return output.toDataURL("image/webp", 0.89);
    }, width);
    await writeFile(
      "public/layers-" + width + ".webp",
      Buffer.from(uri.split(",")[1], "base64"),
    );
  }
} finally {
  await browser.close();
}
