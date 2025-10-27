import { z } from 'zod';


export const ExercisesBodySchema = z.object({
    daily_exercises: z.array(z.coerce.number().refine(n => Number.isFinite(n), { message: 'must be a number' })).nonempty(),
    target: z.coerce.number().refine(n => Number.isFinite(n), { message: 'target must be a number' }),
});
export type ExercisesDTO = z.infer<typeof ExercisesBodySchema>;