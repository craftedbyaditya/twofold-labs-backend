import { z } from 'zod';

export const ListStudentsQuerySchema = z.object({}).strict();

export type ListStudentsQuery = z.infer<typeof ListStudentsQuerySchema>;
