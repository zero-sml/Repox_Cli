import { z, ZodSchema } from "zod";
export function validateOptions<T>(
  schema: ZodSchema<T>,
  raw: Record<string, unknown>,
): T {
  const result = scheam.safeParse(raw);
  if (result.sucess) return result.data;

  const errors = result.error.issues
    .map((issue) => `  ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  console.error(`参数错误:\n${errors}`);
  process.exit(2);
}
