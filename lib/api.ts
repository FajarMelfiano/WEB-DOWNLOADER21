import { z } from "zod";

export const createJobSchema = z.object({
  url: z.string().url()
});

export const exportSchema = z.object({
  format: z.enum(["json", "csv", "markdown"])
});
