import { renderHook } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences'

describe('useNotificationPreferences Hook', () => {
  describe('return value structure', () => {
    it('should return preferences object', () => {
      const { result } = renderHook(() => useNotificationPreferences())
      expect(result.current.preferences).toBeDefined()
      expect(typeof result.current.preferences).toBe('object')
    })

    it('should return preferences with notificationsEnabled', () => {
      const { result } = renderHook(() => useNotificationPreferences())
      expect('notificationsEnabled' in result.current.preferences).toBe(true)
    })

    it('should return preferences with soundEnabled', () => {
      const { result } = renderHook(() => useNotificationPreferences())
      expect('soundEnabled' in result.current.preferences).toBe(true)
    })

    it('should return preferences with alert properties', () => {
      const { result } = renderHook(() => useNotificationPreferences())
      expect('thresholds' in result.current.preferences || 'globalThreshold' in result.current.preferences).toBe(true)
    })
  })
})
