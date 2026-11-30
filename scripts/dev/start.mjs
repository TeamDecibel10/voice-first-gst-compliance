import { spawn } from "node:child_process";

const handshake = spawn("node", ["scripts/dev/handshake-server.mjs"], { stdio: "inherit" });
const app = spawn("pnpm", ["-C", "apps/mobile", "start"], { stdio: "inherit" });

function stop() {
  handshake.kill();
  app.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
app.on("exit", (code) => {
  handshake.kill();
  process.exit(code ?? 0);
});
