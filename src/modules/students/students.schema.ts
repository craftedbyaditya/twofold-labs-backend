import { z } from 'zod';

export const ListStudentsQuerySchema = z.object({}).strict();

export type ListStudentsQuery = z.infer<typeof ListStudentsQuerySchema>;

export const StudentIdParamsSchema = z
  .object({
    studentId: z.string().uuid(),
  })
  .strict();

export type StudentIdParams = z.infer<typeof StudentIdParamsSchema>;

export const CreateStudentBodySchema = z
  .object({
    studentCode: z.string().min(1),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
    dateOfBirth: z.string().min(1).optional(),
    gender: z.string().min(1).optional(),
  })
  .strict();

export type CreateStudentBody = z.infer<typeof CreateStudentBodySchema>;

export const UpdateStudentBodySchema = z
  .object({
    studentCode: z.string().min(1).optional(),
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.string().email().nullable().optional(),
    phone: z.string().min(1).nullable().optional(),
    dateOfBirth: z.string().min(1).nullable().optional(),
    gender: z.string().min(1).nullable().optional(),
  })
  .strict();

export type UpdateStudentBody = z.infer<typeof UpdateStudentBodySchema>;
