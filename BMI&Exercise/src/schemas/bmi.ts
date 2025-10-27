import { z } from 'zod';


export const BmiQuerySchema = z.object({
    height: z.coerce.number().refine(n => Number.isFinite(n) && n > 0, { message: 'height must be a positive number' }),
    weight: z.coerce.number().refine(n => Number.isFinite(n) && n > 0, { message: 'weight must be a positive number' }),
});


export type BmiQueryDTO = z.infer<typeof BmiQuerySchema>;