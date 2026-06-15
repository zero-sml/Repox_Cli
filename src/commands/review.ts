import { Command } from "commander";
import { execSync } from "node:child_process";

export function registerReviewCommand(program: Command): void {
  program
    .command("review")
    .description("审查代码变更")
    .option("--diff <ref>", "对比的 Git 引用", "HEAD")
    .option("--staged", "只审查暂存区的变更")
    .option("-f, --format <format>", "输出格式", "text")
    .action(async (options) => {
      // 检查是否在 Git 仓库中
      try {
        execSync("git rev-parse --git-dir", { stdio: "pipe" });
      } catch {
        console.error("错误: 当前目录不是 Git 仓库");
        process.exit(1);
      }

      // 获取 diff
      const diffCmd = options.staged
        ? "git diff --staged"
        : `git diff ${options.diff}`;

      let diff: string;
      try {
        diff = execSync(diffCmd, { encoding: "utf-8" });
      } catch (error) {
        console.error(`获取 diff 失败: ${(error as Error).message}`);
        process.exit(1);
      }

      if (!diff.trim()) {
        console.log("没有检测到变更");
        process.exit(0);
      }

      const stats = parseDiffStats(diff);
      console.log(`变更统计:`);
      console.log(`  文件数: ${stats.files}`);
      console.log(`  新增行: +${stats.additions}`);
      console.log(`  删除行: -${stats.deletions}`);
      console.log("");
      console.log("（AI 审查功能将在后续章节实现）");
    });
}

function parseDiffStats(diff: string): {
  files: number;
  additions: number;
  deletions: number;
} {
  const files = new Set<string>();
  let additions = 0;
  let deletions = 0;

  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git")) {
      const match = line.match(/b\/(.+)$/);
      if (match) files.add(match[1]);
    } else if (line.startsWith("+") && !line.startsWith("+++")) {
      additions++;
    } else if (line.startsWith("-") && !line.startsWith("---")) {
      deletions++;
    }
  }

  return { files: files.size, additions, deletions };
}
