import { z } from "zod";
export const dictionarySearchSchema = z.object({
  q: z.string().optional().catch(""),
  vehicle: z.string().optional().catch(""),
  sev: z.string().optional().catch(""),
  category: z.string().optional().catch(""),
  dot: z.string().optional().catch(""),
  area: z.string().optional().catch(""),
  detection: z.string().optional().catch(""),
  coverage: z.string().optional().catch(""),
  sort: z.string().optional().catch("sev"),
  desc: z.boolean().optional().catch(false),
  page: z.number().int().positive().optional().catch(1),
  mode: z.enum(["parts", "diagram"]).optional().catch("parts"),
});
export type DictionarySearch = z.infer<typeof dictionarySearchSchema>;
export const validateDictionarySearch = (input: Record<string, unknown>): DictionarySearch =>
  dictionarySearchSchema.parse(input);
