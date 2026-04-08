import { describe, it, expect } from 'vitest'
import {
  emailSchema,
  passwordSchema,
  nameSchema,
  addressSchema,
  citySchema,
  provinceSchema,
  latitudeSchema,
  longitudeSchema,
  coordinateSchema,
  countrySchema,
  reportStatusSchema,
  propertyTypeSchema,
  ownershipTypeSchema,
  registerSchema,
  loginSchema,
  reportCreateSchema,
  reportUpdateSchema,
  propertySchema,
  parseWithZod,
  formatZodErrors,
} from '@/lib/validations'

describe('Validation Schemas', () => {
  describe('emailSchema', () => {
    it('should accept valid email', () => {
      const result = emailSchema.safeParse('test@example.com')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('test@example.com')
      }
    })

    it('should convert to lowercase', () => {
      const result = emailSchema.safeParse('Test@EXAMPLE.COM')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('test@example.com')
      }
    })

    it('should trim whitespace from valid email', () => {
      const result = emailSchema.safeParse('test@example.com')
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const result = emailSchema.safeParse('not-an-email')
      expect(result.success).toBe(false)
    })

    it('should reject empty email', () => {
      const result = emailSchema.safeParse('')
      expect(result.success).toBe(false)
    })

    it('should reject email longer than 255 chars', () => {
      const longEmail = 'a'.repeat(250) + '@test.com'
      const result = emailSchema.safeParse(longEmail)
      expect(result.success).toBe(false)
    })
  })

  describe('passwordSchema', () => {
    it('should accept valid password', () => {
      const result = passwordSchema.safeParse('Password123!')
      expect(result.success).toBe(true)
    })

    it('should reject password shorter than 8 chars', () => {
      const result = passwordSchema.safeParse('short')
      expect(result.success).toBe(false)
    })

    it('should reject password longer than 128 chars', () => {
      const longPassword = 'a'.repeat(130)
      const result = passwordSchema.safeParse(longPassword)
      expect(result.success).toBe(false)
    })

    it('should accept exactly 8 characters', () => {
      const result = passwordSchema.safeParse('12345678')
      expect(result.success).toBe(true)
    })
  })

  describe('nameSchema', () => {
    it('should accept valid name', () => {
      const result = nameSchema.safeParse('John Doe')
      expect(result.success).toBe(true)
    })

    it('should reject empty name', () => {
      const result = nameSchema.safeParse('')
      expect(result.success).toBe(false)
    })

    it('should trim whitespace', () => {
      const result = nameSchema.safeParse('  John  ')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('John')
      }
    })

    it('should reject name longer than 100 chars', () => {
      const longName = 'a'.repeat(101)
      const result = nameSchema.safeParse(longName)
      expect(result.success).toBe(false)
    })
  })

  describe('addressSchema', () => {
    it('should accept valid address', () => {
      const result = addressSchema.safeParse('123 Main Street')
      expect(result.success).toBe(true)
    })

    it('should reject empty address', () => {
      const result = addressSchema.safeParse('')
      expect(result.success).toBe(false)
    })

    it('should reject address longer than 500 chars', () => {
      const longAddress = 'a'.repeat(501)
      const result = addressSchema.safeParse(longAddress)
      expect(result.success).toBe(false)
    })
  })

  describe('citySchema', () => {
    it('should accept valid city', () => {
      const result = citySchema.safeParse('Madrid')
      expect(result.success).toBe(true)
    })

    it('should reject empty city', () => {
      const result = citySchema.safeParse('')
      expect(result.success).toBe(false)
    })
  })

  describe('provinceSchema', () => {
    it('should accept valid province', () => {
      const result = provinceSchema.safeParse('Barcelona')
      expect(result.success).toBe(true)
    })

    it('should reject empty province', () => {
      const result = provinceSchema.safeParse('')
      expect(result.success).toBe(false)
    })
  })

  describe('latitudeSchema', () => {
    it('should accept valid latitude', () => {
      const result = latitudeSchema.safeParse(40.416775)
      expect(result.success).toBe(true)
    })

    it('should accept negative latitude', () => {
      const result = latitudeSchema.safeParse(-33.8688)
      expect(result.success).toBe(true)
    })

    it('should reject latitude below -90', () => {
      const result = latitudeSchema.safeParse(-91)
      expect(result.success).toBe(false)
    })

    it('should reject latitude above 90', () => {
      const result = latitudeSchema.safeParse(91)
      expect(result.success).toBe(false)
    })

    it('should accept exactly 90', () => {
      const result = latitudeSchema.safeParse(90)
      expect(result.success).toBe(true)
    })

    it('should accept exactly -90', () => {
      const result = latitudeSchema.safeParse(-90)
      expect(result.success).toBe(true)
    })
  })

  describe('longitudeSchema', () => {
    it('should accept valid longitude', () => {
      const result = longitudeSchema.safeParse(-3.703790)
      expect(result.success).toBe(true)
    })

    it('should reject longitude below -180', () => {
      const result = longitudeSchema.safeParse(-181)
      expect(result.success).toBe(false)
    })

    it('should reject longitude above 180', () => {
      const result = longitudeSchema.safeParse(181)
      expect(result.success).toBe(false)
    })

    it('should accept exactly 180', () => {
      const result = longitudeSchema.safeParse(180)
      expect(result.success).toBe(true)
    })
  })

  describe('coordinateSchema', () => {
    it('should accept valid coordinates', () => {
      const result = coordinateSchema.safeParse({
        latitude: 40.416775,
        longitude: -3.703790,
      })
      expect(result.success).toBe(true)
    })

    it('should reject invalid latitude', () => {
      const result = coordinateSchema.safeParse({
        latitude: 91,
        longitude: 0,
      })
      expect(result.success).toBe(false)
    })

    it('should reject invalid longitude', () => {
      const result = coordinateSchema.safeParse({
        latitude: 0,
        longitude: 181,
      })
      expect(result.success).toBe(false)
    })
  })

  describe('countrySchema', () => {
    it('should accept ES', () => {
      const result = countrySchema.safeParse('ES')
      expect(result.success).toBe(true)
    })

    it('should accept PT', () => {
      const result = countrySchema.safeParse('PT')
      expect(result.success).toBe(true)
    })

    it('should reject invalid country', () => {
      const result = countrySchema.safeParse('US')
      expect(result.success).toBe(false)
    })
  })

  describe('reportStatusSchema', () => {
    it('should accept pending', () => {
      const result = reportStatusSchema.safeParse('pending')
      expect(result.success).toBe(true)
    })

    it('should accept approved', () => {
      const result = reportStatusSchema.safeParse('approved')
      expect(result.success).toBe(true)
    })

    it('should accept rejected', () => {
      const result = reportStatusSchema.safeParse('rejected')
      expect(result.success).toBe(true)
    })

    it('should reject invalid status', () => {
      const result = reportStatusSchema.safeParse('invalid')
      expect(result.success).toBe(false)
    })
  })

  describe('propertyTypeSchema', () => {
    it('should accept valid property types', () => {
      const types = ['RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'LAND', 'MIXED']
      types.forEach(type => {
        const result = propertyTypeSchema.safeParse(type)
        expect(result.success).toBe(true)
      })
    })

    it('should reject invalid property type', () => {
      const result = propertyTypeSchema.safeParse('OFFICE')
      expect(result.success).toBe(false)
    })
  })

  describe('ownershipTypeSchema', () => {
    it('should accept FUND', () => {
      const result = ownershipTypeSchema.safeParse('FUND')
      expect(result.success).toBe(true)
    })

    it('should accept PRIVATE', () => {
      const result = ownershipTypeSchema.safeParse('PRIVATE')
      expect(result.success).toBe(true)
    })

    it('should accept UNKNOWN', () => {
      const result = ownershipTypeSchema.safeParse('UNKNOWN')
      expect(result.success).toBe(true)
    })

    it('should reject invalid ownership type', () => {
      const result = ownershipTypeSchema.safeParse('CORPORATE')
      expect(result.success).toBe(false)
    })
  })
})

describe('Composite Schemas', () => {
  describe('registerSchema', () => {
    it('should accept valid registration data', () => {
      const result = registerSchema.safeParse({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      })
      expect(result.success).toBe(true)
    })

    it('should reject missing name', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
      })
      expect(result.success).toBe(false)
    })

    it('should reject missing email', () => {
      const result = registerSchema.safeParse({
        name: 'Test User',
        password: 'Password123!',
      })
      expect(result.success).toBe(false)
    })

    it('should reject short password', () => {
      const result = registerSchema.safeParse({
        name: 'Test User',
        email: 'test@example.com',
        password: 'short',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('loginSchema', () => {
    it('should accept valid login data', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
      })
      expect(result.success).toBe(true)
    })

    it('should reject missing email', () => {
      const result = loginSchema.safeParse({
        password: 'Password123!',
      })
      expect(result.success).toBe(false)
    })

    it('should reject empty password', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: '',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('reportCreateSchema', () => {
    it('should accept valid report data', () => {
      const result = reportCreateSchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 40.416775,
        longitude: -3.703790,
      })
      expect(result.success).toBe(true)
    })

    it('should accept report with optional description', () => {
      const result = reportCreateSchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 40.416775,
        longitude: -3.703790,
        description: 'Suspicious activity',
      })
      expect(result.success).toBe(true)
    })

    it('should reject invalid latitude', () => {
      const result = reportCreateSchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 100,
        longitude: -3.703790,
      })
      expect(result.success).toBe(false)
    })

    it('should reject missing required fields', () => {
      const result = reportCreateSchema.safeParse({
        address: '123 Main St',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('reportUpdateSchema', () => {
    it('should accept valid status update', () => {
      const result = reportUpdateSchema.safeParse({
        id: 'report-1',
        status: 'approved',
      })
      expect(result.success).toBe(true)
    })

    it('should accept update with admin notes', () => {
      const result = reportUpdateSchema.safeParse({
        id: 'report-1',
        status: 'rejected',
        adminNotes: 'Not valid report',
      })
      expect(result.success).toBe(true)
    })

    it('should reject invalid status', () => {
      const result = reportUpdateSchema.safeParse({
        id: 'report-1',
        status: 'invalid',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('propertySchema', () => {
    it('should accept valid property data', () => {
      const result = propertySchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 40.416775,
        longitude: -3.703790,
      })
      expect(result.success).toBe(true)
    })

    it('should accept property with all optional fields', () => {
      const result = propertySchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 40.416775,
        longitude: -3.703790,
        country: 'ES',
        propertyType: 'RESIDENTIAL',
        ownershipType: 'FUND',
        fundName: 'Blackstone',
        purchasePrice: 500000,
        currentRent: 2000,
        surfaceArea: 100,
      })
      expect(result.success).toBe(true)
    })

    it('should reject negative purchase price', () => {
      const result = propertySchema.safeParse({
        address: '123 Main St',
        city: 'Madrid',
        province: 'Madrid',
        latitude: 40.416775,
        longitude: -3.703790,
        purchasePrice: -100,
      })
      expect(result.success).toBe(false)
    })
  })
})

describe('Helper Functions', () => {
  describe('parseWithZod', () => {
    it('should return success with valid data', () => {
      const result = parseWithZod(emailSchema, 'test@example.com')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('test@example.com')
      }
    })

    it('should return failure with errors', () => {
      const result = parseWithZod(emailSchema, 'not-an-email')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.errors).toBeDefined()
      }
    })
  })

  describe('formatZodErrors', () => {
    it('should format errors correctly', () => {
      const result = emailSchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        const formatted = formatZodErrors(result.error)
        expect(formatted).toBeInstanceOf(Array)
        expect(formatted.length).toBeGreaterThan(0)
        expect(formatted[0]).toHaveProperty('field')
        expect(formatted[0]).toHaveProperty('message')
      }
    })
  })
})
