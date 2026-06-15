import { Command } from "commander";
import { execSync } from "child_process";

/**
 * 注册 commit 子命令到主命令程序中， 用于在 Git 仓库中通过 AI 自动生成提交信息并执行提交。
 * @param program - 主命令实例（来自 Commander）
 */
export function registerCommitCommand(program: Command): void {
  program
    .command("commit") // 定义子命令名称为 "commit"
    .description("AI生成提交信息并提交") // 命令描述，会在 --help 中显示
    // 定义 --dry-run 选项：仅生成提交信息但不实际提交
    .option("--dry-run", "只生成提交信息，不执行提交")
    // 定义 -f, --format <format> 选项：指定提交信息的风格（如 conventional 或 simple）
    .option("-f, --format <format>", "提交信息风格（convertional|simple）")
    // 定义 --no-verify 选项：跳过 Git 的 commit hooks（如 husky 等）
    .option("--no-verify", "跳过Git hook")
    // 异步 action 回调函数，处理命令执行逻辑
    .action(async (options) => {
      try {
        // 尝试执行 `git rev-parse --git-dir`，检查当前目录是否为 Git 仓库
        execSync("git rev-parse --git-dir", { stdio: "pipe" });
      } catch {
        // 如果命令失败（非 Git 仓库），输出错误并退出
        console.error("当前目录不是Git仓库");
        process.exit(1);
      }

      // 执行 `git diff --staged --stat` 获取暂存区变更的摘要信息
      const staged = execSync("git diff --staged --stat", {
        encoding: "utf-8", // 指定输出为字符串而非 Buffer
      });

      // 如果暂存区为空（无变更），提示用户并退出
      if (!staged.trim()) {
        console.error("没有暂存的变更。请先使用 git add 暂存要提交的文件。");
        process.exit(1);
      }

      // 打印暂存的变更内容（文件列表及修改统计）
      console.log("暂存的变更");
      console.log(staged);

      // 如果启用了 dry-run 模式，仅提示后续会实现 AI 生成逻辑，然后退出
      if (options.dryRun) {
        console.log("dry-run模式，AI提交生成将在后续章节实现");
        process.exit(0);
      }

      // 正常模式下也提示 AI 功能尚未实现（占位）
      console.log("（AI 提交功能将在后续章节实现）");
    });
}
