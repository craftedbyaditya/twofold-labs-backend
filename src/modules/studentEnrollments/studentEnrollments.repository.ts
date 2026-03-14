import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { DbClient } from '../../infrastructure/database/dbClient.js';
import type { StudentEnrollment } from './studentEnrollments.types.js';

function mapEnrollment(row: any): StudentEnrollment {
  return {
    id: String(row.id),
    organizationId: String(row.organization_id),
    studentId: String(row.student_id),
    classId: String(row.class_id),
    sectionId: String(row.section_id),
    academicYearId: String(row.academic_year_id),
    rollNumber: row.roll_number ?? null,
    status: String(row.status ?? 'active'),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export class StudentEnrollmentsRepository extends RepositoryBase {
  constructor(db: DbClient) {
    super(db);
  }

  async create(params: {
    organizationId: string;
    studentId: string;
    classId: string;
    sectionId: string;
    academicYearId: string;
    rollNumber?: number | null;
  }): Promise<StudentEnrollment> {
    const { data, error } = await this.supabase
      .from('student_enrollments')
      .insert({
        organization_id: params.organizationId,
        student_id: params.studentId,
        class_id: params.classId,
        section_id: params.sectionId,
        academic_year_id: params.academicYearId,
        roll_number: params.rollNumber ?? null,
        status: 'active',
      })
      .select('*')
      .single();

    if (error) throw error;
    return mapEnrollment(data);
  }

  async list(params: { organizationId: string; academicYearId: string }): Promise<StudentEnrollment[]> {
    const { data, error } = await this.supabase
      .from('student_enrollments')
      .select('*')
      .eq('organization_id', params.organizationId)
      .eq('academic_year_id', params.academicYearId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []).map(mapEnrollment);
  }

  async update(params: {
    organizationId: string;
    id: string;
    patch: {
      classId?: string;
      sectionId?: string;
      rollNumber?: number | null;
      status?: string;
    };
  }): Promise<StudentEnrollment | null> {
    const update: any = {};
    if (params.patch.classId !== undefined) update.class_id = params.patch.classId;
    if (params.patch.sectionId !== undefined) update.section_id = params.patch.sectionId;
    if (params.patch.rollNumber !== undefined) update.roll_number = params.patch.rollNumber;
    if (params.patch.status !== undefined) update.status = params.patch.status;

    const { data, error } = await this.supabase
      .from('student_enrollments')
      .update(update)
      .eq('organization_id', params.organizationId)
      .eq('id', params.id)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return mapEnrollment(data);
  }

  async softDelete(params: { organizationId: string; id: string }): Promise<StudentEnrollment | null> {
    const { data, error } = await this.supabase
      .from('student_enrollments')
      .update({ status: 'inactive' })
      .eq('organization_id', params.organizationId)
      .eq('id', params.id)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return mapEnrollment(data);
  }
}
