import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = process.argv[2] ?? "apps/mobile/dist";
const port = Number(process.env.PORT ?? 3000);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2" };

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const requested = normalize(url.pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(root, requested === "/" ? "index.html" : requested);
  try {
    const body = await readFile(filePath);
    res.writeHead(200, { "Content-Type": types[extname(filePath)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    const fallback = await readFile(join(root, "index.html"));
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(fallback);
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`GST Assist web on http://localhost:${port}`);
});
