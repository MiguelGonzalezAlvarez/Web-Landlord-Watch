"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  BellIcon, 
  TrashIcon, 
  PlusIcon,
  SettingsIcon,
  AlertTriangleIcon,
  XIcon,
} from 'lucide-react'
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences'
import { ZoneStats } from '@/types/geo'
import { cn } from '@/lib/utils'

interface NotificationPanelProps {
  zoneStats: ZoneStats[]
  onZoneSelect: (zoneName: string) => void
}

export function NotificationPanel({ zoneStats, onZoneSelect }: NotificationPanelProps) {
  const {
    preferences,
    addThreshold,
    removeThreshold,
    updateThreshold,
    markAlertRead,
    dismissAlert,
    clearAllAlerts,
    setGlobalThreshold,
    toggleNotifications,
    unreadCount,
  } = useNotificationPreferences()

  const [showSettings, setShowSettings] = useState(false)
  const [newZoneThreshold, setNewZoneThreshold] = useState('')
  const [selectedZoneForThreshold, setSelectedZoneForThreshold] = useState('')

  const monitoredZones = preferences.thresholds.filter(t => t.enabled)
  const zonesWithoutThresholds = zoneStats
    .map(z => z.name)
    .filter(name => !preferences.thresholds.some(t => t.zoneName === name))

  const handleAddZoneThreshold = () => {
    if (selectedZoneForThreshold && newZoneThreshold) {
      const threshold = parseInt(newZoneThreshold, 10)
      if (threshold > 0 && threshold <= 100) {
        addThreshold(selectedZoneForThreshold, threshold)
        setNewZoneThreshold('')
        setSelectedZoneForThreshold('')
      }
    }
  }

  return (
    <Card className="w-80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <BellIcon className="h-4 w-4" />
            Alertas
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-1">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            className="h-7 w-7 p-0"
          >
            <SettingsIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {showSettings ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Notificaciones activas</span>
              <Button
                variant={preferences.notificationsEnabled ? 'default' : 'outline'}
                size="sm"
                onClick={toggleNotifications}
                className="h-6 text-xs"
              >
                {preferences.notificationsEnabled ? 'ON' : 'OFF'}
              </Button>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Umbral global (%)
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={preferences.globalThreshold}
                  onChange={(e) => setGlobalThreshold(parseInt(e.target.value, 10) || 50)}
                  className="h-8 text-xs"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Alerta cuando una zona supere este %
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">
                Añadir umbral por zona
              </label>
              <div className="flex gap-1">
                <select
                  value={selectedZoneForThreshold}
                  onChange={(e) => setSelectedZoneForThreshold(e.target.value)}
                  className="flex-1 h-8 px-2 text-xs border rounded bg-background"
                >
                  <option value="">Seleccionar zona...</option>
                  {zonesWithoutThresholds.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  placeholder="%"
                  value={newZoneThreshold}
                  onChange={(e) => setNewZoneThreshold(e.target.value)}
                  className="w-16 h-8 text-xs"
                />
                <Button
                  size="sm"
                  onClick={handleAddZoneThreshold}
                  disabled={!selectedZoneForThreshold || !newZoneThreshold}
                  className="h-8 px-2"
                >
                  <PlusIcon className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {monitoredZones.length > 0 && (
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Zonas monitorizadas ({monitoredZones.length})
                </label>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {monitoredZones.map(threshold => (
                    <div
                      key={threshold.id}
                      className="flex items-center justify-between text-xs bg-muted/50 px-2 py-1 rounded"
                    >
                      <span>{threshold.zoneName}: {threshold.fundPercentageThreshold}%</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateThreshold(threshold.id, { enabled: false })}
                          className="h-5 w-5 p-0"
                        >
                          <XIcon className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeThreshold(threshold.id)}
                          className="h-5 w-5 p-0 text-red-500"
                        >
                          <TrashIcon className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {preferences.alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay alertas activas
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {preferences.alerts.slice(0, 10).map(alert => (
                  <div
                    key={alert.id}
                    className={cn(
                      "p-2 rounded-lg border transition-colors",
                      alert.read 
                        ? "bg-muted/30 border-muted" 
                        : "bg-red-50 border-red-200"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-1">
                          <AlertTriangleIcon className="h-3 w-3 text-red-500" />
                          <button
                            onClick={() => {
                              markAlertRead(alert.id)
                              onZoneSelect(alert.zoneName)
                            }}
                            className="text-sm font-medium hover:underline"
                          >
                            {alert.zoneName}
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {alert.currentPercentage}% de fondos 
                          (umbral: {alert.threshold}%)
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatRelativeTime(alert.triggeredAt)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => dismissAlert(alert.id)}
                        className="h-6 w-6 p-0"
                      >
                        <XIcon className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                {preferences.alerts.length > 10 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{preferences.alerts.length - 10} más
                  </p>
                )}
              </div>
            )}
            
            {preferences.alerts.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearAllAlerts}
                className="w-full text-xs"
              >
                <TrashIcon className="h-3 w-3 mr-1" />
                Limpiar alertas
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Hace un momento'
  if (diffMins < 60) return `Hace ${diffMins}m`
  if (diffHours < 24) return `Hace ${diffHours}h`
  return `Hace ${diffDays}d`
}
