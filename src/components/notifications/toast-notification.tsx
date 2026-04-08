"use client"

import { useEffect, useState } from 'react'
import { NotificationAlert } from '@/types/notifications'
import { Button } from '@/components/ui/button'
import { AlertTriangleIcon, XIcon, MapPinIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastNotificationProps {
  alert: NotificationAlert
  onDismiss: () => void
  onViewZone: () => void
  autoCloseMs?: number
}

export function ToastNotification({ 
  alert, 
  onDismiss, 
  onViewZone,
  autoCloseMs = 8000 
}: ToastNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    const appearTimer = setTimeout(() => setIsVisible(true), 50)
    
    const startTime = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, 100 - (elapsed / autoCloseMs) * 100)
      setProgress(remaining)
    }, 50)

    const closeTimer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onDismiss, 300)
    }, autoCloseMs)

    return () => {
      clearTimeout(appearTimer)
      clearTimeout(closeTimer)
      clearInterval(interval)
    }
  }, [autoCloseMs, onDismiss])

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 z-50 transition-all duration-300 ease-out",
        isVisible 
          ? "translate-x-0 opacity-100" 
          : "translate-x-full opacity-0"
      )}
    >
      <div className="bg-white border border-red-200 rounded-lg shadow-xl overflow-hidden w-80">
        <div 
          className="absolute bottom-0 left-0 h-1 bg-red-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
        
        <div className="p-3">
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangleIcon className="h-4 w-4 text-red-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">
                Alerta: {alert.zoneName}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {alert.currentPercentage}% de propiedades de fondos
                {alert.threshold !== 50 && ` (umbral: ${alert.threshold}%)`}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsVisible(false)
                setTimeout(onDismiss, 300)
              }}
              className="flex-shrink-0 h-6 w-6 p-0"
            >
              <XIcon className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsVisible(false)
                setTimeout(onDismiss, 300)
              }}
              className="flex-1 h-7 text-xs"
            >
              Cerrar
            </Button>
            <Button
              size="sm"
              onClick={onViewZone}
              className="flex-1 h-7 text-xs bg-red-600 hover:bg-red-700"
            >
              <MapPinIcon className="h-3 w-3 mr-1" />
              Ver zona
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

interface ToastContainerProps {
  alerts: NotificationAlert[]
  onDismiss: (alertId: string) => void
  onViewZone: (zoneName: string) => void
  maxVisible?: number
}

export function ToastContainer({ 
  alerts, 
  onDismiss, 
  onViewZone,
  maxVisible = 3 
}: ToastContainerProps) {
  const visibleAlerts = alerts.slice(0, maxVisible)

  return (
    <>
      {visibleAlerts.map((alert, index) => (
        <div
          key={alert.id}
          style={{ 
            transform: `translateY(-${index * 8}px)`,
            marginBottom: '-8px'
          }}
        >
          <ToastNotification
            alert={alert}
            onDismiss={() => onDismiss(alert.id)}
            onViewZone={() => onViewZone(alert.zoneName)}
          />
        </div>
      ))}
    </>
  )
}
