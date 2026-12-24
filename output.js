// output.js
// 重新產生 manifest.json → git add . → git commit
//
// 用法： npm run output              （訊息預設「更新」）
//        npm run output -- "新增地圖工具"

const { spawnSync } = require("child_process");

const message = process.argv.slice(2).join(" ").trim() || "更新";

// git 的輸出由 Node 接手再印：
// Windows 命令列不是 UTF-8 時，git 直接印中文會亂碼甚至失敗
function git(...args) {
  return spawnSync("git", args, { cwd: __dirname, encoding: "utf8" });
}

function stop(text) {
  console.error(`❌ 中斷：${text}`);
  process.exit(1);
}

function mustGit(...args) {
  const r = git(...args);
  if (r.error) stop(r.error.message);
  if (r.status !== 0) stop((r.stderr || r.stdout).trim());
  return r.stdout.trim();
}

const build = spawnSync(process.execPath, ["generate-manifest.js"], {
  cwd: __dirname,
  stdio: "inherit",
});
if (build.status !== 0) stop("manifest.json 產生失敗");

mustGit("add", ".");

// 沒有任何變更時 diff 會回傳 0，就不用 commit
if (git("diff", "--cached", "--quiet").status === 0) {
  console.log("沒有變更，不需要 commit");
} else {
  const files = mustGit("diff", "--cached", "--name-only").split("\n").length;
  mustGit("commit", "-q", "-m", message);
  const id = mustGit("rev-parse", "--short", "HEAD");
  console.log(`✅ 已 commit：${message}（${id}，${files} 個檔案）`);
}
