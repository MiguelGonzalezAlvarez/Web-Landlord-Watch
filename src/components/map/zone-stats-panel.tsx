"use client"

import { ZoneStats } from '@/types/geo'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2Icon, TrendingUpIcon, DollarSignIcon, PieChartIcon, AlertTriangleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ZoneStatsPanelProps {
  stats: ZoneStats | null
  allStats: ZoneStats[]
  onSelectZone: (zoneName: string | null) => void
  selectedZone: string | null
}

export function ZoneStatsPanel({ stats, allStats, onSelectZone, selectedZone }: ZoneStatsPanelProps) {
  if (!stats && allStats.length === 0) {
    return (
      <Card className="w-80">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <PieChartIcon className="h-4 w-4" />
            Estadísticas por zona
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Selecciona una zona en el mapa para ver sus estadísticas
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-80">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <PieChartIcon className="h-4 w-4" />
          Estadísticas por zona
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground">Seleccionar zona</label>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => onSelectZone(null)}
              className={cn(
                "px-2 py-1 text-xs rounded-md transition-colors",
                selectedZone === null 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              Todas
            </button>
            {allStats.map(zone => (
              <button
                key={zone.id}
                onClick={() => onSelectZone(zone.name)}
                className={cn(
                  "px-2 py-1 text-xs rounded-md transition-colors flex items-center gap-1",
                  selectedZone === zone.name 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                {zone.name}
                {zone.fundPercentage > 50 && (
                  <AlertTriangleIcon className="h-3 w-3 text-red-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        {stats && (
          <div className="space-y-3 pt-2 border-t">
            <h3 className="font-medium text-sm">{stats.name}</h3>
            
            <div className="grid grid-cols-2 gap-2">
              <StatCard
                icon={<Building2Icon className="h-4 w-4" />}
                label="Propiedades"
                value={stats.totalProperties}
                sublabel={`${stats.fundOwned} de fondos`}
              />
              <StatCard
                icon={<AlertTriangleIcon className="h-4 w-4 text-red-500" />}
                label="% Fondos"
                value={`${stats.fundPercentage}%`}
                highlight={stats.fundPercentage > 50}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <StatCard
                icon={<TrendingUpIcon className="h-4 w-4" />}
                label="Alquiler medio"
                value={`${stats.avgRent}€`}
                sublabel="/mes"
              />
              <StatCard
                icon={<DollarSignIcon className="h-4 w-4" />}
                label="Volumen compras"
                value={formatVolume(stats.totalPurchaseVolume)}
              />
            </div>

            <div className="pt-2 border-t">
              <div className="flex justify-between text-xs mb-1">
                <span>Distribución</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden flex bg-muted">
                {stats.fundPercentage > 0 && (
                  <div 
                    className="bg-red-500 h-full" 
                    style={{ width: `${stats.fundPercentage}%` }}
                  />
                )}
                {stats.privateOwned > 0 && (
                  <div 
                    className="bg-green-500 h-full" 
                    style={{ width: `${(stats.privateOwned / stats.totalProperties) * 100}%` }}
                  />
                )}
                {stats.unknownOwned > 0 && (
                  <div 
                    className="bg-gray-400 h-full" 
                    style={{ width: `${(stats.unknownOwned / stats.totalProperties) * 100}%` }}
                  />
                )}
              </div>
              <div className="flex gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Fondos ({stats.fundOwned})</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span>Privado ({stats.privateOwned})</span>
                </div>
                {stats.unknownOwned > 0 && (
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-gray-400" />
                    <span>Desconocido ({stats.unknownOwned})</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatCard({ 
  icon, 
  label, 
  value, 
  sublabel, 
  highlight 
}: { 
  icon: React.ReactNode
  label: string
  value: string | number
  sublabel?: string
  highlight?: boolean
}) {
  return (
    <div className="bg-muted/50 rounded-lg p-2">
      <div className="flex items-center gap-1 text-muted-foreground mb-1">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className={cn(
        "text-lg font-bold",
        highlight && "text-red-500"
      )}>
        {value}
      </div>
      {sublabel && (
        <div className="text-xs text-muted-foreground">{sublabel}</div>
      )}
    </div>
  )
}

function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `€${(volume / 1000000).toFixed(1)}M`
  }
  if (volume >= 1000) {
    return `€${(volume / 1000).toFixed(0)}K`
  }
  return `€${volume}`
}
