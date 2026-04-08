"use client"

import { useState, useEffect, useCallback } from 'react'
import { NotificationPreferences, NotificationThreshold, NotificationAlert, DEFAULT_NOTIFICATION_PREFERENCES } from '@/types/notifications'
import { ZoneStats } from '@/types/geo'

const STORAGE_KEY = 'landlord_watch_notifications'

function loadFromStorage(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATION_PREFERENCES
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return { ...DEFAULT_NOTIFICATION_PREFERENCES, ...JSON.parse(stored) }
    }
  } catch (e) {
    console.error('Error loading notification preferences:', e)
  }
  return DEFAULT_NOTIFICATION_PREFERENCES
}

function saveToStorage(prefs: NotificationPreferences) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch (e) {
    console.error('Error saving notification preferences:', e)
  }
}

interface UseNotificationPreferencesReturn {
  preferences: NotificationPreferences
  addThreshold: (zoneName: string, threshold: number) => void
  removeThreshold: (thresholdId: string) => void
  updateThreshold: (thresholdId: string, updates: Partial<NotificationThreshold>) => void
  checkThresholds: (zoneStats: ZoneStats[]) => NotificationAlert[]
  markAlertRead: (alertId: string) => void
  dismissAlert: (alertId: string) => void
  clearAllAlerts: () => void
  setGlobalThreshold: (threshold: number) => void
  toggleNotifications: () => void
  toggleSound: () => void
  unreadCount: number
}

export function useNotificationPreferences(): UseNotificationPreferencesReturn {
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_NOTIFICATION_PREFERENCES)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setPreferences(loadFromStorage())
    setIsHydrated(true)
  }, [])

  const updatePreferences = useCallback((updater: (prev: NotificationPreferences) => NotificationPreferences) => {
    setPreferences(prev => {
      const next = updater(prev)
      saveToStorage(next)
      return next
    })
  }, [])

  const addThreshold = useCallback((zoneName: string, threshold: number) => {
    updatePreferences(prev => {
      if (prev.thresholds.some(t => t.zoneName === zoneName)) {
        return prev
      }
      const newThreshold: NotificationThreshold = {
        id: `threshold_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        zoneName,
        fundPercentageThreshold: threshold,
        enabled: true,
        createdAt: new Date().toISOString(),
      }
      return {
        ...prev,
        thresholds: [...prev.thresholds, newThreshold],
      }
    })
  }, [updatePreferences])

  const removeThreshold = useCallback((thresholdId: string) => {
    updatePreferences(prev => ({
      ...prev,
      thresholds: prev.thresholds.filter(t => t.id !== thresholdId),
    }))
  }, [updatePreferences])

  const updateThreshold = useCallback((thresholdId: string, updates: Partial<NotificationThreshold>) => {
    updatePreferences(prev => ({
      ...prev,
      thresholds: prev.thresholds.map(t => 
        t.id === thresholdId ? { ...t, ...updates } : t
      ),
    }))
  }, [updatePreferences])

  const checkThresholds = useCallback((zoneStats: ZoneStats[]): NotificationAlert[] => {
    const newAlerts: NotificationAlert[] = []

    zoneStats.forEach(zone => {
      const threshold = preferences.thresholds.find(
        t => t.zoneName === zone.name && t.enabled
      )
      
      const effectiveThreshold = threshold?.fundPercentageThreshold ?? preferences.globalThreshold

      if (zone.fundPercentage >= effectiveThreshold) {
        const existingAlert = preferences.alerts.find(
          a => a.zoneName === zone.name && !a.read
        )

        if (!existingAlert) {
          const alert: NotificationAlert = {
            id: `alert_${Date.now()}_${Math.random().toString(36).slice(2)}`,
            zoneName: zone.name,
            currentPercentage: zone.fundPercentage,
            threshold: effectiveThreshold,
            triggeredAt: new Date().toISOString(),
            read: false,
          }
          newAlerts.push(alert)
        }
      }
    })

    if (newAlerts.length > 0) {
      updatePreferences(prev => ({
        ...prev,
        alerts: [...newAlerts, ...prev.alerts].slice(0, 50),
      }))
    }

    return newAlerts
  }, [preferences.thresholds, preferences.globalThreshold, preferences.alerts, updatePreferences])

  const markAlertRead = useCallback((alertId: string) => {
    updatePreferences(prev => ({
      ...prev,
      alerts: prev.alerts.map(a => 
        a.id === alertId ? { ...a, read: true } : a
      ),
    }))
  }, [updatePreferences])

  const dismissAlert = useCallback((alertId: string) => {
    updatePreferences(prev => ({
      ...prev,
      alerts: prev.alerts.filter(a => a.id !== alertId),
    }))
  }, [updatePreferences])

  const clearAllAlerts = useCallback(() => {
    updatePreferences(prev => ({
      ...prev,
      alerts: [],
    }))
  }, [updatePreferences])

  const setGlobalThreshold = useCallback((threshold: number) => {
    updatePreferences(prev => ({
      ...prev,
      globalThreshold: Math.max(0, Math.min(100, threshold)),
    }))
  }, [updatePreferences])

  const toggleNotifications = useCallback(() => {
    updatePreferences(prev => ({
      ...prev,
      notificationsEnabled: !prev.notificationsEnabled,
    }))
  }, [updatePreferences])

  const toggleSound = useCallback(() => {
    updatePreferences(prev => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }))
  }, [updatePreferences])

  const unreadCount = isHydrated 
    ? preferences.alerts.filter(a => !a.read).length 
    : 0

  return {
    preferences: isHydrated ? preferences : DEFAULT_NOTIFICATION_PREFERENCES,
    addThreshold,
    removeThreshold,
    updateThreshold,
    checkThresholds,
    markAlertRead,
    dismissAlert,
    clearAllAlerts,
    setGlobalThreshold,
    toggleNotifications,
    toggleSound,
    unreadCount,
  }
}
