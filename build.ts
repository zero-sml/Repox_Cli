import { build } from "esbuild";
import { chmod } from "node:fs/promises";

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node18",
  outfile: "dist/index.js",
  format: "esm",
  banner: {
    js: "#!/usr/bin/env node",
  },
  // 不打包 Node.js 内置模块
  external: ["node:*"],
});

// 给产物添加可执行权限
await chmod("dist/index.js", 0o755);

console.log("构建完成: dist/index.js");
