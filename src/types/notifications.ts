export type NotificationThreshold = {
  id: string
  zoneName: string
  fundPercentageThreshold: number
  enabled: boolean
  createdAt: string
}

export type NotificationAlert = {
  id: string
  zoneName: string
  currentPercentage: number
  threshold: number
  triggeredAt: string
  read: boolean
}

export type NotificationPreferences = {
  thresholds: NotificationThreshold[]
  alerts: NotificationAlert[]
  globalThreshold: number
  notificationsEnabled: boolean
  soundEnabled: boolean
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  thresholds: [],
  alerts: [],
  globalThreshold: 50,
  notificationsEnabled: true,
  soundEnabled: false,
}
