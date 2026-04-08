import { NextResponse } from 'next/server'
import { validateProperty, deduplicateProperties, type PropertyData } from '@/lib/validation'
import { requireAuth } from '@/lib/api-auth'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) {
    return authResult
  }

  try {
    const body = await request.json()
    const { properties, action } = body

    if (!Array.isArray(properties)) {
      return NextResponse.json(
        { error: 'Properties must be an array' },
        { status: 400 }
      )
    }

    if (properties.length > 1000) {
      return NextResponse.json(
        { error: 'Maximum 1000 properties per request' },
        { status: 400 }
      )
    }

    const results = properties.map((property: Partial<PropertyData>) => {
      if (action === 'validate') {
        return validateProperty(property)
      }
      return { isValid: true, errors: [], cleaned: property }
    })

    const validCount = results.filter((r: { isValid: boolean }) => r.isValid).length
    const invalidCount = results.length - validCount
    const allErrors = results.flatMap((r: { errors: { field: string; message: string; severity: string }[] }) => r.errors)

    if (action === 'deduplicate') {
      const { unique, duplicates } = deduplicateProperties(properties)
      return NextResponse.json({
        action: 'deduplicate',
        summary: {
          total: properties.length,
          unique: unique.length,
          duplicatesFound: duplicates.length,
        },
        unique,
        duplicates: duplicates.slice(0, 50),
      })
    }

    return NextResponse.json({
      action: action || 'validate',
      summary: {
        total: properties.length,
        valid: validCount,
        invalid: invalidCount,
        errorsCount: allErrors.length,
      },
      results,
      errors: allErrors.slice(0, 100),
    })
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    )
  }
}
