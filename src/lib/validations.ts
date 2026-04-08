import { z } from 'zod'

export const emailSchema = z.string()
  .min(1, 'El email es requerido')
  .email('Formato de email inválido')
  .max(255, 'El email es demasiado largo')
  .toLowerCase()
  .trim()

export const passwordSchema = z.string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(128, 'La contraseña es demasiado larga')

export const nameSchema = z.string()
  .min(1, 'El nombre es requerido')
  .max(100, 'El nombre es demasiado largo')
  .trim()

export const addressSchema = z.string()
  .min(1, 'La dirección es requerida')
  .max(500, 'La dirección es demasiado larga')
  .trim()

export const citySchema = z.string()
  .min(1, 'La ciudad es requerida')
  .max(100, 'El nombre de la ciudad es demasiado largo')
  .trim()

export const provinceSchema = z.string()
  .min(1, 'La provincia es requerida')
  .max(100, 'El nombre de la provincia es demasiado largo')
  .trim()

export const latitudeSchema = z.number()
  .min(-90, 'Latitud inválida')
  .max(90, 'Latitud inválida')

export const longitudeSchema = z.number()
  .min(-180, 'Longitud inválida')
  .max(180, 'Longitud inválida')

export const coordinateSchema = z.object({
  latitude: latitudeSchema,
  longitude: longitudeSchema,
})

export const countrySchema = z.enum(['ES', 'PT'])

export const reportStatusSchema = z.enum(['pending', 'approved', 'rejected'])

export const propertyTypeSchema = z.enum(['RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'LAND', 'MIXED'])

export const ownershipTypeSchema = z.enum(['FUND', 'PRIVATE', 'UNKNOWN'])

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'La contraseña es requerida'),
})

export const reportCreateSchema = z.object({
  address: addressSchema,
  city: citySchema,
  province: provinceSchema,
  latitude: latitudeSchema,
  longitude: longitudeSchema,
  description: z.string().max(1000).optional(),
  evidenceUrl: z.string().url().optional().or(z.literal('')),
})

export const reportUpdateSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  status: reportStatusSchema,
  adminNotes: z.string().max(1000).optional(),
})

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

export function formatZodErrors(error: z.ZodError): { field: string; message: string }[] {
  return error.issues.map(issue => ({
    field: issue.path.join('.'),
    message: issue.message,
  }))
}
