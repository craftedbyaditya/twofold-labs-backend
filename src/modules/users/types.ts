import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

export const GetUserParamsSchema = z.object({
  userId: z.string().min(1),
});

export type GetUserParams = z.infer<typeof GetUserParamsSchema>;
