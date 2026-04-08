/**
 * Zod validation schemas for API requests
 * @packageDocumentation
 */
import { z } from 'zod'

/**
 * Email validation schema
 * - Required field
 * - Must be valid email format
 * - Max 255 characters
 * - Converted to lowercase and trimmed
 */
export const emailSchema = z.string()
  .min(1, 'El email es requerido')
  .email('Formato de email inválido')
  .max(255, 'El email es demasiado largo')
  .toLowerCase()
  .trim()

/**
 * Password validation schema
 * - Min 8 characters, max 128
 */
export const passwordSchema = z.string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(128, 'La contraseña es demasiado larga')

/**
 * User name validation schema
 * - Required, max 100 characters, trimmed
 */
export const nameSchema = z.string()
  .min(1, 'El nombre es requerido')
  .max(100, 'El nombre es demasiado largo')
  .trim()

/**
 * Address validation schema
 * - Required, max 500 characters, trimmed
 */
export const addressSchema = z.string()
  .min(1, 'La dirección es requerida')
  .max(500, 'La dirección es demasiado larga')
  .trim()

/**
 * City name validation schema
 * - Required, max 100 characters, trimmed
 */
export const citySchema = z.string()
  .min(1, 'La ciudad es requerida')
  .max(100, 'El nombre de la ciudad es demasiado largo')
  .trim()

/**
 * Province name validation schema
 * - Required, max 100 characters, trimmed
 */
export const provinceSchema = z.string()
  .min(1, 'La provincia es requerida')
  .max(100, 'El nombre de la provincia es demasiado largo')
  .trim()

/**
 * Latitude validation schema (-90 to 90)
 */
export const latitudeSchema = z.number()
  .min(-90, 'Latitud inválida')
  .max(90, 'Latitud inválida')

/**
 * Longitude validation schema (-180 to 180)
 */
export const longitudeSchema = z.number()
  .min(-180, 'Longitud inválida')
  .max(180, 'Longitud inválida')

/**
 * Geographic coordinate schema
 */
export const coordinateSchema = z.object({
  latitude: latitudeSchema,
  longitude: longitudeSchema,
})

/**
 * Country codes supported
 */
export const countrySchema = z.enum(['ES', 'PT'])

/**
 * Report status values
 */
export const reportStatusSchema = z.enum(['pending', 'approved', 'rejected'])

/**
 * Property type classification
 */
export const propertyTypeSchema = z.enum(['RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'LAND', 'MIXED'])

/**
 * Ownership type classification
 */
export const ownershipTypeSchema = z.enum(['FUND', 'PRIVATE', 'UNKNOWN'])

/**
 * User registration schema
 */
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
})

/**
 * User login schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'La contraseña es requerida'),
})

/**
 * Report creation schema
 */
export const reportCreateSchema = z.object({
  address: addressSchema,
  city: citySchema,
  province: provinceSchema,
  latitude: latitudeSchema,
  longitude: longitudeSchema,
  description: z.string().max(1000).optional(),
  evidenceUrl: z.string().url().optional().or(z.literal('')),
})

/**
 * Report update schema (admin)
 */
export const reportUpdateSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  status: reportStatusSchema,
  adminNotes: z.string().max(1000).optional(),
})

/**
 * Property creation/update schema
 */
export const propertySchema = z.object({
  id: z.string().optional(),
  address: addressSchema,
  city: citySchema,
  province: provinceSchema,
  country: countrySchema.optional(),
  latitude: latitudeSchema,
  longitude: longitudeSchema,
  propertyType: propertyTypeSchema.optional(),
  ownershipType: ownershipTypeSchema.optional(),
  fundName: z.string().max(200).optional(),
  purchasePrice: z.number().positive().optional(),
  currentRent: z.number().nonnegative().optional(),
  surfaceArea: z.number().positive().optional(),
})

/**
 * Catastro import schema - requires province, municipality, or bbox
 */
export const catastroImportSchema = z.object({
  province: provinceSchema.optional(),
  municipality: z.string().max(100).optional(),
  bbox: z.string().regex(/^-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*$/).optional(),
  limit: z.number().int().min(1).max(1000).default(100),
  markAsFund: z.boolean().default(false),
  fundName: z.string().max(200).optional(),
}).refine(
  data => data.province || data.municipality || data.bbox,
  { message: 'Debes proporcionar province, municipality o bbox' }
)

/**
 * Property validation/deduplication schema
 */
export const validatePropertiesSchema = z.object({
  properties: z.array(z.record(z.string(), z.unknown())).min(1).max(1000),
  action: z.enum(['validate', 'deduplicate']).default('validate'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ReportCreateInput = z.infer<typeof reportCreateSchema>
export type ReportUpdateInput = z.infer<typeof reportUpdateSchema>
export type PropertyInput = z.infer<typeof propertySchema>
export type CatastroImportInput = z.infer<typeof catastroImportSchema>
export type ValidatePropertiesInput = z.infer<typeof validatePropertiesSchema>

/**
 * Parse data with Zod schema and return structured result
 * @param schema - Zod schema to validate against
 * @param data - Data to validate
 * @returns Success with parsed data or failure with errors
 */
export function parseWithZod<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, errors: result.error }
}

/**
 * Format Zod errors into field-message pairs
 * @param error - Zod error to format
 * @returns Array of field and message objects
 */
export function formatZodErrors(error: z.ZodError): { field: string; message: string }[] {
  return error.issues.map(issue => ({
    field: issue.path.join('.'),
    message: issue.message,
  }))
}
