"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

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

interface RevenueChartProps {
  data: {
    month: string
    revenue: number
    profit: number
  }[]
}

const chartConfig = {
  revenue: { label: "Pendapatan (Omset)", color: "var(--chart-1)" },
  profit: { label: "Keuntungan Bersih (Profit)", color: "var(--chart-2)" },
} satisfies ChartConfig

export function RevenueChart({ data }: RevenueChartProps) {
  const chartData = data && data.length > 0 ? data : [
    { month: "Sen", revenue: 0, profit: 0 },
    { month: "Sel", revenue: 0, profit: 0 },
    { month: "Rab", revenue: 0, profit: 0 },
    { month: "Kam", revenue: 0, profit: 0 },
    { month: "Jum", revenue: 0, profit: 0 },
    { month: "Sab", revenue: 0, profit: 0 },
    { month: "Min", revenue: 0, profit: 0 },
  ]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Arus Kas Toko (Bulanan)</CardTitle>
        <CardDescription>
          Perbandingan pendapatan bulanan (Omset) dengan keuntungan bersih (Profit) dalam 12 bulan terakhir.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart data={chartData} margin={{ left: 12, right: 12, top: 12 }}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0.01}
                />
              </linearGradient>
              <linearGradient id="fillProfit" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-profit)"
                  stopOpacity={0.5}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-profit)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <Area
              dataKey="revenue"
              type="monotone"
              fill="url(#fillRevenue)"
              stroke="var(--color-revenue)"
            />
            <Area
              dataKey="profit"
              type="monotone"
              fill="url(#fillProfit)"
              stroke="var(--color-profit)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
