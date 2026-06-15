import { Command } from "commander";
import { registerScanCommand } from "./commands/scan.js";
import { registerExplainCommand } from "./commands/explain.js";
import { registerReviewCommand } from "./commands/review.js";
import { registerCommitCommand } from "./commands/commit.js";
import { registerInitCommand } from "./commands/init.js";
import { registerConfigCommand } from "./commands/config.js";
import "dotenv/config";

export function run(argv: string[]): void {
  const program = createCommand();

  // 无参数时显示帮助
  if (argv.length <= 2) {
    program.help();
  }

  program.parse(argv);
}

function createCommand(): Command {
  const program = new Command();

  program
    .name("repox")
    .description("AI 驱动的仓库助手")
    .version("0.1.0", "-v, --version")
    .option("--verbose", "输出详细日志")
    .option("--debug", "输出调试信息")
    .option("--no-color", "禁用颜色输出");

  program.hook("preAction", (thisCommand, actionCommand) => {
    const opts = thisCommand.opts();
    if (opts.debug) {
      process.env.REPOX_DEBUG = "1";
    }

    if (opts.verbose || opts.debug) {
      process.env.REPOX_VERBOSE = "1";
    }

    // 通过环境变量传递全局选项，避免在每个命令中显式传递
    if (opts.color === false) {
      process.env.NO_COLOR = "1";
    }
  });

  registerInitCommand(program);
  registerConfigCommand(program);
  registerScanCommand(program);
  registerExplainCommand(program);
  registerReviewCommand(program);
  registerCommitCommand(program);

  program.addHelpText(
    "after",
    `
    示例:
      $ repox scan                       扫描当前目录
      $ repox explain src/cli.ts         解释指定文件
      $ repox review                     审查未提交的变更
      $ repox commit                     AI 生成提交信息
      $ repox init                       初始化项目配置

    环境变量:
      REPOX_API_KEY     AI 服务的 API Key
      REPOX_MODEL       默认使用的模型
      REPOX_DEBUG       启用调试输出 (等同 --debug)
      `,
  );
  program.on("command:*", () => {
    console.error(`错误: 未知命令 '${operands[0]}'`);

    const availableCommands = program.commands.map((cmd) => cmd.name());
    const suggestion = findClosestCommand(operands[0], availableCommands);
    if (suggestion) {
      console.error(` Did you mean '${suggestion}'?`);
    }
    console.error(`执行 'repox --help' 查看所有可用命令`);
    process.exit(1);
  });
  return program;
}

function findClosestCommand(input: string, commands: string[]): string | null {
  let minDistance = Infinity;
  let closest: string | null = null;

  for (const cmd of commands) {
    const distance = levenshteinDistance(input, cmd);
    if (distance < minDistance && distance < 2) {
      minDistance = distance;
      closest = cmd;
    }
  }
  return closest;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[b.length][a.length];
}
