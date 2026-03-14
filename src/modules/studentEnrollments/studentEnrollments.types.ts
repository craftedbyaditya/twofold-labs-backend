export type StudentEnrollment = {
  id: string;
  organizationId: string;
  studentId: string;
  classId: string;
  sectionId: string;
  academicYearId: string;
  rollNumber?: number | null;
  status: 'active' | 'inactive' | string;
  createdAt: string;
};
