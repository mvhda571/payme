import { z } from 'zod';

const utilityLookupSchema = z.object({
  service: z.enum(['gas', 'water', 'electricity']),
  regionId: z.string().min(1).max(80),
  districtId: z.string().min(1).max(80),
  accountNumber: z.string().trim().regex(/^\d{6,20}$/),
});

const mobileLookupSchema = z.object({
  service: z.literal('mobile'),
  operatorId: z.enum(['beeline', 'ucell', 'mobiuz', 'uzmobile', 'humans']),
  accountNumber: z.string().trim().regex(/^998\d{9}$/),
});

export const accountLookupSchema = z.union([utilityLookupSchema, mobileLookupSchema]);
export type AccountLookupDto = z.infer<typeof accountLookupSchema>;

export const paymentSchema = z.object({
  lookupId: z.uuid(),
  amount: z.number().int().positive().max(100_000_000),
});
export type PaymentDto = z.infer<typeof paymentSchema>;
