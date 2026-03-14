import type { Student } from './students.types.js';
import { StudentsRepository } from './students.repository.js';

import { AppError } from '../../core/errors/appError.js';

export class StudentsService {
  constructor(private readonly repo: StudentsRepository) {}

  async createStudent(params: {
    organizationId: string;
    studentCode: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
    dateOfBirth?: string | null;
    gender?: string | null;
  }): Promise<Student> {
    return this.repo.create(params);
  }

  async listStudents(params: { organizationId: string }): Promise<Student[]> {
    return this.repo.list({ organizationId: params.organizationId });
  }

  async getStudent(params: { organizationId: string; studentId: string }): Promise<Student> {
    const student = await this.repo.getById(params);
    if (!student) throw new AppError({ statusCode: 404, message: 'Student not found', code: 'STUDENT_NOT_FOUND' });
    return student;
  }

  async updateStudent(params: {
    organizationId: string;
    studentId: string;
    patch: {
      studentCode?: string;
      firstName?: string;
      lastName?: string;
      email?: string | null;
      phone?: string | null;
      dateOfBirth?: string | null;
      gender?: string | null;
    };
  }): Promise<Student> {
    const student = await this.repo.update(params);
    if (!student) throw new AppError({ statusCode: 404, message: 'Student not found', code: 'STUDENT_NOT_FOUND' });
    return student;
  }

  async deleteStudent(params: { organizationId: string; studentId: string }): Promise<Student> {
    const student = await this.repo.softDelete(params);
    if (!student) throw new AppError({ statusCode: 404, message: 'Student not found', code: 'STUDENT_NOT_FOUND' });
    return student;
  }
}
