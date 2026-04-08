"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { CityStats } from '@/lib/trends-data'

interface FundPenetrationChartProps {
  data: CityStats[]
}

export function FundPenetrationChart({ data }: FundPenetrationChartProps) {
  const chartData = data.map(city => ({
    name: city.city,
    country: city.country,
    'Fondos': city.fundOwned,
    'Privado': city.totalProperties - city.fundOwned,
    'Desconocido': 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="name" 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <YAxis 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '8px',
          }}
        />
        <Legend />
        <Bar dataKey="Fondos" stackId="a" fill="#dc2626" radius={[0, 0, 0, 0]} />
        <Bar dataKey="Privado" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
