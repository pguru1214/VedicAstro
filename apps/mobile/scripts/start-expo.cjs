const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const cacheRoot = process.env.VEDIC_CACHE_DIR ?? "E:\\Vedic-Astrologer-cache";
const tempDir = path.join(cacheRoot, "tmp");
const dotSlashDir = path.join(cacheRoot, "dotslash");

fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(dotSlashDir, { recursive: true });
process.env.DOTSLASH_CACHE = dotSlashDir;
process.env.TEMP = tempDir;
process.env.TMP = tempDir;
process.env.TMPDIR = tempDir;
process.env.EXPO_PACKAGER_CACHE = path.join(cacheRoot, "metro");

const expoCli = require.resolve("expo/bin/cli");
const child = spawn(process.execPath, [expoCli, "start", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});

child.on("error", (error) => {
  console.error("Could not start Expo:", error.message);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exitCode = code ?? 1;
});
