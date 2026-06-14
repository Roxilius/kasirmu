import { z } from "zod";

/** Envelope respons API generik (selaras ApiResponse<T> di @kasirmu/types). */
export const apiResponseSchema = <T extends z.ZodTypeAny>(data: T) =>
  z.object({
    success: z.boolean(),
    message: z.string(),
    data: data.nullable(),
    errors: z.unknown(),
    timestamp: z.string(),
    path: z.string(),
    status: z.number(),
  });

export const pageMetadataSchema = z.object({
  page: z.number(),
  size: z.number(),
  totalElements: z.number(),
  totalPages: z.number(),
  first: z.boolean(),
  last: z.boolean(),
  empty: z.boolean(),
});

export const pageResponseSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    content: z.array(item),
    metadata: pageMetadataSchema,
  });

/**
 * Validasi & narrow respons API. Lempar ZodError bila bentuk tidak sesuai.
 * Dipakai di boundary lapisan api/ kedua app.
 */
export function parseApiResponse<T extends z.ZodTypeAny>(
  dataSchema: T,
  raw: unknown,
): z.infer<ReturnType<typeof apiResponseSchema<T>>> {
  return apiResponseSchema(dataSchema).parse(raw);
}
