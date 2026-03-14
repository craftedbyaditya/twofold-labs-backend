import type { Student } from './students.types.js';

export class StudentsRepository {
  async list(): Promise<Student[]> {
    return [{ id: 'student_1', name: 'Demo Student' }];
  }
}
