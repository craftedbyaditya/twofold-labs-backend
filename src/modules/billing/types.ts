import { z } from 'zod';

export const InvoiceSchema = z.object({
  id: z.string(),
  amount: z.number(),
  currency: z.string(),
});

export type Invoice = z.infer<typeof InvoiceSchema>;
