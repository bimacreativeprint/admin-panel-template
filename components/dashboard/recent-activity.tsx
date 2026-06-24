import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface RecentActivityProps {
  sales: {
    id: number
    total_price: string | number
    payment_method: string
    customer_name?: string | null
    customer_phone?: string | null
    created_at: string | Date
    total_items: string | number
  }[]
}

function formatIDR(value: number | string) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num)
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function RecentActivity({ sales = [] }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aktivitas Transaksi Terbaru</CardTitle>
        <CardDescription>Daftar 5 transaksi penjualan kasir terbaru yang sukses diproses.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col">
          {sales.map((item, i) => {
            const name = item.customer_name || "Umum (Guest)"
            const dateObj = new Date(item.created_at)
            const formattedTime = dateObj.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            })
            const formattedDate = dateObj.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
            })

            return (
              <li
                key={item.id}
                className="flex items-center gap-4 border-b py-3 last:border-b-0 first:pt-0"
                data-index={i}
              >
                <Avatar className="size-9 border border-sidebar-border/50 shadow-2xs">
                  <AvatarFallback className="bg-gradient-to-tr from-primary to-indigo-500 text-white font-bold text-xs select-none">
                    {initials(name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col flex-1">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Membeli {item.total_items} barang • {formattedDate}, {formattedTime}
                  </span>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <Badge variant="outline" className="text-[10px] px-2 py-0 border-primary/20 bg-primary/5 text-primary">
                    {item.payment_method}
                  </Badge>
                  <span className="w-24 text-right text-sm font-bold font-mono text-foreground tabular-nums">
                    {formatIDR(item.total_price)}
                  </span>
                </div>
              </li>
            )
          })}
          {sales.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Belum ada riwayat transaksi.
            </div>
          )}
        </ul>
      </CardContent>
    </Card>
  )
}

