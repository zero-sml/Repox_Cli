// 引入 Node.js 内置模块
import { join } from "path";
import { homedir } from "os";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import { Command } from "commander";

// 定义配置目录和配置文件的绝对路径
const CONFIG_DIR = join(homedir(), ".repox"); // 如：/Users/xxx/.repox
const CONFIG_FILE = join(CONFIG_DIR, "config.json"); // 如：/Users/xxx/.repox/config.json

/**
 * 加载配置文件内容
 * @returns 配置对象（若文件不存在或解析失败，则返回空对象）
 */
function loadConfig(): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  } catch {
    return {};
  }
}

/**
 * 将配置对象保存到配置文件
 * @param config 要保存的配置对象（键值均为字符串）
 */
function saveConfig(config: Record<string, string>): void {
  // 如果配置目录不存在，则递归创建（包括父目录）
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  // 将配置对象序列化为格式化的 JSON 字符串，并写入文件（末尾加换行符）
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + "\n");
}

/**
 * 注册 config 子命令到主命令 program, 它允许用户通过命令行设置、获取、列出和删除本地配置项
 * 提供 set / get / list / delete 四个子命令用于管理配置
 */
export function registerConfigCommand(program: Command): void {
  // 创建 config 主命令
  const configCmd = program.command("config").description("管理repox配置项");

  // config set <key> <value>：设置配置项
  configCmd
    .command("set")
    .description("设置repox配置项")
    .argument("<key>", "配置项的key")
    .argument("<value>", "配置项的value")
    .action((key: string, value: string) => {
      const config = loadConfig(); // 加载现有配置
      config[key] = value; // 设置新键值对
      saveConfig(config); // 保存回文件
      console.log(`已设置${key}为${value}`);
    });

  // config get <key>：获取指定配置项的值
  configCmd
    .command("get")
    .description("获取repox配置项")
    .argument("<key>", "配置项的key")
    .action((key: string) => {
      const config = loadConfig();
      if (key in config) {
        console.log(config[key]); // 输出值
      } else {
        console.log(`配置项${key}未设置`);
        process.exit(1); // 未找到时退出码为1（表示错误）
      }
    });

  // config list：列出所有配置项
  configCmd
    .command("list")
    .description("列出所有配置项")
    .action(() => {
      const config = loadConfig();
      const entries = Object.entries(config);
      if (entries.length === 0) {
        console.log("没有配置项");
        return;
      }
      // 遍历并打印所有 key: value
      for (const [key, value] of entries) {
        console.log(`${key}: ${value}`);
      }
    });

  // config delete <key>：删除指定配置项
  configCmd
    .command("delete")
    .description("删除配置项")
    .argument("<key>", "配置项的key")
    .action((key: string) => {
      const config = loadConfig();
      if (key in config) {
        delete config[key]; // 删除属性
        saveConfig(config); // 保存更新后的配置
        console.log(`已删除${key}`);
      } else {
        console.log(`配置项${key}未设置`);
        process.exit(1);
      }
    });
}
