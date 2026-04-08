import { PrismaClient, PropertyType, OwnershipType, Country } from '@prisma/client'

const prisma = new PrismaClient()

const SAMPLE_PROPERTIES = [
  {
    cadastralRef: 'ES28079000123456',
    country: Country.ES,
    address: 'Calle Gran Vía 28',
    city: 'Madrid',
    province: 'Madrid',
    municipality: 'Madrid',
    postalCode: '28013',
    latitude: 40.4168,
    longitude: -3.7028,
    propertyType: PropertyType.RESIDENTIAL,
    purchaseDate: new Date('2023-06-15'),
    purchasePrice: 2500000,
    currentRent: 4500,
    rentPerSqM: 18,
    ownershipType: OwnershipType.FUND,
    fundName: 'Blackstone Residential Fund',
    source: 'Catastro Demo',
  },
  {
    cadastralRef: 'ES28079000123457',
    country: Country.ES,
    address: 'Plaza Mayor 15',
    city: 'Madrid',
    province: 'Madrid',
    municipality: 'Madrid',
    postalCode: '28012',
    latitude: 40.4289,
    longitude: -3.6917,
    propertyType: PropertyType.RESIDENTIAL,
    purchaseDate: new Date('2020-03-10'),
    purchasePrice: 850000,
    currentRent: 1800,
    rentPerSqM: 12,
    ownershipType: OwnershipType.PRIVATE,
    fundName: null,
    source: 'Catastro Demo',
  },
  {
    cadastralRef: 'ES28079000123458',
    country: Country.ES,
    address: 'Calle Alcalá 55',
    city: 'Madrid',
    province: 'Madrid',
    municipality: 'Madrid',
    postalCode: '28014',
    latitude: 40.4347,
    longitude: -3.6889,
    propertyType: PropertyType.COMMERCIAL,
    purchaseDate: new Date('2022-11-20'),
    purchasePrice: 4200000,
    currentRent: 12000,
    rentPerSqM: 35,
    ownershipType: OwnershipType.FUND,
    fundName: 'Cerberus Capital Partners',
    source: 'Catastro Demo',
  },
  {
    cadastralRef: 'ES08019000123459',
    country: Country.ES,
    address: 'Passeig de Gràcia 78',
    city: 'Barcelona',
    province: 'Barcelona',
    municipality: 'Barcelona',
    postalCode: '08008',
    latitude: 41.3851,
    longitude: 2.1734,
    propertyType: PropertyType.RESIDENTIAL,
    purchaseDate: new Date('2023-02-28'),
    purchasePrice: 4200000,
    currentRent: 8500,
    rentPerSqM: 22,
    ownershipType: OwnershipType.FUND,
    fundName: 'Blackstone Residential Fund',
    source: 'Catastro Demo',
  },
  {
    cadastralRef: 'ES08019000123460',
    country: Country.ES,
    address: 'La Rambla 125',
    city: 'Barcelona',
    province: 'Barcelona',
    municipality: 'Barcelona',
    postalCode: '08002',
    latitude: 41.3900,
    longitude: 2.1620,
    propertyType: PropertyType.COMMERCIAL,
    purchaseDate: new Date('2022-08-15'),
    purchasePrice: 5800000,
    currentRent: 18000,
    rentPerSqM: 45,
    ownershipType: OwnershipType.FUND,
    fundName: 'Apollo Global Management',
    source: 'Catastro Demo',
  },
  {
    cadastralRef: 'PT11005000123461',
    country: Country.PT,
    address: 'Avenida da Liberdade 120',
    city: 'Lisboa',
    province: 'Lisboa',
    municipality: 'Lisboa',
    postalCode: '1250-146',
    latitude: 38.7223,
    longitude: -9.1393,
    propertyType: PropertyType.RESIDENTIAL,
    purchaseDate: new Date('2023-09-01'),
    purchasePrice: 3500000,
    currentRent: 7500,
    rentPerSqM: 20,
    ownershipType: OwnershipType.FUND,
    fundName: 'MG Capital Real Estate',
    source: 'Dados Abertos PT Demo',
  },
  {
    cadastralRef: 'PT11005000123462',
    country: Country.PT,
    address: 'Rua Augusta 45',
    city: 'Lisboa',
    province: 'Lisboa',
    municipality: 'Lisboa',
    postalCode: '1100-048',
    latitude: 38.7100,
    longitude: -9.1450,
    propertyType: PropertyType.COMMERCIAL,
    purchaseDate: new Date('2022-05-10'),
    purchasePrice: 6800000,
    currentRent: 22000,
    rentPerSqM: 55,
    ownershipType: OwnershipType.FUND,
    fundName: 'Starwood Capital Group',
    source: 'Dados Abertos PT Demo',
  },
  {
    cadastralRef: 'PT13075000123463',
    country: Country.PT,
    address: 'Avenida da Boavista 850',
    city: 'Porto',
    province: 'Porto',
    municipality: 'Porto',
    postalCode: '4100-123',
    latitude: 41.1579,
    longitude: -8.6291,
    propertyType: PropertyType.RESIDENTIAL,
    purchaseDate: new Date('2023-04-22'),
    purchasePrice: 2200000,
    currentRent: 4200,
    rentPerSqM: 14,
    ownershipType: OwnershipType.FUND,
    fundName: 'Norwegian Property Fund',
    source: 'Dados Abertos PT Demo',
  },
]

async function main() {
  console.log('Starting database seed...')

  console.log('Creating zones...')
  const zones = await Promise.all([
    prisma.zone.upsert({
      where: { id: 'madrid-centro' },
      update: {},
      create: {
        id: 'madrid-centro',
        name: 'Madrid Centro',
        level: 'district',
        country: Country.ES,
        province: 'Madrid',
        municipality: 'Madrid',
        totalProperties: 3,
        fundOwnedCount: 2,
        avgRentPrice: 7800,
        avgPurchasePrice: 2516666,
      },
    }),
    prisma.zone.upsert({
      where: { id: 'barcelona-centro' },
      update: {},
      create: {
        id: 'barcelona-centro',
        name: 'Barcelona Centro',
        level: 'district',
        country: Country.ES,
        province: 'Barcelona',
        municipality: 'Barcelona',
        totalProperties: 2,
        fundOwnedCount: 2,
        avgRentPrice: 13250,
        avgPurchasePrice: 5000000,
      },
    }),
    prisma.zone.upsert({
      where: { id: 'lisboa-centro' },
      update: {},
      create: {
        id: 'lisboa-centro',
        name: 'Lisboa Centro',
        level: 'district',
        country: Country.PT,
        province: 'Lisboa',
        municipality: 'Lisboa',
        totalProperties: 2,
        fundOwnedCount: 2,
        avgRentPrice: 14750,
        avgPurchasePrice: 5150000,
      },
    }),
    prisma.zone.upsert({
      where: { id: 'porto-centro' },
      update: {},
      create: {
        id: 'porto-centro',
        name: 'Porto Centro',
        level: 'district',
        country: Country.PT,
        province: 'Porto',
        municipality: 'Porto',
        totalProperties: 1,
        fundOwnedCount: 1,
        avgRentPrice: 4200,
        avgPurchasePrice: 2200000,
      },
    }),
  ])

  console.log('Creating properties...')
  for (const property of SAMPLE_PROPERTIES) {
    const zoneId = property.city === 'Madrid' ? 'madrid-centro' :
                   property.city === 'Barcelona' ? 'barcelona-centro' :
                   property.city === 'Lisboa' ? 'lisboa-centro' : 'porto-centro'

    await prisma.property.upsert({
      where: { cadastralRef: property.cadastralRef },
      update: property,
      create: {
        ...property,
        zoneId,
      },
    })
    console.log(`  Created property: ${property.address} (${property.city})`)
  }

  console.log('Creating data sources...')
  await prisma.dataSource.upsert({
    where: { id: 'catastro-es' },
    update: {},
    create: {
      id: 'catastro-es',
      name: 'Catastro WSICE',
      type: 'API',
      url: 'https://www.catastro.hacienda.gob.es/wsice/',
      status: 'active',
      recordCount: SAMPLE_PROPERTIES.filter(p => p.country === Country.ES).length,
    },
  })

  await prisma.dataSource.upsert({
    where: { id: 'dados-gov-pt' },
    update: {},
    create: {
      id: 'dados-gov-pt',
      name: 'Dados.gov.pt',
      type: 'API',
      url: 'https://dados.gov.pt/',
      status: 'active',
      recordCount: SAMPLE_PROPERTIES.filter(p => p.country === Country.PT).length,
    },
  })

  console.log('Seed completed successfully!')
  console.log(`  - ${zones.length} zones created`)
  console.log(`  - ${SAMPLE_PROPERTIES.length} properties created`)
  console.log(`  - 2 data sources created`)
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
