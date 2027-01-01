import { z } from "zod";

export const pollResultsSearchSchema = z.object({
  host: z.union([z.string(), z.boolean()]).optional(),
});
