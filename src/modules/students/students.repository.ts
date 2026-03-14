import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { DbClient } from '../../infrastructure/database/dbClient.js';
import type { Student } from './students.types.js';

function mapStudent(row: any): Student {
  return {
    id: String(row.id),
    organizationId: String(row.organization_id),
    studentCode: String(row.student_code),
    firstName: String(row.first_name),
    lastName: String(row.last_name),
    email: row.email ?? null,
    phone: row.phone ?? null,
    dateOfBirth: row.date_of_birth ? String(row.date_of_birth) : null,
    gender: row.gender ?? null,
    status: String(row.status ?? 'active'),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export class StudentsRepository extends RepositoryBase {
  constructor(db: DbClient) {
    super(db);
  }

  async create(params: {
    organizationId: string;
    studentCode: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
    dateOfBirth?: string | null;
    gender?: string | null;
  }): Promise<Student> {
    const { data, error } = await this.supabase
      .from('students')
      .insert({
        organization_id: params.organizationId,
        student_code: params.studentCode,
        first_name: params.firstName,
        last_name: params.lastName,
        email: params.email ?? null,
        phone: params.phone ?? null,
        date_of_birth: params.dateOfBirth ?? null,
        gender: params.gender ?? null,
        status: 'active',
      })
      .select('*')
      .single();

    if (error) throw error;
    return mapStudent(data);
  }

  async list(params: { organizationId: string }): Promise<Student[]> {
    const { data, error } = await this.supabase
      .from('students')
      .select('*')
      .eq('organization_id', params.organizationId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []).map(mapStudent);
  }

  async getById(params: { organizationId: string; studentId: string }): Promise<Student | null> {
    const { data, error } = await this.supabase
      .from('students')
      .select('*')
      .eq('organization_id', params.organizationId)
      .eq('id', params.studentId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return mapStudent(data);
  }

  async update(params: {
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
  }): Promise<Student | null> {
    const update: any = {
      updated_at: new Date().toISOString(),
    };
    if (params.patch.studentCode !== undefined) update.student_code = params.patch.studentCode;
    if (params.patch.firstName !== undefined) update.first_name = params.patch.firstName;
    if (params.patch.lastName !== undefined) update.last_name = params.patch.lastName;
    if (params.patch.email !== undefined) update.email = params.patch.email;
    if (params.patch.phone !== undefined) update.phone = params.patch.phone;
    if (params.patch.dateOfBirth !== undefined) update.date_of_birth = params.patch.dateOfBirth;
    if (params.patch.gender !== undefined) update.gender = params.patch.gender;

    const { data, error } = await this.supabase
      .from('students')
      .update(update)
      .eq('organization_id', params.organizationId)
      .eq('id', params.studentId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return mapStudent(data);
  }

  async softDelete(params: { organizationId: string; studentId: string }): Promise<Student | null> {
    const { data, error } = await this.supabase
      .from('students')
      .update({ status: 'inactive', updated_at: new Date().toISOString() })
      .eq('organization_id', params.organizationId)
      .eq('id', params.studentId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return mapStudent(data);
  }
}
