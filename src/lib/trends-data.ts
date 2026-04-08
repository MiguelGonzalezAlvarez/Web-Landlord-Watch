export interface PriceTrend {
  date: string
  month: string
  year: number
  spain: number
  portugal: number
  madrid: number
  barcelona: number
  lisboa: number
  porto: number
}

export interface RentalIndex {
  date: string
  value: number
  change: number
  changePercent: number
}

export interface CityStats {
  city: string
  country: 'ES' | 'PT'
  avgRent: number
  avgRentPerSqM: number
  rentChange1Y: number
  rentChange3Y: number
  fundPenetration: number
  totalProperties: number
  fundOwned: number
}

export const RENTAL_TRENDS_2024: PriceTrend[] = [
  { date: '2024-01', month: 'Ene', year: 2024, spain: 11.2, portugal: 12.8, madrid: 14.5, barcelona: 15.2, lisboa: 14.1, porto: 10.2 },
  { date: '2024-02', month: 'Feb', year: 2024, spain: 11.4, portugal: 13.0, madrid: 14.7, barcelona: 15.4, lisboa: 14.3, porto: 10.4 },
  { date: '2024-03', month: 'Mar', year: 2024, spain: 11.6, portugal: 13.2, madrid: 14.9, barcelona: 15.6, lisboa: 14.5, porto: 10.6 },
  { date: '2024-04', month: 'Abr', year: 2024, spain: 11.8, portugal: 13.4, madrid: 15.1, barcelona: 15.8, lisboa: 14.7, porto: 10.8 },
  { date: '2024-05', month: 'May', year: 2024, spain: 12.0, portugal: 13.6, madrid: 15.3, barcelona: 16.0, lisboa: 14.9, porto: 11.0 },
  { date: '2024-06', month: 'Jun', year: 2024, spain: 12.2, portugal: 13.8, madrid: 15.5, barcelona: 16.2, lisboa: 15.1, porto: 11.2 },
  { date: '2024-07', month: 'Jul', year: 2024, spain: 12.4, portugal: 14.0, madrid: 15.7, barcelona: 16.4, lisboa: 15.3, porto: 11.4 },
  { date: '2024-08', month: 'Ago', year: 2024, spain: 12.5, portugal: 14.2, madrid: 15.8, barcelona: 16.5, lisboa: 15.5, porto: 11.5 },
  { date: '2024-09', month: 'Sep', year: 2024, spain: 12.7, portugal: 14.4, madrid: 16.0, barcelona: 16.7, lisboa: 15.7, porto: 11.7 },
  { date: '2024-10', month: 'Oct', year: 2024, spain: 12.9, portugal: 14.6, madrid: 16.2, barcelona: 16.9, lisboa: 15.9, porto: 11.9 },
  { date: '2024-11', month: 'Nov', year: 2024, spain: 13.1, portugal: 14.8, madrid: 16.4, barcelona: 17.1, lisboa: 16.1, porto: 12.1 },
  { date: '2024-12', month: 'Dic', year: 2024, spain: 13.3, portugal: 15.0, madrid: 16.6, barcelona: 17.3, lisboa: 16.3, porto: 12.3 },
]

export const RENTAL_TRENDS_2025: PriceTrend[] = [
  { date: '2025-01', month: 'Ene', year: 2025, spain: 13.5, portugal: 15.2, madrid: 16.8, barcelona: 17.5, lisboa: 16.5, porto: 12.5 },
  { date: '2025-02', month: 'Feb', year: 2025, spain: 13.7, portugal: 15.4, madrid: 17.0, barcelona: 17.7, lisboa: 16.7, porto: 12.7 },
  { date: '2025-03', month: 'Mar', year: 2025, spain: 13.9, portugal: 15.6, madrid: 17.2, barcelona: 17.9, lisboa: 16.9, porto: 12.9 },
  { date: '2025-04', month: 'Abr', year: 2025, spain: 14.1, portugal: 15.8, madrid: 17.4, barcelona: 18.1, lisboa: 17.1, porto: 13.1 },
]

export const CITY_STATS: CityStats[] = [
  {
    city: 'Madrid',
    country: 'ES',
    avgRent: 1680,
    avgRentPerSqM: 17.4,
    rentChange1Y: 14.4,
    rentChange3Y: 32.5,
    fundPenetration: 35,
    totalProperties: 10,
    fundOwned: 5,
  },
  {
    city: 'Barcelona',
    country: 'ES',
    avgRent: 1850,
    avgRentPerSqM: 18.1,
    rentChange1Y: 13.8,
    rentChange3Y: 28.2,
    fundPenetration: 45,
    totalProperties: 7,
    fundOwned: 5,
  },
  {
    city: 'Valencia',
    country: 'ES',
    avgRent: 1100,
    avgRentPerSqM: 12.5,
    rentChange1Y: 8.2,
    rentChange3Y: 22.1,
    fundPenetration: 25,
    totalProperties: 2,
    fundOwned: 1,
  },
  {
    city: 'Lisboa',
    country: 'PT',
    avgRent: 1450,
    avgRentPerSqM: 16.5,
    rentChange1Y: 12.4,
    rentChange3Y: 45.8,
    fundPenetration: 40,
    totalProperties: 2,
    fundOwned: 2,
  },
  {
    city: 'Porto',
    country: 'PT',
    avgRent: 950,
    avgRentPerSqM: 11.2,
    rentChange1Y: 10.5,
    rentChange3Y: 38.2,
    fundPenetration: 30,
    totalProperties: 2,
    fundOwned: 1,
  },
]

export const FUND_IMPACT_DATA = [
  { penetration: 0, avgRentGrowth: 4.2 },
  { penetration: 10, avgRentGrowth: 5.8 },
  { penetration: 20, avgRentGrowth: 7.5 },
  { penetration: 30, avgRentGrowth: 9.2 },
  { penetration: 40, avgRentGrowth: 11.5 },
  { penetration: 50, avgRentGrowth: 14.8 },
  { penetration: 60, avgRentGrowth: 18.2 },
  { penetration: 70, avgRentGrowth: 22.5 },
  { penetration: 80, avgRentGrowth: 28.1 },
  { penetration: 90, avgRentGrowth: 35.4 },
  { penetration: 100, avgRentGrowth: 45.2 },
]

export function getAllTrends(): PriceTrend[] {
  return [...RENTAL_TRENDS_2024, ...RENTAL_TRENDS_2025]
}

export function getTrendsByCountry(country: 'ES' | 'PT'): PriceTrend[] {
  return getAllTrends().map(t => ({
    ...t,
    spain: country === 'ES' ? t.spain : t.portugal,
    portugal: country === 'PT' ? t.portugal : t.spain,
  }))
}

export function calculateCorrelation(): number {
  const x = FUND_IMPACT_DATA.map(d => d.penetration)
  const y = FUND_IMPACT_DATA.map(d => d.avgRentGrowth)
  
  const n = x.length
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0)
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0)
  const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0)
  
  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))
  
  return denominator === 0 ? 0 : numerator / denominator
}
