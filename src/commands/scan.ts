import { Command } from "commander";
import { readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { ScanOptionsSchema } from "../schemas/scan-options";

interface ScanResult {
  totalFiles: number;
  byExtension: Record<string, number>;
  totalSize: number;
}

function scanDirectory(dir: string, result: ScanResult): void {
  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    // 跳过常见的非项目目录
    if (entry.isDirectory()) {
      if (["node_modules", ".git", "dist", ".next"].includes(entry.name)) {
        continue;
      }
      scanDirectory(fullPath, result);
    } else if (entry.isFile()) {
      const ext = extname(entry.name) || "(无扩展名)";
      result.byExtension[ext] = (result.byExtension[ext] || 0) + 1;
      result.totalFiles++;
      result.totalSize += statSync(fullPath).size;
    }
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function registerScanCommand(program: Command): void {
  
  program
    .command("scan")
    .description("扫描仓库，生成项目画像")
    .argument("[dir]", "目标目录", ".")
    .option("-f, --format <format>", "输出格式 (table|json)", "table")
    .option('-e, --exclude <pattern...>', '排除模式')
    .option("--max-depth <n>", "最大扫描深度", parseInt)
    .action((dir: string, rawOptions: Record<string, unknown>) => {
      const result = ScanOptionsSchema.safeParse({
        ...rawOptions,
        maxDepth: rawOptions.maxDepth || Number(rawOptions.maxDepth): undefined,
      })

      if(!result.success) {
        const errors = result.error.issues
        .map(issue => `  ${issue.path.join('.')}: ${issue.message}`)
        .join('\n')
        console.error(`参数校验失败:\n${errors}`)
        process.exit(2)
      }

      const options = result.data
      performScan(dir, options);

      if (options.format === "json") {
        // JSON 格式：适合管道处理
        console.log(JSON.stringify(result, null, 2));
      } else {
        // 表格格式：适合人眼阅读
        console.log(`\n项目扫描结果`);
        console.log(`${"─".repeat(40)}`);
        console.log(`文件总数: ${result.totalFiles}`);
        console.log(`总大小:   ${formatBytes(result.totalSize)}`);
        console.log(`\n文件类型分布:`);

        const sorted = Object.entries(result.byExtension).sort(
          (a, b) => b[1] - a[1],
        );

        for (const [ext, count] of sorted) {
          const bar = "█".repeat(Math.min(count, 30));
          console.log(
            `  ${ext.padEnd(12)} ${String(count).padStart(5)}  ${bar}`,
          );
        }
      }
    });
  
}
