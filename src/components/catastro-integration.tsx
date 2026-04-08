"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { DatabaseIcon, MapPinIcon, RefreshCwIcon, Loader2Icon, CheckCircleIcon, AlertCircleIcon } from "lucide-react"

interface ImportResult {
  success: boolean
  imported: number
  updated: number
  errors: string[]
  duration: number
}

interface DataSource {
  name: string
  status: "connected" | "disconnected" | "loading"
  lastSync?: string
  recordCount?: number
}

export function CatastroIntegration() {
  const [province, setProvince] = useState("")
  const [municipality, setMunicipality] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [sources, setSources] = useState<DataSource[]>([
    { name: "Catastro WSICE", status: "connected", lastSync: new Date().toISOString() },
    { name: "INE España", status: "connected" },
    { name: "Dados Abertos PT", status: "disconnected" },
  ])

  const handleImport = async () => {
    if (!province) return

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch("/api/catastro/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          province,
          municipality: municipality || undefined,
          limit: 50,
        }),
      })

      const data = await response.json()
      setResult(data)

      if (data.success) {
        setSources((prev) =>
          prev.map((s) =>
            s.name === "Catastro WSICE"
              ? { ...s, lastSync: new Date().toISOString(), recordCount: (s.recordCount || 0) + data.imported + data.updated }
              : s
          )
        )
      }
    } catch (error) {
      setResult({
        success: false,
        imported: 0,
        updated: 0,
        errors: [error instanceof Error ? error.message : "Unknown error"],
        duration: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DatabaseIcon className="h-5 w-5" />
            Integración de Datos Abiertos
          </CardTitle>
          <CardDescription>
            Importa datos del Catastro español y fuentes abiertas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="province">Provincia</Label>
              <Input
                id="province"
                placeholder="Madrid, Barcelona, Valencia..."
                value={province}
                onChange={(e) => setProvince(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="municipality">Municipio (opcional)</Label>
              <Input
                id="municipality"
                placeholder="Madrid, Barcelona..."
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleImport} disabled={!province || loading} className="w-full">
            {loading ? (
              <>
                <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                Importando datos...
              </>
            ) : (
              <>
                <MapPinIcon className="mr-2 h-4 w-4" />
                Importar desde Catastro
              </>
            )}
          </Button>

          {result && (
            <div className={`p-4 rounded-lg ${result.success ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
              <div className="flex items-center gap-2 mb-2">
                {result.success ? (
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircleIcon className="h-5 w-5 text-red-500" />
                )}
                <span className="font-medium">
                  {result.success ? "Importación exitosa" : "Error en la importación"}
                </span>
              </div>
              <div className="text-sm space-y-1">
                <p>Registros importados: {result.imported}</p>
                <p>Registros actualizados: {result.updated}</p>
                <p>Duración: {result.duration}ms</p>
                {result.errors.length > 0 && (
                  <p className="text-red-600">Errores: {result.errors.slice(0, 3).join(", ")}</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Estado de Fuentes de Datos</CardTitle>
          <CardDescription>Fuentes abiertas configuradas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sources.map((source) => (
              <div key={source.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    source.status === "connected" ? "bg-green-500" :
                    source.status === "loading" ? "bg-yellow-500" : "bg-red-500"
                  }`} />
                  <div>
                    <p className="font-medium text-sm">{source.name}</p>
                    {source.lastSync && (
                      <p className="text-xs text-muted-foreground">
                        Última sincronización: {new Date(source.lastSync).toLocaleString("es-ES")}
                      </p>
                    )}
                  </div>
                </div>
                <Badge variant={source.status === "connected" ? "default" : "secondary"}>
                  {source.status === "connected" ? "Conectado" : source.status === "loading" ? "Sincronizando" : "Desconectado"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <RefreshCwIcon className="h-4 w-4" />
            Información de APIs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Catastro WSICE:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded">https://www.sedecatastro.gob.es/wfs</code>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Municipios:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded">/api/catastro/municipios</code>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Propiedades:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded">/api/catastro?lat=&lon=</code>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Importar:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded">POST /api/catastro/import</code>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
