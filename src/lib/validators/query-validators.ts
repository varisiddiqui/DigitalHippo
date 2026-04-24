import { z } from 'zod'


//It validates query parameters (usually from URL like ?category=ui&sort=asc&limit=10).

export const QueryValidator = z.object({
  category: z.string().optional(),
  sort: z.enum(['asc', 'desc']).optional(),
  limit: z.number().optional(),
})

export type TQueryValidator = z.infer<typeof QueryValidator>