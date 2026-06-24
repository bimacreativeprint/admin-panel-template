"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

interface VisitorsChartProps {
  data: {
    month: string
    salesCount: number
  }[]
}

const chartConfig = {
  transactions: { label: "Transaksi", color: "var(--chart-2)" },
} satisfies ChartConfig

export function VisitorsChart({ data }: VisitorsChartProps) {
  // Map salesCount to the key Recharts expects (transactions)
  const chartData = data && data.length > 0 
    ? data.map((d) => ({
        day: d.month.split(" ")[0], // Extract day abbreviation (e.g. "Sen")
        transactions: d.salesCount,
      }))
    : [
        { day: "Sen", transactions: 0 },
        { day: "Sel", transactions: 0 },
        { day: "Rab", transactions: 0 },
        { day: "Kam", transactions: 0 },
        { day: "Jum", transactions: 0 },
        { day: "Sab", transactions: 0 },
        { day: "Min", transactions: 0 },
      ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Volume Transaksi (Mingguan)</CardTitle>
        <CardDescription>Jumlah transaksi kasir yang sukses dalam 7 hari terakhir.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData} margin={{ left: 12, right: 12, top: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="transactions"
              fill="var(--color-visitors)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

