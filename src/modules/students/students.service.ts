import type { Student } from './students.types.js';
import { StudentsRepository } from './students.repository.js';

export class StudentsService {
  constructor(private readonly repo: StudentsRepository) {}

  async listStudents(): Promise<Student[]> {
    return this.repo.list();
  }
}
