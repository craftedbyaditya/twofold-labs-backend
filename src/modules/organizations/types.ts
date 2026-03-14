import { z } from 'zod';

export enum OrganizationType {
  SCHOOL = 'school',
  EDUCATION = 'education',
  HOSPITAL = 'hospital',
  FINANCE = 'finance',
  INDUSTRY = 'industry',
  CORPORATE = 'corporate',
  GOVERNMENT = 'government',
  NON_PROFIT = 'non_profit',
  OTHER = 'other',
}

export const OrganizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.nativeEnum(OrganizationType).nullable().optional(),
  displayPictureUrl: z.string().nullable().optional(),
  createdAt: z.string(),
});

export type Organization = z.infer<typeof OrganizationSchema>;

export const CreateOrganizationBodySchema = z
  .object({
    name: z.string().min(1),
    businessType: z.nativeEnum(OrganizationType).optional(),
    type: z.nativeEnum(OrganizationType).optional(),
    displayPictureUrl: z.string().url().optional(),
  })
  .strict();

export type CreateOrganizationBody = z.output<typeof CreateOrganizationBodySchema>;

export const OrganizationIdParamsSchema = z
  .object({
    id: z.string().uuid(),
  })
  .strict();

export type OrganizationIdParams = z.output<typeof OrganizationIdParamsSchema>;

export const InviteBodySchema = z
  .object({
    email: z.string().email(),
    role: z.enum(['owner', 'admin', 'member']).default('member'),
  })
  .strict();

export type InviteBody = z.output<typeof InviteBodySchema>;

export type MembershipRole = 'owner' | 'admin' | 'member';

export type OrganizationMember = {
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
  role: MembershipRole;
};
