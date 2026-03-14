import type { StudentEnrollment } from './studentEnrollments.types.js';
import { StudentEnrollmentsRepository } from './studentEnrollments.repository.js';
import { AppError } from '../../core/errors/appError.js';

export class StudentEnrollmentsService {
  constructor(private readonly repo: StudentEnrollmentsRepository) {}

  async createEnrollment(params: {
    organizationId: string;
    studentId: string;
    classId: string;
    sectionId: string;
    academicYearId: string;
    rollNumber?: number | null;
  }): Promise<StudentEnrollment> {
    return this.repo.create(params);
  }

  async listEnrollments(params: { organizationId: string; academicYearId: string }): Promise<StudentEnrollment[]> {
    return this.repo.list(params);
  }

  async updateEnrollment(params: {
    organizationId: string;
    id: string;
    patch: {
      classId?: string;
      sectionId?: string;
      rollNumber?: number | null;
      status?: string;
    };
  }): Promise<StudentEnrollment> {
    const enrollment = await this.repo.update(params);
    if (!enrollment) {
      throw new AppError({ statusCode: 404, message: 'Enrollment not found', code: 'ENROLLMENT_NOT_FOUND' });
    }
    return enrollment;
  }

  async deleteEnrollment(params: { organizationId: string; id: string }): Promise<StudentEnrollment> {
    const enrollment = await this.repo.softDelete(params);
    if (!enrollment) {
      throw new AppError({ statusCode: 404, message: 'Enrollment not found', code: 'ENROLLMENT_NOT_FOUND' });
    }
    return enrollment;
  }
}
