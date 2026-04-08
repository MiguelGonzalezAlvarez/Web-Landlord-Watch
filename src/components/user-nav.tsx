"use client"

import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOutIcon, UserIcon, MapPinIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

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

export function UserNav() {
  const { data: session, status } = useSession()
  const [storedUser] = useState<StoredUser | null>(() => getStoredUser())

  const displayUser = session?.user || storedUser

  if (status === 'loading') {
    return (
      <Button variant="ghost" size="sm" disabled>
        <div className="h-4 w-4 rounded-full bg-muted animate-pulse" />
      </Button>
    )
  }

  if (!displayUser) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/auth/login">Iniciar sesión</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/auth/register">Registrarse</Link>
        </Button>
      </div>
    )
  }

  const initials = displayUser.name
    ? displayUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : displayUser.email?.[0].toUpperCase() || 'U'

  const handleSignOut = () => {
    localStorage.removeItem('landlord_user')
    if (session) {
      signOut({ callbackUrl: '/' })
    } else {
      window.location.href = '/'
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex items-center justify-start gap-2 p-2">
          <div className="flex flex-col space-y-1 leading-none">
            {displayUser.name && (
              <p className="font-medium text-sm">{displayUser.name}</p>
            )}
            {displayUser.email && (
              <p className="text-xs text-muted-foreground">{displayUser.email}</p>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/favorites" className="cursor-pointer">
            <MapPinIcon className="mr-2 h-4 w-4" />
            Zonas favoritas
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">
            <UserIcon className="mr-2 h-4 w-4" />
            Perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer text-destructive"
          onClick={handleSignOut}
        >
          <LogOutIcon className="mr-2 h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
