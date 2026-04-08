"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { MapPin, AlertTriangle, CheckCircle, XCircle, Eye, Flag, Loader2 } from "lucide-react"

interface Report {
  id: string
  address: string
  city: string
  province: string
  country: string
  latitude: number
  longitude: number
  description?: string
  status: string
  createdAt: string
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [newReport, setNewReport] = useState({
    address: "",
    city: "",
    province: "",
    latitude: "",
    longitude: "",
    description: "",
  })

  const isAdmin = (session?.user as { role?: string })?.role === "admin"

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }
  }, [status, router])

  useEffect(() => {
    if (status !== "authenticated") return

    const fetchReports = async () => {
      try {
        const response = await fetch("/api/reports")
        if (response.ok) {
          const data = await response.json()
          setReports(data.reports || [])
        }
      } catch (error) {
        console.error("Error fetching reports:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [status])

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: newReport.address,
          city: newReport.city,
          province: newReport.province,
          latitude: parseFloat(newReport.latitude),
          longitude: parseFloat(newReport.longitude),
          description: newReport.description,
          country: newReport.province.toLowerCase().includes("lisboa") || 
                    newReport.province.toLowerCase().includes("porto") ||
                    newReport.province.toLowerCase().includes("braga") ? "PT" : "ES",
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setReports(prev => [data.report, ...prev])
        setNewReport({
          address: "",
          city: "",
          province: "",
          latitude: "",
          longitude: "",
          description: "",
        })
      }
    } catch (error) {
      console.error("Error submitting report:", error)
    }
  }

  const updateReportStatus = async (id: string, newStatus: string) => {
    try {
      const response = await fetch("/api/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      })

      if (response.ok) {
        setReports(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r))
      }
    } catch (error) {
      console.error("Error updating report:", error)
    }
  }

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === "pending").length,
    approved: reports.filter(r => r.status === "approved").length,
    rejected: reports.filter(r => r.status === "rejected").length,
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (status === "unauthenticated") {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Panel de Administración</h1>
          <p className="text-muted-foreground">Gestión de zonas reportadas por usuarios</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Flag className="mr-2 h-4 w-4" />
              Reportar Zona
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reportar Zona Sospechosa</DialogTitle>
              <DialogDescription>
                Reporta una zona donde hayas detectado actividad de fondos de inversión
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={newReport.address}
                  onChange={e => setNewReport({ ...newReport, address: e.target.value })}
                  placeholder="Calle Gran Vía 28"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">Ciudad</Label>
                  <Input
                    id="city"
                    value={newReport.city}
                    onChange={e => setNewReport({ ...newReport, city: e.target.value })}
                    placeholder="Madrid"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="province">Provincia</Label>
                  <Input
                    id="province"
                    value={newReport.province}
                    onChange={e => setNewReport({ ...newReport, province: e.target.value })}
                    placeholder="Madrid"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitud</Label>
                  <Input
                    id="lat"
                    type="number"
                    step="any"
                    value={newReport.latitude}
                    onChange={e => setNewReport({ ...newReport, latitude: e.target.value })}
                    placeholder="40.4168"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lng">Longitud</Label>
                  <Input
                    id="lng"
                    type="number"
                    step="any"
                    value={newReport.longitude}
                    onChange={e => setNewReport({ ...newReport, longitude: e.target.value })}
                    placeholder="-3.7028"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea
                  id="description"
                  value={newReport.description}
                  onChange={e => setNewReport({ ...newReport, description: e.target.value })}
                  placeholder="He notado múltiples pisos vacíos, precios muy por encima del mercado..."
                />
              </div>
              <Button type="submit" className="w-full">Enviar Reporte</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Badge variant="secondary">{stats.pending}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Aprobados</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Rechazados</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reportes Recientes</CardTitle>
          <CardDescription>Zonas reportadas por la comunidad</CardDescription>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No hay reportes todavía. Sé el primero en reportar una zona sospechosa.
            </p>
          ) : (
            <div className="space-y-4">
              {reports.map(report => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-muted rounded-full p-2">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{report.address}</p>
                      <p className="text-sm text-muted-foreground">
                        {report.city}, {report.province} ({report.country})
                      </p>
                      {report.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {report.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(report.createdAt).toLocaleDateString("es-ES")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        report.status === "approved"
                          ? "default"
                          : report.status === "rejected"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {report.status === "pending" && "Pendiente"}
                      {report.status === "approved" && "Aprobado"}
                      {report.status === "rejected" && "Rechazado"}
                    </Badge>
                    {isAdmin && report.status === "pending" && (
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateReportStatus(report.id, "approved")}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateReportStatus(report.id, "rejected")}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
