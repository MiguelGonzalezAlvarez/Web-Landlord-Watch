"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { RentTrendChart } from './rent-trend-chart'
import { CityComparisonChart } from './city-comparison-chart'
import { FundImpactChart } from './fund-impact-chart'
import { FundPenetrationChart } from './fund-penetration-chart'
import { 
  TrendingUpIcon, 
  TrendingDownIcon, 
  BarChart3Icon,
  LineChartIcon,
  MapPinIcon
} from 'lucide-react'
import { 
  getAllTrends, 
  CITY_STATS, 
  calculateCorrelation,
  RENTAL_TRENDS_2024,
  RENTAL_TRENDS_2025
} from '@/lib/trends-data'

export function Dashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState<'2024' | '2025' | 'all'>('all')
  const correlation = calculateCorrelation()

  const trendsData = selectedPeriod === 'all' 
    ? getAllTrends()
    : selectedPeriod === '2024' 
      ? RENTAL_TRENDS_2024 
      : RENTAL_TRENDS_2025

  const avgRentGrowth = CITY_STATS.reduce((acc, city) => acc + city.rentChange3Y, 0) / CITY_STATS.length
  const avgFundPenetration = CITY_STATS.reduce((acc, city) => acc + city.fundPenetration, 0) / CITY_STATS.length

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3Icon className="h-5 w-5" />
              Dashboard de Mercado
            </CardTitle>
            <CardDescription>
              Análisis de precios de alquiler y penetración de fondos
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant={selectedPeriod === '2024' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPeriod('2024')}
            >
              2024
            </Button>
            <Button 
              variant={selectedPeriod === '2025' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPeriod('2025')}
            >
              2025
            </Button>
            <Button 
              variant={selectedPeriod === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPeriod('all')}
            >
              Todo
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUpIcon className="h-4 w-4" />
              <span className="text-sm">Crecimiento medio 3Y</span>
            </div>
            <div className="text-2xl font-bold text-primary">
              +{avgRentGrowth.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">precios alquiler</p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <MapPinIcon className="h-4 w-4" />
              <span className="text-sm">Penetración media</span>
            </div>
            <div className={`text-2xl font-bold ${
              avgFundPenetration > 40 ? 'text-red-500' : 'text-yellow-500'
            }`}>
              {avgFundPenetration.toFixed(0)}%
            </div>
            <p className="text-xs text-muted-foreground">propiedades de fondos</p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingDownIcon className="h-4 w-4" />
              <span className="text-sm">Correlación</span>
            </div>
            <div className={`text-2xl font-bold ${
              correlation > 0.7 ? 'text-red-500' : correlation > 0.4 ? 'text-yellow-500' : 'text-green-500'
            }`}>
              {(correlation * 100).toFixed(0)}%
            </div>
            <p className="text-xs text-muted-foreground">fondos vs precios</p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <BarChart3Icon className="h-4 w-4" />
              <span className="text-sm">Ciudades analizadas</span>
            </div>
            <div className="text-2xl font-bold">
              {CITY_STATS.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {CITY_STATS.filter(c => c.country === 'ES').length} ES + {CITY_STATS.filter(c => c.country === 'PT').length} PT
            </p>
          </div>
        </div>

        <Tabs defaultValue="trends" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="trends" className="flex items-center gap-2">
              <LineChartIcon className="h-4 w-4" />
              Tendencias
            </TabsTrigger>
            <TabsTrigger value="cities" className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4" />
              Ciudades
            </TabsTrigger>
            <TabsTrigger value="funds" className="flex items-center gap-2">
              <BarChart3Icon className="h-4 w-4" />
              Fondos
            </TabsTrigger>
            <TabsTrigger value="impact" className="flex items-center gap-2">
              <TrendingUpIcon className="h-4 w-4" />
              Impacto
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trends" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Evolución precios alquiler (€/m²)</CardTitle>
                <CardDescription className="text-xs">
                  Comparativa España vs Portugal y principales ciudades
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RentTrendChart 
                  data={trendsData} 
                  showSpain 
                  showPortugal 
                  showCities={true}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cities" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Comparativa por ciudades</CardTitle>
                <CardDescription className="text-xs">
                  Alquiler medio mensual en euros
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CityComparisonChart data={CITY_STATS} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="funds" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Penetración de fondos por ciudad</CardTitle>
                <CardDescription className="text-xs">
                  Comparativa del número de propiedades owned by fondos vs privadas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FundPenetrationChart data={CITY_STATS} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="impact" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Correlación penetración de fondos vs crecimiento precios</CardTitle>
                <CardDescription className="text-xs">
                  Análisis de la relación entre la presencia de fondos y el aumento de precios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FundImpactChart correlation={correlation} />
                <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm">
                  <p className="font-medium mb-2">Interpretación del análisis:</p>
                  <p className="text-muted-foreground">
                    Los datos muestran una correlación del {(correlation * 100).toFixed(0)}% entre la penetración de fondos 
                    de inversión y el crecimiento de los precios de alquiler. Esto sugiere que las zonas con mayor 
                    presencia de fondos tienden a experimentar precios más altos, aunque esta relación puede 
                    estar influenciada por otros factores como la ubicación y el desarrollo económico de la zona.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
