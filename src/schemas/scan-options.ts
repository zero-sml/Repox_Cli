import { z } from 'zod'
export const ScanOptionsSchema = z.object({
  format: z.enum(['table', 'json', 'markdown']).default('table'),
  maxDepth: z.number().int().positive().optional(),
  exclude: z.array(z.string()).default([]),
  verbose: z.boolean().default(false)
})

export type ScanOptions = z.infer<typeof ScanOptionsSchema>