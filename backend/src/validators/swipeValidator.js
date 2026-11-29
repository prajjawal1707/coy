
import { z } from "zod";

export const swipeSchema = z.object({
  toUserId: z.number().int().positive(),
  action: z.enum(["LIKE", "PASS"]),
}).strict();
