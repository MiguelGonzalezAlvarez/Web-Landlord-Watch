"use client"

import { CatastroIntegration } from "@/components/catastro-integration"

export default function DataIntegrationPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Integración de Datos</h1>
        <p className="text-muted-foreground mt-2">
          Conecta con fuentes de datos abiertas para enriquecer la base de datos
        </p>
      </div>

      <CatastroIntegration />

      <div className="mt-8 p-4 bg-muted/50 rounded-lg">
        <h2 className="font-semibold mb-2">Acerca de las fuentes de datos</h2>
        <div className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Catastro WSICE (España):</strong> Web Services de Información Catastral Española.
            Proporciona datos de bienes inmuebles urbanos incluyendo referencias catastrales,
            direcciones, superficies y coordenadas geográficas.
          </p>
          <p>
            <strong>INE España:</strong> Instituto Nacional de Estadística. Proporciona índices
            de precios de alquiler por municipio y comunidad autónoma.
          </p>
          <p>
            <strong>Dados Abertos (Portugal):</strong> Portal de datos abiertos de Portugal.
            Incluye transacciones inmobiliarias y estadísticas de fondos de inversión.
          </p>
        </div>
      </div>
    </div>
  )
}
