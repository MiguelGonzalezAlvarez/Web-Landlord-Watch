"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { UserIcon, MapPinIcon, SaveIcon, ArrowLeftIcon } from 'lucide-react'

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

export default function ProfilePage() {
  const router = useRouter()
  
  const storedUser = getStoredUser()
  const [name, setName] = useState(storedUser?.name || '')
  const [email, setEmail] = useState(storedUser?.email || '')
  const [saved, setSaved] = useState(false)

  if (!storedUser) {
    if (typeof window !== 'undefined') {
      router.push('/auth/login')
    }
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Redirigiendo...</p>
      </div>
    )
  }

  const handleSave = () => {
    const updatedUser = { ...storedUser, name, email }
    localStorage.setItem('landlord_user', JSON.stringify(updatedUser))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Volver al mapa
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold">Mi Perfil</h1>
              <p className="text-xs text-muted-foreground">
                Gestiona tu información personal
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Información personal
              </CardTitle>
              <CardDescription>
                Actualiza tu información de perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Nombre
                </label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Correo electrónico
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                />
              </div>
              <Button onClick={handleSave} className="w-full">
                <SaveIcon className="h-4 w-4 mr-2" />
                {saved ? '¡Guardado!' : 'Guardar cambios'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPinIcon className="h-5 w-5" />
                Estadísticas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{storedUser.savedZones?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Zonas guardadas</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{storedUser.role}</p>
                  <p className="text-sm text-muted-foreground">Tipo de cuenta</p>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" asChild>
                <Link href="/favorites">
                  Ver zonas favoritas
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estado de la cuenta</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Cuenta demo</Badge>
                <span className="text-sm text-muted-foreground">
                  Los datos se guardan localmente en tu navegador
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
