"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { PriceTrend } from '@/lib/trends-data'

interface RentTrendChartProps {
  data: PriceTrend[]
  showSpain?: boolean
  showPortugal?: boolean
  showCities?: boolean
}

export function RentTrendChart({ 
  data, 
  showSpain = true, 
  showPortugal = true, 
  showCities = false 
}: RentTrendChartProps) {
  const formatYAxis = (value: number) => `${value}€/m²`

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="month" 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <YAxis 
          tickFormatter={formatYAxis}
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <Tooltip 
          formatter={(value) => [`${value}€/m²`, '']}
          labelFormatter={(label) => `Mes: ${label}`}
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '8px',
          }}
        />
        <Legend />
        {showSpain && (
          <Line 
            type="monotone" 
            dataKey="spain" 
            name="España" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        )}
        {showPortugal && (
          <Line 
            type="monotone" 
            dataKey="portugal" 
            name="Portugal" 
            stroke="#22c55e" 
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        )}
        {showCities && (
          <>
            <Line 
              type="monotone" 
              dataKey="madrid" 
              name="Madrid" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={{ r: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="barcelona" 
              name="Barcelona" 
              stroke="#f97316" 
              strokeWidth={2}
              dot={{ r: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="lisboa" 
              name="Lisboa" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              dot={{ r: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="porto" 
              name="Porto" 
              stroke="#06b6d4" 
              strokeWidth={2}
              dot={{ r: 2 }}
            />
          </>
        )}
      </LineChart>
    </ResponsiveContainer>
  )
}
