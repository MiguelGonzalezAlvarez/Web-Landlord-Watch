"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPinIcon, ArrowLeftIcon, StarIcon, TrashIcon } from 'lucide-react'
import { getCombinedSampleData } from '@/lib/sample-data'
import { calculateZoneStats } from '@/lib/geo-utils'

interface StoredUser {
  name: string
  email: string
  role: string
  savedZones: string[]
}

function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem('landlord_user')
  return stored ? JSON.parse(stored) : null
}

export default function FavoritesPage() {
  const router = useRouter()
  const sampleData = getCombinedSampleData()
  
  const storedUser = getStoredUser()
  const [favoriteZones, setFavoriteZones] = useState<string[]>(storedUser?.savedZones || [])

  if (!storedUser) {
    if (typeof window !== 'undefined') {
      router.push('/auth/login')
    }
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Redirigiendo...</p>
      </div>
    )
  }

  const removeFavorite = (zoneName: string) => {
    const newFavorites = favoriteZones.filter(z => z !== zoneName)
    setFavoriteZones(newFavorites)
    
    const updatedUser = { ...storedUser, savedZones: newFavorites }
    localStorage.setItem('landlord_user', JSON.stringify(updatedUser))
  }

  const getZoneStats = (zoneName: string) => {
    return calculateZoneStats(sampleData, zoneName)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Volver al mapa
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold">Zonas Favoritas</h1>
              <p className="text-xs text-muted-foreground">
                {favoriteZones.length} zonas guardadas
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {favoriteZones.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-12 text-center">
              <StarIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-lg font-semibold mb-2">No tienes zonas favoritas</h2>
              <p className="text-muted-foreground mb-4">
                Guarda zonas desde el mapa para poder acceder rápidamente a ellas
              </p>
              <Button asChild>
                <Link href="/">Ir al mapa</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favoriteZones.map(zoneName => {
              const stats = getZoneStats(zoneName)
              return (
                <Card key={zoneName} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <MapPinIcon className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{zoneName}</CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removeFavorite(zoneName)}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardDescription>{stats.totalProperties} propiedades</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">% Fondos</p>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${
                            stats.fundPercentage > 50 ? 'text-red-500' : 
                            stats.fundPercentage > 30 ? 'text-yellow-500' : 'text-green-500'
                          }`}>
                            {stats.fundPercentage}%
                          </span>
                          {stats.fundPercentage > 50 && (
                            <Badge variant="destructive" className="text-xs">Alerta</Badge>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Alquiler medio</p>
                        <p className="font-bold">{stats.avgRent}€/mes</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full mt-4"
                      asChild
                    >
                      <Link href={`/?zone=${zoneName}`}>
                        Ver en mapa
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
