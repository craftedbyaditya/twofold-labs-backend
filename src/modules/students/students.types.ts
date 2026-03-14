export type Student = {
  id: string;
  organizationId: string;
  studentCode: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  status: 'active' | 'inactive' | string;
  createdAt: string;
  updatedAt: string;
};
