"use client"

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, ReferenceLine } from 'recharts'
import { FUND_IMPACT_DATA } from '@/lib/trends-data'

interface FundImpactChartProps {
  correlation: number
}

export function FundImpactChart({ correlation }: FundImpactChartProps) {
  const correlationLabel = correlation > 0.8 
    ? 'Muy alta' 
    : correlation > 0.6 
      ? 'Alta' 
      : correlation > 0.4 
        ? 'Moderada' 
        : 'Baja'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm text-muted-foreground">Correlación fondos ↔ precios:</span>
          <span className={`ml-2 font-bold ${
            correlation > 0.7 ? 'text-red-500' : correlation > 0.4 ? 'text-yellow-500' : 'text-green-500'
          }`}>
            {correlationLabel} ({(correlation * 100).toFixed(0)}%)
          </span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            type="number" 
            dataKey="penetration" 
            name="Penetración fondos"
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
            label={{ value: '% Propiedades de fondos', position: 'bottom', offset: 0, fontSize: 12 }}
          />
          <YAxis 
            type="number" 
            dataKey="avgRentGrowth" 
            name="Crecimiento alquiler"
            tickFormatter={(value) => `${value}%`}
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
            label={{ value: 'Crecimiento 3Y (%)', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <ZAxis range={[60, 60]} />
          <Tooltip 
            formatter={(value, name) => {
              if (name === 'penetration') return [`${value}%`, 'Penetración']
              return [`${value}%`, 'Crecimiento alquiler']
            }}
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px',
            }}
          />
          <ReferenceLine x={50} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Alerta >50%', position: 'top', fill: '#ef4444', fontSize: 10 }} />
          <Scatter 
            name="Zonas" 
            data={FUND_IMPACT_DATA} 
            fill="#8884d8"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
