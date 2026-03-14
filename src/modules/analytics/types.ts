import { z } from 'zod';

export const AnalyticsEventSchema = z.object({
  name: z.string().min(1),
  occurredAt: z.string(),
});

export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;
