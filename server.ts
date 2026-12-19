import app from "./api/index";
import path from "node:path";
import express from "express";

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

async function startServer() {
  if (process.env.NODE_ENV !== "production" && !process.argv.includes("--production")) {
    const { createServer } = await import("vite");
    const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    // Only serve the client assets. The server bundle and its source map share dist.
    const dist = path.resolve("dist");
    app.use("/assets", express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y" }));
    app.get(["/mark.svg", "/layers-640.webp", "/layers-1100.webp"], (req, res) =>
      res.sendFile(path.join(dist, req.path)),
    );
    app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
  }
  app.listen(port, host, () => console.log(`RankedIn listening on http://${host}:${port}`));
}
startServer();
