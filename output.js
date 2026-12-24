// output.js
// 重新產生 manifest.json → git add . → git commit
//
// 用法： npm run output              （訊息預設「更新」）
//        npm run output -- "新增地圖工具"

const { execFileSync, spawnSync } = require("child_process");

const run = (cmd, args) =>
  execFileSync(cmd, args, { cwd: __dirname, stdio: "inherit" });

const message = process.argv.slice(2).join(" ").trim() || "更新";

try {
  run(process.execPath, ["generate-manifest.js"]);
  run("git", ["add", "."]);

  // 沒有任何變更時 diff 會回傳 0，就不用 commit
  const diff = spawnSync("git", ["diff", "--cached", "--quiet"], { cwd: __dirname });
  if (diff.status === 0) {
    console.log("沒有變更，不需要 commit");
  } else {
    run("git", ["commit", "-m", message]);
    console.log(`✅ 已 commit：${message}`);
  }
} catch (e) {
  console.error("❌ 中斷，請看上面的錯誤訊息");
  process.exit(1);
}
