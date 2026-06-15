import "dotenv/config";
import { Command } from "commander";
import { existsSync, writeFileSync } from "fs";

// 定义默认配置对象，作为 .repox.json 文件的模板内容
const DEFAULT_CONFIG = {
  model: "qwen3.7-plus",
  api: process.env.ALI_OPENAI_API_KEY,
  baseUrl: process.env.ALI_OPENAI_API_BASE,
  format: "conventional",
  exclude: ["node_modules", "dist", ".git", "env"],
  language: "zh-CN",
};

/**
 * 注册 `init` 命令到传入的 CLI 程序实例中
 * @param program - Commander 的主程序实例
 */
export function registerInitCommand(program: Command): void {
  program
    .command("init") // 定义子命令 `repox init`
    .description("初始化repox项目配置") // 命令描述，显示在帮助信息中
    .option("--force", "覆盖已有配置") // 添加 --force 选项，用于强制覆盖已存在的配置文件
    .action(async (options) => {
      // 配置文件路径固定为当前目录下的 .repox.json
      const configPath = ".repox.json";

      // 如果配置文件已存在且未使用 --force，则报错退出
      if (existsSync(configPath) && !options.force) {
        console.error(`配置文件 ${configPath} 已存在， 使用 --force 参数覆盖`);
        process.exit(1); // 退出进程，状态码 1 表示错误
      }

      // 深拷贝默认配置（避免意外修改原始 DEFAULT_CONFIG）
      const config = { ...DEFAULT_CONFIG };

      // 将配置对象序列化为格式化的 JSON 字符串，并写入 .repox.json 文件
      // 添加 "\n" 确保文件末尾有换行（符合 POSIX 标准）
      writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");

      // 打印成功信息
      console.log(`已创建配置文件 ${configPath}`);
      console.log(""); // 空行分隔
      console.log("配置内容");

      // 遍历配置项，友好地打印每个 key-value 对
      for (const [key, value] of Object.entries(config)) {
        // 如果值是数组，用逗号连接；否则直接输出
        console.log(
          `  ${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
        );
      }
    });
}
