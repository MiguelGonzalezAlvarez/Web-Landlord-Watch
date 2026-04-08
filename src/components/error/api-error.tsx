'use client'

import type { ReactNode } from 'react'
import { AlertTriangle, RefreshCw, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ApiErrorProps {
  message?: string
  onRetry?: () => void
  variant?: 'default' | 'inline'
}

export function ApiError({ 
  message = 'Error al cargar los datos', 
  onRetry,
  variant = 'default' 
}: ApiErrorProps): ReactNode {
  if (variant === 'inline') {
    return (
      <div className="flex items-center gap-2 text-destructive text-sm">
        <XCircle className="h-4 w-4" />
        <span>{message}</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 border rounded-lg bg-destructive/5">
      <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
      <h3 className="text-lg font-semibold mb-2">Error de conexión</h3>
      <p className="text-muted-foreground text-sm mb-4 text-center">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Reintentar
        </Button>
      )}
    </div>
  )
}
