import { z } from 'zod';

export const StudentEnrollmentIdParamsSchema = z
  .object({
    id: z.string().uuid(),
  })
  .strict();

export type StudentEnrollmentIdParams = z.infer<typeof StudentEnrollmentIdParamsSchema>;

export const ListStudentEnrollmentsQuerySchema = z
  .object({
    academicYearId: z.string().uuid(),
  })
  .strict();

export type ListStudentEnrollmentsQuery = z.infer<typeof ListStudentEnrollmentsQuerySchema>;

export const CreateStudentEnrollmentBodySchema = z
  .object({
    studentId: z.string().uuid(),
    classId: z.string().uuid(),
    sectionId: z.string().uuid(),
    academicYearId: z.string().uuid(),
    rollNumber: z.number().int().positive().optional(),
  })
  .strict();

export type CreateStudentEnrollmentBody = z.infer<typeof CreateStudentEnrollmentBodySchema>;

export const UpdateStudentEnrollmentBodySchema = z
  .object({
    classId: z.string().uuid().optional(),
    sectionId: z.string().uuid().optional(),
    rollNumber: z.number().int().positive().nullable().optional(),
    status: z.string().min(1).optional(),
  })
  .strict();

export type UpdateStudentEnrollmentBody = z.infer<typeof UpdateStudentEnrollmentBodySchema>;
