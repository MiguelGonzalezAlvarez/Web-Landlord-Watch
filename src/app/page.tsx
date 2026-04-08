"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { PropertyMap } from "@/components/map/property-map"
import { ZoneStatsPanel } from "@/components/map/zone-stats-panel"
import { NotificationPanel } from "@/components/notifications/notification-panel"
import { ToastContainer } from "@/components/notifications/toast-notification"
import { Dashboard } from "@/components/dashboard/dashboard"
import { UserNav } from "@/components/user-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Building2Icon, 
  TrendingUpIcon, 
  MapIcon, 
  AlertTriangleIcon,
  TrendingDownIcon,
  BarChart3Icon,
  StarIcon
} from "lucide-react"
import { getCombinedSampleData } from "@/lib/sample-data"
import { calculateZoneStats, clusterByCity } from "@/lib/geo-utils"
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences"
import { NotificationAlert } from "@/types/notifications"

export default function Home() {
  const { data: session } = useSession()
  const sampleData = getCombinedSampleData()
  const [selectedZone, setSelectedZone] = useState<string | null>(null)
  const [favoriteZones, setFavoriteZones] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    const stored = localStorage.getItem('favorites_zones')
    return stored ? JSON.parse(stored) : []
  })
  const isLoggedIn = !!session

  const {
    preferences,
    checkThresholds,
    dismissAlert,
    unreadCount,
  } = useNotificationPreferences()

  const allStats = useMemo(() => {
    const uniqueCities = [...new Set(sampleData.features.map(f => f.properties.city))]
    return uniqueCities.map(city => calculateZoneStats(sampleData, city))
  }, [sampleData])

  const [toastAlerts, setToastAlerts] = useState<NotificationAlert[]>([])
  const hasCheckedThresholds = useRef(false)

  useEffect(() => {
    if (hasCheckedThresholds.current || allStats.length === 0) return
    hasCheckedThresholds.current = true

    const newAlerts = checkThresholds(allStats)
    if (newAlerts.length > 0 && preferences.notificationsEnabled) {
      setToastAlerts(prev => [...prev, ...newAlerts])
    }
  }, [allStats, checkThresholds, preferences.notificationsEnabled])

  const handleDismissToast = (alertId: string) => {
    setToastAlerts(prev => prev.filter(a => a.id !== alertId))
    dismissAlert(alertId)
  }

  const handleViewZoneFromToast = (zoneName: string) => {
    setToastAlerts([])
    setSelectedZone(zoneName)
  }

  const clusters = useMemo(() => clusterByCity(sampleData), [sampleData])

  const selectedZoneStats = useMemo(() => {
    if (!selectedZone) return null
    return allStats.find(s => s.name === selectedZone) || null
  }, [selectedZone, allStats])

  const totalProperties = sampleData.features.length
  const fundOwned = sampleData.features.filter(f => f.properties.ownershipType === 'FUND').length
  const fundPercentage = Math.round((fundOwned / totalProperties) * 100)
  const avgRent = Math.round(
    sampleData.features
      .filter(f => f.properties.currentRent)
      .reduce((acc, f) => acc + (f.properties.currentRent || 0), 0) / 
    sampleData.features.filter(f => f.properties.currentRent).length
  )
  const totalVolume = sampleData.features
    .filter(f => f.properties.purchasePrice)
    .reduce((acc, f) => acc + (f.properties.purchasePrice || 0), 0)

  const zonesAbove50 = allStats.filter(s => s.fundPercentage > 50).length

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Building2Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">Landlord Watch</h1>
                <p className="text-xs text-muted-foreground">Monitoriza la inversión inmobiliaria</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                España + Portugal
              </Badge>
              {zonesAbove50 > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {zonesAbove50} zonas en alerta
                </Badge>
              )}
              {unreadCount > 0 && (
                <Badge variant="outline" className="text-xs bg-red-50 border-red-200 text-red-600">
                  {unreadCount} alertas sin leer
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (!isLoggedIn) {
                    window.location.href = '/auth/login'
                    return
                  }
                  if (selectedZone) {
                    const newFavorites = favoriteZones.includes(selectedZone) 
                      ? favoriteZones.filter(z => z !== selectedZone)
                      : [...favoriteZones, selectedZone]
                    setFavoriteZones(newFavorites)
                    localStorage.setItem('favorites_zones', JSON.stringify(newFavorites))
                  }
                }}
                className="ml-2"
              >
                <StarIcon className={`h-4 w-4 ${selectedZone && favoriteZones.includes(selectedZone) ? 'fill-yellow-400 text-yellow-400' : ''}`} />
              </Button>
              <UserNav />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total propiedades</CardTitle>
              <MapIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProperties}</div>
              <p className="text-xs text-muted-foreground">en base de datos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Propiedades de fondos</CardTitle>
              <Building2Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{fundOwned}</div>
              <p className="text-xs text-muted-foreground">{fundPercentage}% del total</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alquiler medio</CardTitle>
              <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgRent}€</div>
              <p className="text-xs text-muted-foreground">precio mensual</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Volumen compras</CardTitle>
              <TrendingDownIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalVolume >= 1000000 
                  ? `€${(totalVolume / 1000000).toFixed(1)}M` 
                  : `€${(totalVolume / 1000).toFixed(0)}K`}
              </div>
              <p className="text-xs text-muted-foreground">capital invertido</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="overflow-hidden">
            <CardHeader className="bg-muted/50 py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Mapa de propiedades</CardTitle>
                {selectedZone && (
                  <Badge variant="outline" className="text-xs">
                    Filtrado: {selectedZone}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[700px] w-full">
                <PropertyMap 
                  clusters={clusters}
                  onZoneSelect={setSelectedZone}
                  selectedZone={selectedZone}
                />
              </div>
            </CardContent>
          </Card>

            <div className="space-y-4">
            <NotificationPanel 
              zoneStats={allStats}
              onZoneSelect={setSelectedZone}
            />

            <ZoneStatsPanel 
              stats={selectedZoneStats}
              allStats={allStats}
              onSelectZone={setSelectedZone}
              selectedZone={selectedZone}
            />

            <Card>
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangleIcon className="h-4 w-4 text-orange-500" />
                  Zonas en alerta
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0 space-y-2">
                {allStats
                  .filter(s => s.fundPercentage > 50)
                  .sort((a, b) => b.fundPercentage - a.fundPercentage)
                  .map(zone => (
                    <button
                      key={zone.id}
                      onClick={() => setSelectedZone(zone.name)}
                      className="w-full flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm"
                    >
                      <span>{zone.name}</span>
                      <Badge variant="destructive" className="text-xs">
                        {zone.fundPercentage}%
                      </Badge>
                    </button>
                  ))}
                {allStats.filter(s => s.fundPercentage > 50).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No hay zonas con más del 50% de propiedades de fondos
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm">Resumen por ciudad</CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0 space-y-2">
                {clusters.map(cluster => (
                  <div 
                    key={cluster.city}
                    className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => setSelectedZone(cluster.city)}
                  >
                    <div>
                      <span className="font-medium">{cluster.city}</span>
                      <p className="text-xs text-muted-foreground">
                        {cluster.properties.length} propiedades
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium">{cluster.fundPercentage}% fondos</div>
                      <div className="text-xs text-muted-foreground">{cluster.avgRent}€/mes</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader className="bg-muted/50 py-3">
            <div className="flex items-center gap-2">
              <BarChart3Icon className="h-5 w-5" />
              <CardTitle className="text-base">Análisis de Mercado</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Dashboard />
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h2 className="font-semibold mb-2">Acerca de Landlord Watch</h2>
          <p className="text-sm text-muted-foreground">
            Esta aplicación permite visualizar geográficamente las zonas donde fondos de inversión 
            han comprado propiedades, correlacionando esta información con los precios del alquiler.
            Los datos mostrados son una demostración. En producción, se integrarán datos de las 
            siguientes fuentes abiertas:
          </p>
          <ul className="mt-2 text-sm text-muted-foreground list-disc list-inside space-y-1">
            <li><strong>España:</strong> Catastro WSICE, INE (Índice de Precios de Alquiler), Estadística Registral Inmobiliaria</li>
            <li><strong>Portugal:</strong> dados.gov.pt, INE Portugal</li>
          </ul>
        </div>
      </main>

      <footer className="border-t mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Landlord Watch — Datos de demostración. No constituyen información financiera real.</p>
          <p className="mt-1">Fuentes: Catastro ES, INE España, dados.gov.pt Portugal</p>
        </div>
      </footer>

      <ToastContainer 
        alerts={toastAlerts}
        onDismiss={handleDismissToast}
        onViewZone={handleViewZoneFromToast}
      />
    </div>
  )
}
