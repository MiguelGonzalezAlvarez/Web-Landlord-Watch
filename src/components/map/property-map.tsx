"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { PropertyGeoJSON, MapFilters, CityCluster } from '@/types/geo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  MapIcon, 
  LayersIcon, 
  ZoomInIcon, 
  ZoomOutIcon, 
  LocateIcon,
  GridIcon,
  CircleIcon,
  FlameIcon,
  MapPinIcon,
  RefreshCwIcon
} from 'lucide-react'
import { getCombinedSampleData } from '@/lib/sample-data'

interface PropertyMapProps {
  clusters?: CityCluster[]
  onZoneSelect?: (zoneName: string | null) => void
  selectedZone?: string | null
  enableViewportLoading?: boolean
}

const OSM_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
const MAX_VIEWPORT_PROPERTIES = 500

interface ViewportBounds {
  north: number
  south: number
  east: number
  west: number
}

export function PropertyMap({ 
  clusters = [],
  onZoneSelect,
  selectedZone,
  enableViewportLoading = false 
}: PropertyMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<PropertyGeoJSON['features'][0] | null>(null)
  const [filters, setFilters] = useState<MapFilters>({
    country: 'ALL',
    ownershipType: 'ALL',
    propertyType: 'ALL',
    minRent: null,
    maxRent: null,
    zoneId: null,
    viewMode: 'points',
  })
  const [searchCity, setSearchCity] = useState('')
  const [viewportData, setViewportData] = useState<PropertyGeoJSON | null>(null)
  const [loadingViewport, setLoadingViewport] = useState(false)
  const [viewportBounds, setViewportBounds] = useState<ViewportBounds | null>(null)
  const [totalProperties, setTotalProperties] = useState(0)

  const sampleData = getCombinedSampleData()

  const filteredData = useCallback(() => {
    if (viewportData && enableViewportLoading) {
      let features = [...viewportData.features]
      
      if (filters.country !== 'ALL') {
        features = features.filter(f => {
          const lat = f.geometry.coordinates[1]
          return (filters.country === 'ES' && lat > 36) || (filters.country === 'PT' && lat <= 42 && lat > 36)
        })
      }
      
      if (filters.ownershipType !== 'ALL') {
        features = features.filter(f => f.properties.ownershipType === filters.ownershipType)
      }
      
      if (selectedZone) {
        features = features.filter(f => f.properties.city === selectedZone)
      }
      
      return { type: 'FeatureCollection' as const, features }
    }

    let features = [...sampleData.features]
    
    if (filters.country !== 'ALL') {
      features = features.filter(f => {
        const lat = f.geometry.coordinates[1]
        return (filters.country === 'ES' && lat > 36) || (filters.country === 'PT' && lat <= 42 && lat > 36)
      })
    }
    
    if (filters.ownershipType !== 'ALL') {
      features = features.filter(
        f => f.properties.ownershipType === filters.ownershipType
      )
    }
    
    if (selectedZone) {
      features = features.filter(
        f => f.properties.city === selectedZone
      )
    }
    
    return { type: 'FeatureCollection' as const, features }
  }, [sampleData, viewportData, filters, selectedZone, enableViewportLoading])

  const fetchViewportProperties = useCallback(async (bounds: ViewportBounds) => {
    if (!enableViewportLoading) return

    setLoadingViewport(true)
    try {
      const params = new URLSearchParams({
        north: String(bounds.north),
        south: String(bounds.south),
        east: String(bounds.east),
        west: String(bounds.west),
        limit: String(MAX_VIEWPORT_PROPERTIES),
      })

      const response = await fetch(`/api/properties?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setViewportData(data)
        setTotalProperties(data._meta?.total || data.features?.length || 0)
      }
    } catch (error) {
      console.error('Error fetching viewport properties:', error)
    } finally {
      setLoadingViewport(false)
    }
  }, [enableViewportLoading])

  const updateViewportBounds = useCallback(() => {
    if (!map.current || !enableViewportLoading) return

    const bounds = map.current.getBounds()
    const newBounds: ViewportBounds = {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    }

    if (!viewportBounds || 
        Math.abs(newBounds.north - viewportBounds.north) > 0.01 ||
        Math.abs(newBounds.south - viewportBounds.south) > 0.01) {
      setViewportBounds(newBounds)
      fetchViewportProperties(newBounds)
    }
  }, [enableViewportLoading, viewportBounds, fetchViewportProperties])

  const flyToCity = (cityName: string) => {
    if (!map.current) return
    const cityCoords: Record<string, [number, number]> = {
      madrid: [-3.7028, 40.4168],
      barcelona: [2.1734, 41.3851],
      valencia: [-0.3763, 39.4699],
      sevilla: [-5.9845, 37.3891],
      lisboa: [-9.1393, 38.7223],
      porto: [-8.6291, 41.1579],
      bilbao: [-2.9344, 43.3188],
      malaga: [-4.4214, 36.7213],
    }
    const coords = cityCoords[cityName.toLowerCase()]
    if (coords) {
      map.current.flyTo({
        center: coords,
        zoom: 13,
        duration: 1500,
      })
    }
  }

  useEffect(() => {
    if (map.current || !mapContainer.current) return

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: OSM_STYLE,
      center: [-3.7, 40.4],
      zoom: 5,
    })

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.current.on('load', () => {
      if (!map.current) return

      map.current.addSource('properties', {
        type: 'geojson',
        data: filteredData(),
      })

      map.current.addSource('heatmap', {
        type: 'geojson',
        data: filteredData(),
      })

      if (clusters.length > 0) {
        map.current.addSource('zones', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: clusters.map(c => ({
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: c.coordinates,
              },
              properties: {
                id: c.city.toLowerCase().replace(/\s+/g, '-'),
                name: c.city,
                fundPercentage: c.fundPercentage,
                totalProperties: c.properties.length,
                avgRent: c.avgRent,
              },
            })),
          },
        })
      }

      map.current.addLayer({
        id: 'heatmap-layer',
        type: 'heatmap',
        source: 'heatmap',
        maxzoom: 15,
        paint: {
          'heatmap-weight': [
            'case',
            ['==', ['get', 'ownershipType'], 'FUND'], 2,
            1
          ],
          'heatmap-intensity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0, 1,
            15, 3
          ],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(0,0,0,0)',
            0.1, 'rgba(103,58,183,0.3)',
            0.3, 'rgba(33,150,243,0.5)',
            0.5, 'rgba(76,175,80,0.7)',
            0.7, 'rgba(255,193,7,0.8)',
            1, 'rgba(244,67,54,1)'
          ],
          'heatmap-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0, 2,
            15, 20
          ],
          'heatmap-opacity': 0.8,
        },
        layout: {
          visibility: 'none',
        },
      })

      if (clusters.length > 0) {
        map.current.addLayer({
          id: 'zones-circles',
          type: 'circle',
          source: 'zones',
          paint: {
            'circle-color': [
              'interpolate',
              ['linear'],
              ['get', 'fundPercentage'],
              0, '#22c55e',
              50, '#f59e0b',
              100, '#dc2626'
            ],
            'circle-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              4, ['get', 'totalProperties'],
              10, ['*', ['get', 'totalProperties'], 2],
            ],
            'circle-opacity': 0.6,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#fff',
          },
          layout: {
            visibility: 'none',
          },
        })

        map.current.addLayer({
          id: 'zones-labels',
          type: 'symbol',
          source: 'zones',
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-anchor': 'center',
            visibility: 'none',
          },
          paint: {
            'text-color': '#1f2937',
            'text-halo-color': '#fff',
            'text-halo-width': 2,
          },
          minzoom: 6,
        })

        map.current.on('click', 'zones-circles', (e) => {
          if (e.features && e.features[0]) {
            const zoneName = e.features[0].properties?.name
            if (zoneName && onZoneSelect) {
              onZoneSelect(zoneName)
              flyToCity(zoneName)
            }
          }
        })

        map.current.on('mouseenter', 'zones-circles', () => {
          if (map.current) map.current.getCanvas().style.cursor = 'pointer'
        })

        map.current.on('mouseleave', 'zones-circles', () => {
          if (map.current) map.current.getCanvas().style.cursor = ''
        })
      }

      map.current.addLayer({
        id: 'properties-circles',
        type: 'circle',
        source: 'properties',
        paint: {
          'circle-color': [
            'match',
            ['get', 'ownershipType'],
            'FUND', '#dc2626',
            'PRIVATE', '#22c55e',
            '#94a3b8'
          ],
          'circle-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            10, 5,
            15, 12
          ],
          'circle-opacity': 0.85,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#fff',
        },
      })

      map.current.addLayer({
        id: 'properties-labels',
        type: 'symbol',
        source: 'properties',
        layout: {
          'text-field': ['get', 'city'],
          'text-size': 11,
          'text-anchor': 'top',
          'text-offset': [0, 1],
        },
        paint: {
          'text-halo-color': '#fff',
          'text-halo-width': 2,
        },
        minzoom: 12,
      })

      map.current.on('click', 'properties-circles', (e) => {
        if (e.features && e.features[0]) {
          const feature = e.features[0] as unknown as PropertyGeoJSON['features'][0]
          setSelectedProperty(feature)
        }
      })

      map.current.on('mouseenter', 'properties-circles', () => {
        if (map.current) map.current.getCanvas().style.cursor = 'pointer'
      })

      map.current.on('mouseleave', 'properties-circles', () => {
        if (map.current) map.current.getCanvas().style.cursor = ''
      })

      if (enableViewportLoading) {
        map.current.on('moveend', updateViewportBounds)
        updateViewportBounds()
      }

      setLoaded(true)
    })

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [clusters, onZoneSelect, enableViewportLoading, filteredData, updateViewportBounds])

  useEffect(() => {
    if (!map.current || !loaded) return

    const data = filteredData()
    
    const propertiesSource = map.current.getSource('properties') as maplibregl.GeoJSONSource
    const heatmapSource = map.current.getSource('heatmap') as maplibregl.GeoJSONSource
    
    if (propertiesSource) {
      propertiesSource.setData(data)
    }
    if (heatmapSource) {
      heatmapSource.setData(data)
    }
  }, [filteredData, loaded])

  useEffect(() => {
    if (!map.current || !loaded) return

    const visibility = filters.viewMode === 'points' ? 'visible' : 'none'
    const heatmapVisibility = filters.viewMode === 'heatmap' ? 'visible' : 'none'
    const zonesVisibility = filters.viewMode === 'zones' ? 'visible' : 'none'

    if (map.current.getLayer('properties-circles')) {
      map.current.setLayoutProperty('properties-circles', 'visibility', visibility)
    }
    if (map.current.getLayer('properties-labels')) {
      map.current.setLayoutProperty('properties-labels', 'visibility', visibility)
    }
    if (map.current.getLayer('heatmap-layer')) {
      map.current.setLayoutProperty('heatmap-layer', 'visibility', heatmapVisibility)
    }
    if (map.current.getLayer('zones-circles')) {
      map.current.setLayoutProperty('zones-circles', 'visibility', zonesVisibility)
    }
    if (map.current.getLayer('zones-labels')) {
      map.current.setLayoutProperty('zones-labels', 'visibility', zonesVisibility)
    }
  }, [filters.viewMode, loaded])

  const handleZoom = (direction: 'in' | 'out') => {
    if (!map.current) return
    const currentZoom = map.current.getZoom()
    map.current.zoomTo(direction === 'in' ? currentZoom + 1 : currentZoom - 1, { duration: 300 })
  }

  const handleLocate = () => {
    if (!map.current) return
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          map.current?.flyTo({
            center: [position.coords.longitude, position.coords.latitude],
            zoom: 14,
          })
        },
        () => {
          console.error('Geolocation error')
        }
      )
    }
  }

  const handleSearch = () => {
    if (!searchCity.trim()) return
    flyToCity(searchCity)
  }

  const currentData = filteredData()
  const fundCount = currentData.features.filter(f => f.properties.ownershipType === 'FUND').length
  const privateCount = currentData.features.filter(f => f.properties.ownershipType === 'PRIVATE').length

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full min-h-[500px]" />
      
      <div className="absolute top-4 right-4 z-10">
        <Card className="w-48 shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Propiedades:</span>
              </div>
              {loadingViewport ? (
                <RefreshCwIcon className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <span className="font-medium">{currentData.features.length}</span>
              )}
            </div>
            {enableViewportLoading && totalProperties > currentData.features.length && (
              <p className="text-xs text-muted-foreground mt-1">
                +{totalProperties - currentData.features.length} más al hacer zoom
              </p>
            )}
            <div className="flex items-center gap-2 text-xs mt-1 text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {fundCount} fondos
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {privateCount} privado
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <Card className="w-64 shadow-lg">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MapIcon className="h-4 w-4" />
              Buscar zona
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-2">
            <Input
              placeholder="Ciudad (Madrid, Barcelona...)"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="text-sm"
            />
            <Button onClick={handleSearch} size="sm" className="w-full">
              Buscar
            </Button>
          </CardContent>
        </Card>

        <Card className="w-64 shadow-lg">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <LayersIcon className="h-4 w-4" />
              Modo visualización
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-2">
            <div className="flex gap-1">
              <Button
                variant={filters.viewMode === 'points' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setFilters(f => ({ ...f, viewMode: 'points' }))}
              >
                <CircleIcon className="h-3 w-3 mr-1" />
                Puntos
              </Button>
              <Button
                variant={filters.viewMode === 'heatmap' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setFilters(f => ({ ...f, viewMode: 'heatmap' }))}
              >
                <FlameIcon className="h-3 w-3 mr-1" />
                Heatmap
              </Button>
              <Button
                variant={filters.viewMode === 'zones' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setFilters(f => ({ ...f, viewMode: 'zones' }))}
              >
                <GridIcon className="h-3 w-3 mr-1" />
                Zonas
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="w-64 shadow-lg">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm">Filtros</CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Tipo de propietario</label>
              <div className="flex flex-wrap gap-1 mt-1">
                {(['ALL', 'FUND', 'PRIVATE', 'UNKNOWN'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={filters.ownershipType === type ? 'default' : 'outline'}
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => setFilters(f => ({ ...f, ownershipType: type }))}
                  >
                    {type === 'ALL' ? 'Todos' : type === 'FUND' ? 'Fondos' : type === 'PRIVATE' ? 'Privado' : '?'}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">País</label>
              <div className="flex gap-1 mt-1">
                {(['ALL', 'ES', 'PT'] as const).map((country) => (
                  <Button
                    key={country}
                    variant={filters.country === country ? 'default' : 'outline'}
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => setFilters(f => ({ ...f, country }))}
                  >
                    {country === 'ALL' ? 'Todos' : country === 'ES' ? 'ES' : 'PT'}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="w-64 shadow-lg">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs">Leyenda</CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0">
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>Fondo de inversión</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>Propietario privado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400" />
                <span>Desconocido</span>
              </div>
              <div className="mt-2 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
                  <span>% Fondos por zona</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-4 left-4 z-10">
        <div className="flex flex-col gap-1">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => handleZoom('in')}
            className="bg-white shadow"
          >
            <ZoomInIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => handleZoom('out')}
            className="bg-white shadow"
          >
            <ZoomOutIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleLocate}
            className="bg-white shadow"
          >
            <LocateIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedProperty && (
        <Card className="absolute top-4 right-4 z-10 w-80 shadow-lg">
          <CardHeader className="p-3 pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-sm">{selectedProperty.properties.address}</CardTitle>
                <p className="text-xs text-muted-foreground">{selectedProperty.properties.province}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setSelectedProperty(null)}
              >
                ×
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Ciudad:</span>
              <span className="font-medium">{selectedProperty.properties.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Tipo:</span>
              <Badge variant={
                selectedProperty.properties.ownershipType === 'FUND' ? 'destructive' :
                selectedProperty.properties.ownershipType === 'PRIVATE' ? 'default' : 'secondary'
              }>
                {selectedProperty.properties.ownershipType}
              </Badge>
            </div>
            {selectedProperty.properties.fundName && (
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">Fondo:</span>
                <span className="text-xs bg-muted px-2 py-1 rounded">
                  {selectedProperty.properties.fundName}
                </span>
              </div>
            )}
            {selectedProperty.properties.currentRent && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Alquiler:</span>
                <span className="font-medium text-primary">
                  {selectedProperty.properties.currentRent} €/mes
                </span>
              </div>
            )}
            {selectedProperty.properties.purchasePrice && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Precio compra:</span>
                <span>
                  {selectedProperty.properties.purchasePrice.toLocaleString()} €
                </span>
              </div>
            )}
            {selectedProperty.properties.surfaceArea && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Superficie:</span>
                <span>{selectedProperty.properties.surfaceArea} m²</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <span className="text-sm text-muted-foreground">Cargando mapa...</span>
          </div>
        </div>
      )}
    </div>
  )
}
