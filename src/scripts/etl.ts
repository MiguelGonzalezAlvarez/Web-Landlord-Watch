import { PrismaClient, PropertyType, OwnershipType, Country } from '@prisma/client'
import { CatastroProperty, INEPriceIndex, ETLResult, ETLError } from './types'

const prisma = new PrismaClient()

export async function importCatastroData(properties: CatastroProperty[], source: string): Promise<ETLResult> {
  const startTime = Date.now()
  const errors: ETLError[] = []
  let imported = 0

  for (const prop of properties) {
    try {
      const address = formatAddress(prop.dir)
      
      await prisma.property.upsert({
        where: { cadastralRef: prop.refcat },
        update: {
          latitude: prop.coordinate[1],
          longitude: prop.coordinate[0],
          address,
          city: extractCity(prop.loine),
          updatedAt: new Date(),
        },
        create: {
          cadastralRef: prop.refcat,
          country: Country.ES,
          address,
          city: extractCity(prop.loine),
          province: extractProvince(prop.loine),
          municipality: extractMunicipality(prop.loine),
          latitude: prop.coordinate[1],
          longitude: prop.coordinate[0],
          propertyType: mapPropertyType(prop.ldt),
          ownershipType: OwnershipType.UNKNOWN,
          source,
        },
      })
      imported++
    } catch (error) {
      errors.push({
        source: 'Catastro',
        message: `Error importing ${prop.refcat}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      })
    }
  }

  return {
    success: errors.length === 0,
    recordsProcessed: properties.length,
    recordsImported: imported,
    errors,
    duration: Date.now() - startTime,
  }
}

export async function importINEData(prices: INEPriceIndex[]): Promise<ETLResult> {
  const startTime = Date.now()
  const errors: ETLError[] = []
  let imported = 0

  for (const price of prices) {
    try {
      const zone = await findOrCreateZone(
        price.comunidad,
        'provincia',
        Country.ES
      )

      await prisma.zone.upsert({
        where: { id: zone.id },
        update: {
          avgRentPrice: price.valor,
          updatedAt: new Date(),
        },
        create: {
          id: zone.id,
          name: price.comunidad,
          level: 'provincia',
          country: Country.ES,
          province: price.comunidad,
          avgRentPrice: price.valor,
        },
      })
      imported++
    } catch (error) {
      errors.push({
        source: 'INE',
        message: `Error importing ${price.comunidad}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      })
    }
  }

  return {
    success: errors.length === 0,
    recordsProcessed: prices.length,
    recordsImported: imported,
    errors,
    duration: Date.now() - startTime,
  }
}

function formatAddress(dir: CatastroProperty['dir']): string {
  const parts = [
    dir.tv ? `${dir.tv} ` : '',
    dir.nv || '',
    dir.pc1 ? ` ${dir.pc1}` : '',
    dir.pc2 ? `-${dir.pc2}` : '',
    dir.es ? `, ${dir.es}º` : '',
    dir.pt ? dir.pt : '',
    dir.pu ? `º ${dir.pu}` : '',
  ].filter(Boolean)
  return parts.join('')
}

function extractCity(loine: string): string {
  if (!loine) return 'Unknown'
  const parts = loine.split(',')
  return parts[parts.length - 1]?.trim() || 'Unknown'
}

function extractProvince(loine: string): string {
  if (!loine) return 'Unknown'
  const parts = loine.split(',')
  return parts.length > 1 ? parts[parts.length - 2]?.trim() : 'Unknown'
}

function extractMunicipality(loine: string): string {
  if (!loine) return 'Unknown'
  const parts = loine.split(',')
  return parts.length > 2 ? parts[parts.length - 3]?.trim() : extractCity(loine)
}

function mapPropertyType(ldt: string): PropertyType {
  const typeMap: Record<string, PropertyType> = {
    'V': PropertyType.RESIDENTIAL,
    'C': PropertyType.COMMERCIAL,
    'I': PropertyType.INDUSTRIAL,
    'T': PropertyType.LAND,
  }
  return typeMap[ldt[0]] || PropertyType.RESIDENTIAL
}

async function findOrCreateZone(name: string, level: string, country: Country) {
  let zone = await prisma.zone.findFirst({
    where: { name, level, country },
  })

  if (!zone) {
    zone = await prisma.zone.create({
      data: { name, level, country },
    })
  }

  return zone
}

export async function markPropertiesAsFund(propertyIds: string[], fundName: string): Promise<number> {
  const result = await prisma.property.updateMany({
    where: { id: { in: propertyIds } },
    data: {
      ownershipType: OwnershipType.FUND,
      fundName,
      updatedAt: new Date(),
    },
  })
  return result.count
}

export async function getPropertiesInBounds(
  north: number,
  south: number,
  east: number,
  west: number
) {
  return prisma.property.findMany({
    where: {
      latitude: { gte: south, lte: north },
      longitude: { gte: west, lte: east },
    },
    include: {
      rentalHistory: {
        orderBy: { date: 'desc' },
        take: 1,
      },
    },
  })
}

export async function closeConnection() {
  await prisma.$disconnect()
}
