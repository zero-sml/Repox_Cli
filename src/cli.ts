import { Command } from "commander";
import { registerScanCommand } from "./commands/scan.js";

export function run(argv: string[]): void {
  const program = new Command();

  program
    .name("repox")
    .description("AI 驱动的仓库助手")
    .version("0.1.0", "-v, --version")
    .option("--verbose", "输出详细日志")
    .option("--debug", "输出调试信息");

  // 注册子命令
  registerScanCommand(program);

  // 无参数时显示帮助
  if (argv.length <= 2) {
    program.help();
  }

  program.parse(argv);
}
