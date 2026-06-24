import {
  TrendingUpIcon,
  ShoppingCartIcon,
  AlertTriangleIcon,
  ReceiptIcon,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface StatCardsProps {
  totalRevenue: number
  totalProfit: number
  totalSales: number
  lowStockCount: number
}

function formatIDR(value: number | string) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num)
}

export function StatCards({ totalRevenue, totalProfit, totalSales, lowStockCount }: StatCardsProps) {
  const stats = [
    {
      label: "Omset (Bulan Ini)",
      value: formatIDR(totalRevenue),
      badgeText: "Bulan Ini",
      badgeVariant: "secondary" as const,
      periodText: "Aktivitas Juni 2026",
      icon: TrendingUpIcon,
      iconColor: "text-primary",
    },
    {
      label: "Keuntungan (Bulan Ini)",
      value: formatIDR(totalProfit),
      badgeText: "Bulan Ini",
      badgeVariant: "secondary" as const,
      periodText: "FIFO Margin",
      icon: ShoppingCartIcon,
      iconColor: "text-emerald-500",
    },
    {
      label: "Transaksi (Bulan Ini)",
      value: `${totalSales} Transaksi`,
      badgeText: "Bulan Ini",
      badgeVariant: "outline" as const,
      periodText: "Volume Berjalan",
      icon: ReceiptIcon,
      iconColor: "text-indigo-500",
    },
    {
      label: "Produk Stok Kritis",
      value: `${lowStockCount} Produk`,
      badgeText: lowStockCount > 0 ? "Butuh Re-stock" : "Stok Aman",
      badgeVariant: (lowStockCount > 0 ? "destructive" : "outline") as any,
      periodText: "Tercatat saat ini",
      icon: AlertTriangleIcon,
      iconColor: lowStockCount > 0 ? "text-destructive" : "text-muted-foreground",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="font-medium text-xs truncate max-w-[170px]">{stat.label}</CardDescription>
              <stat.icon className={`size-4 ${stat.iconColor}`} />
            </div>
            <CardTitle className="text-xl font-bold tracking-tight font-mono py-1">
              {stat.value}
            </CardTitle>
            <div className="flex items-center gap-2 pt-0.5">
              <Badge variant={stat.badgeVariant} className="text-[10px] px-1.5 py-0">
                {stat.badgeText}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                {stat.periodText}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pb-3 pt-0">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Diperbarui otomatis</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

