#!/usr/bin/env node
/**
 * npm 入口: 拉起 server/index.cjs(同端口提供 API + 静态文件)。
 * 发布包已带 dist/(prepack 钩子保证打包前 dist 是最新构建), 因此不需要首跑构建。
 * 包为 ESM(type: module), 故本启动器使用 .cjs 扩展名以 require 公共模块。
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const dataDir = path.join(root, "server", "data");

function run(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" });
  if (r.error) {
    console.error(r.error.message);
    return 1;
  }
  // 子进程被信号杀死时 status 为 null, 按约定折算退出码
  if (r.status != null) return r.status;
  return r.signal ? 128 + (require("os").constants.signals[r.signal] || 0) : 1;
}

// 运行时要往 server/data/ 写 leads、last-good 等本机状态; 包里只带只读数据资产, 目录可能不存在
fs.mkdirSync(dataDir, { recursive: true });

process.exit(run(process.execPath, [path.join(root, "server", "index.cjs")]));
