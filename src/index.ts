#!/usr/bin/env node

import { run } from "./cli.js";
``;

// 处理未捕获的异常
process.on("uncaughtException", (error) => {
  console.error("致命错误:", error.message);
  if (process.env.REPOX_DEBUG) {
    console.error(error.stack);
  }
  process.exit(1);
});

// 处理未处理的 Promise 拒绝
process.on("unhandledRejection", (reason) => {
  console.error("未处理的异步错误:", reason);
  process.exit(1);
});

// 处理 Ctrl+C
process.on("SIGINT", () => {
  console.error("\n已中断");
  process.exit(130);
});

// 处理 kill 信号
process.on("SIGTERM", () => {
  console.error("收到终止信号");
  process.exit(143);
});

run(process.argv);
