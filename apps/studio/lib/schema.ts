import { z } from 'zod';
export const BeatSchema = z.object({
  beat_id: z.string(), label: z.string(), frame_in: z.number().int().nonnegative(), frame_out: z.number().int().positive(),
  summary: z.string(), narration: z.string().default('')
}).refine((b) => b.frame_out > b.frame_in, 'frame_out must be greater than frame_in');
export const ProjectSchema = z.object({
  id: z.string(), title: z.string(), theme: z.string(), language: z.string().default('id'),
  width: z.number().int().default(1080), height: z.number().int().default(1920), fps: z.number().int().default(24),
  durationSeconds: z.number().positive().default(68), styleName: z.string().default('Paper Cutout'),
  script: z.string().default(''), beats: z.array(BeatSchema).default([]), audioFile: z.string().optional(),
  status: z.enum(['draft','script-ready','audio-uploaded','queued','rendering','complete','failed']).default('draft'),
  createdAt: z.string(), renderUrl: z.string().optional(), error: z.string().optional()
});
export type Project = z.infer<typeof ProjectSchema>;
