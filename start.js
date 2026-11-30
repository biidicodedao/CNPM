const { spawn } = require("child_process");
const path = require("path");

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

console.log("🚀 Đang khởi động dự án 02_BS5_SearchBook...");
console.log("   - Backend API: http://localhost:5000");
console.log("   - Frontend UI: http://localhost:5173\n");

const backend = spawn("node", ["backend/server.js"], {
  cwd: __dirname,
  stdio: "inherit",
});

const frontend = spawn(npmCmd, ["--prefix", path.join(__dirname, "frontend"), "run", "dev"], {
  cwd: __dirname,
  stdio: "inherit",
  shell: isWin,
});

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
