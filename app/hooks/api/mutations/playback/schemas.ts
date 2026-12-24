import { z } from "zod";

export const PendingRatingSchema = z.object({ trackId: z.string(), rating: z.number().nullable() });
