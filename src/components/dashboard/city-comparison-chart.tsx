"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { CityStats } from '@/lib/trends-data'

interface CityComparisonChartProps {
  data: CityStats[]
}

export function CityComparisonChart({ data }: CityComparisonChartProps) {
  const chartData = data.map(city => ({
    name: city.city,
    country: city.country,
    avgRent: city.avgRent,
    rentPerSqM: city.avgRentPerSqM,
    fundPenetration: city.fundPenetration,
  }))

  const colors = ['#3b82f6', '#3b82f6', '#3b82f6', '#22c55e', '#22c55e']

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="name" 
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <YAxis 
          tickFormatter={(value) => `${value}€`}
          tick={{ fontSize: 12 }}
          stroke="#6b7280"
        />
        <Tooltip 
          formatter={(value) => [`${value}€/mes`, 'Alquiler medio']}
          labelFormatter={(label) => `${label}`}
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '8px',
          }}
        />
        <Bar dataKey="avgRent" name="Alquiler medio" radius={[4, 4, 0, 0]}>
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
