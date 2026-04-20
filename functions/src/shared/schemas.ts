import { z } from 'zod';

export const aiRequestSchema = z.object({
  useCase: z.enum(['story', 'simplify', 'quiz', 'moral', 'translate']),
  payload: z.record(z.any()),
  childAge: z.number().int().min(4).max(12).optional(),
  language: z.string().min(2).max(20).optional(),
});

export const moderationSchema = z.object({
  queueId: z.string().min(1),
  action: z.enum(['approve', 'reject']),
  rejectionReason: z.string().max(200).optional(),
});

export const playPurchaseSchema = z.object({
  packageName: z.string().min(3),
  productId: z.string().min(3),
  purchaseToken: z.string().min(10),
});

export type AiRequest = z.infer<typeof aiRequestSchema>;
export type ModerationRequest = z.infer<typeof moderationSchema>;
export type PlayPurchaseRequest = z.infer<typeof playPurchaseSchema>;
