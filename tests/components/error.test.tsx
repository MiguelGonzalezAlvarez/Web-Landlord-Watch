import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ErrorBoundary } from '@/components/error/error-boundary'
import { ApiError } from '@/components/error/api-error'
import { LoadingState, Skeleton, CardSkeleton } from '@/components/error/loading-state'

function ThrowError({ shouldThrow = true }: { shouldThrow?: boolean }) {
  if (shouldThrow) {
    throw new Error('Test error')
  }
  return <div>Content rendered successfully</div>
}

describe('ErrorBoundary Component', () => {
  it('should render children when no error', () => {
    render(
      <ErrorBoundary>
        <div data-testid="child">Child content</div>
      </ErrorBoundary>
    )
    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it('should render error message when child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )
    expect(screen.getByText(/algo salió mal/i)).toBeInTheDocument()
  })

  it('should render retry button', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument()
  })

  it('should call onReset when retry is clicked', () => {
    const onReset = vi.fn()
    render(
      <ErrorBoundary onReset={onReset}>
        <ThrowError />
      </ErrorBoundary>
    )
    screen.getByRole('button', { name: /reintentar/i }).click()
    expect(onReset).toHaveBeenCalled()
  })

  it('should render custom fallback when provided', () => {
    render(
      <ErrorBoundary fallback={<div data-testid="custom-fallback">Custom error UI</div>}>
        <ThrowError />
      </ErrorBoundary>
    )
    expect(screen.getByTestId('custom-fallback')).toBeInTheDocument()
  })
})

describe('ApiError Component', () => {
  it('should render with default message', () => {
    render(<ApiError />)
    expect(screen.getByText(/error al cargar/i)).toBeInTheDocument()
  })

  it('should render with custom message', () => {
    render(<ApiError message="Custom error message" />)
    expect(screen.getByText('Custom error message')).toBeInTheDocument()
  })

  it('should render retry button when onRetry provided', () => {
    const onRetry = vi.fn()
    render(<ApiError onRetry={onRetry} />)
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument()
  })

  it('should call onRetry when retry is clicked', () => {
    const onRetry = vi.fn()
    render(<ApiError onRetry={onRetry} />)
    screen.getByRole('button', { name: /reintentar/i }).click()
    expect(onRetry).toHaveBeenCalled()
  })

  it('should render inline variant', () => {
    render(<ApiError variant="inline" />)
    expect(screen.getByText(/error al cargar/i)).toBeInTheDocument()
  })
})

describe('LoadingState Component', () => {
  it('should render with default message', () => {
    render(<LoadingState />)
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
  })

  it('should render with custom message', () => {
    render(<LoadingState message="Custom loading..." />)
    expect(screen.getByText('Custom loading...')).toBeInTheDocument()
  })

  it('should render spinner icon', () => {
    render(<LoadingState />)
    expect(document.querySelector('[class*="animate-spin"]')).toBeInTheDocument()
  })
})

describe('Skeleton Component', () => {
  it('should render skeleton element', () => {
    render(<Skeleton className="h-4 w-4" />)
    const skeleton = document.querySelector('.animate-pulse')
    expect(skeleton).toBeInTheDocument()
  })

  it('should apply custom className', () => {
    const { container } = render(<Skeleton className="custom-class" />)
    expect(container.firstChild).toHaveClass('custom-class')
  })
})

describe('CardSkeleton Component', () => {
  it('should render multiple skeleton lines', () => {
    render(<CardSkeleton />)
    const skeletons = document.querySelectorAll('.animate-pulse')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('should render within a bordered container', () => {
    render(<CardSkeleton />)
    const card = document.querySelector('.border')
    expect(card).toBeInTheDocument()
  })
})
