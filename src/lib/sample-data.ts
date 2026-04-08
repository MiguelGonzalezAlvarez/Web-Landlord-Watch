import { PropertyGeoJSON } from '@/types/geo'

export const SAMPLE_DATA_ES: PropertyGeoJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.7028, 40.4168] },
      properties: {
        id: "1",
        address: "Calle Gran Vía 28",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Blackstone Residential",
        purchasePrice: 2500000,
        currentRent: 4500,
        surfaceArea: 250,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6917, 40.4289] },
      properties: {
        id: "2",
        address: "Plaza Mayor 15",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 850000,
        currentRent: 1800,
        surfaceArea: 150,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6889, 40.4347] },
      properties: {
        id: "3",
        address: "Calle Alcalá 55",
        city: "Madrid",
        province: "Madrid",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Cerberus Capital",
        purchasePrice: 4200000,
        currentRent: 12000,
        surfaceArea: 340,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6780, 40.4230] },
      properties: {
        id: "4",
        address: "Paseo del Prado 12",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "UNKNOWN",
        fundName: null,
        purchasePrice: 650000,
        currentRent: 1400,
        surfaceArea: 95,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.7200, 40.4100] },
      properties: {
        id: "5",
        address: "Calle Bravo Murillo 180",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Azora Capital",
        purchasePrice: 1800000,
        currentRent: 2200,
        surfaceArea: 180,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.7500, 40.4500] },
      properties: {
        id: "6",
        address: "Avenida Hispanidad 25",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 320000,
        currentRent: 950,
        surfaceArea: 85,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6650, 40.4050] },
      properties: {
        id: "7",
        address: "Calle Serrano 85",
        city: "Madrid",
        province: "Madrid",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Blackstone Commercial",
        purchasePrice: 8500000,
        currentRent: 25000,
        surfaceArea: 720,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6850, 40.4150] },
      properties: {
        id: "8",
        address: "Plaza de España",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Vivenio REIT",
        purchasePrice: 3200000,
        currentRent: 5800,
        surfaceArea: 290,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.7050, 40.4380] },
      properties: {
        id: "9",
        address: "Calle Fuencarral 95",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 520000,
        currentRent: 1350,
        surfaceArea: 110,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-3.6800, 40.4050] },
      properties: {
        id: "10",
        address: "Calle Velázquez 120",
        city: "Madrid",
        province: "Madrid",
        propertyType: "RESIDENTIAL",
        ownershipType: "UNKNOWN",
        fundName: null,
        purchasePrice: 890000,
        currentRent: 1950,
        surfaceArea: 145,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1734, 41.3851] },
      properties: {
        id: "11",
        address: "Passeig de Gràcia 78",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Blackstone Residential",
        purchasePrice: 4200000,
        currentRent: 8500,
        surfaceArea: 380,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1620, 41.3900] },
      properties: {
        id: "12",
        address: "La Rambla 125",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Apollo Global",
        purchasePrice: 5800000,
        currentRent: 18000,
        surfaceArea: 400,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1550, 41.3800] },
      properties: {
        id: "13",
        address: "Carrer de Sardenya 45",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 380000,
        currentRent: 1100,
        surfaceArea: 75,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1850, 41.3950] },
      properties: {
        id: "14",
        address: "Avinguda Diagonal 450",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Warburg Pincus",
        purchasePrice: 12000000,
        currentRent: 35000,
        surfaceArea: 950,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1700, 41.4000] },
      properties: {
        id: "15",
        address: "Carrer de Aragó 250",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "RESIDENTIAL",
        ownershipType: "UNKNOWN",
        fundName: null,
        purchasePrice: 295000,
        currentRent: 890,
        surfaceArea: 65,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1500, 41.3750] },
      properties: {
        id: "16",
        address: "Carrer de Llacuna 12",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Azora Capital",
        purchasePrice: 2100000,
        currentRent: 3200,
        surfaceArea: 195,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1800, 41.3850] },
      properties: {
        id: "17",
        address: "Plaça de la Universitat",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 420000,
        currentRent: 1250,
        surfaceArea: 90,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.1650, 41.3780] },
      properties: {
        id: "18",
        address: "Carrer de Pelai 8",
        city: "Barcelona",
        province: "Barcelona",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Cerberus Capital",
        purchasePrice: 3500000,
        currentRent: 9500,
        surfaceArea: 260,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-0.3763, 39.4699] },
      properties: {
        id: "19",
        address: "Calle Colón 45",
        city: "Valencia",
        province: "Valencia",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Greystar",
        purchasePrice: 1800000,
        currentRent: 2800,
        surfaceArea: 165,
        source: "Catastro Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-0.3850, 39.4750] },
      properties: {
        id: "20",
        address: "Plaza del Ayuntamiento",
        city: "Valencia",
        province: "Valencia",
        propertyType: "COMMERCIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 950000,
        currentRent: 3200,
        surfaceArea: 180,
        source: "Catastro Demo"
      }
    }
  ]
}

export const SAMPLE_DATA_PT: PropertyGeoJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-9.1393, 38.7223] },
      properties: {
        id: "pt1",
        address: "Avenida da Liberdade 120",
        city: "Lisboa",
        province: "Lisboa",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "MG Capital",
        purchasePrice: 3500000,
        currentRent: 7500,
        surfaceArea: 375,
        source: "Dados Abertos PT Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-9.1450, 38.7100] },
      properties: {
        id: "pt2",
        address: "Rua Augusta 45",
        city: "Lisboa",
        province: "Lisboa",
        propertyType: "COMMERCIAL",
        ownershipType: "FUND",
        fundName: "Starwood Capital",
        purchasePrice: 6800000,
        currentRent: 22000,
        surfaceArea: 400,
        source: "Dados Abertos PT Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-8.6291, 41.1579] },
      properties: {
        id: "pt3",
        address: "Avenida da Boavista 850",
        city: "Porto",
        province: "Porto",
        propertyType: "RESIDENTIAL",
        ownershipType: "FUND",
        fundName: "Norwegian Property Fund",
        purchasePrice: 2200000,
        currentRent: 4200,
        surfaceArea: 300,
        source: "Dados Abertos PT Demo"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [-8.6150, 41.1500] },
      properties: {
        id: "pt4",
        address: "Rua das Flores 32",
        city: "Porto",
        province: "Porto",
        propertyType: "RESIDENTIAL",
        ownershipType: "PRIVATE",
        fundName: null,
        purchasePrice: 450000,
        currentRent: 1100,
        surfaceArea: 95,
        source: "Dados Abertos PT Demo"
      }
    }
  ]
}

export function getCombinedSampleData(): PropertyGeoJSON {
  return {
    type: "FeatureCollection",
    features: [...SAMPLE_DATA_ES.features, ...SAMPLE_DATA_PT.features]
  }
}
