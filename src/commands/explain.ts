import { Command } from "commander";
import { readFileSync, statSync } from "node:fs";

export function registerExplainCommand(program: Command): void {
  program
    .command("explain")
    .description("解释代码文件或函数")
    .argument("<target>", "目标文件路径")
    .option("-d, --detail <level>", "详细程度 (brief|normal|deep)", "normal")
    .option("-f, --format <format>", "输出格式 (text|json|markdown)", "text")
    .option("--no-context", "不包含项目上下文")
    .action(async (target: string, options) => {
      // 检查文件是否存在
      try {
        const stat = statSync(target);
        if (stat.isDirectory()) {
          console.error(`"${target}" 是目录。explain 命令目前只支持单个文件。`);
          console.error("提示: 用 repox scan 查看整个项目的概况");
          process.exit(1);
        }
      } catch {
        console.error(`文件不存在: ${target}`);
        process.exit(1);
      }

      const content = readFileSync(target, "utf-8");

      // 这里后续会接入 AI 服务
      // 目前输出文件基本信息作为占位
      const lines = content.split("\n");
      console.log(`文件: ${target}`);
      console.log(`行数: ${lines.length}`);
      console.log(`大小: ${Buffer.byteLength(content)} bytes`);
      console.log("");
      console.log("（AI 解释功能将在后续章节实现）");
    });
}
