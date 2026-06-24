"use client"

import * as React from "react"
import { SearchIcon, Trash2Icon, MoreHorizontalIcon, LoaderIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useRouter } from "next/navigation"

export type Transaction = {
  id: number
  total_price: string | number
  payment_method: string
  customer_name?: string | null
  customer_phone?: string | null
  created_at: string
  profit: string | number
  items: {
    product_name: string
    qty: number
    selling_price: string | number
  }[]
}

interface TransactionsTableProps {
  initialTransactions: Transaction[]
}

function formatIDR(value: number | string) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num)
}

export function TransactionsTable({ initialTransactions = [] }: TransactionsTableProps) {
  const router = useRouter()
  const [search, setSearch] = React.useState("")
  const [transactions, setTransactions] = React.useState<Transaction[]>(initialTransactions)

  // Loading & Delete State
  const [deletingTransaction, setDeletingTransaction] = React.useState<Transaction | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    setTransactions(initialTransactions)
  }, [initialTransactions])

  const filtered = transactions.filter((tx) => {
    const q = search.toLowerCase()
    const matchCustomer = tx.customer_name?.toLowerCase().includes(q) || tx.customer_phone?.includes(q)
    const matchItems = tx.items?.some((it) => it.product_name.toLowerCase().includes(q))
    const matchId = tx.id.toString().includes(q)
    const matchPayment = tx.payment_method.toLowerCase().includes(q)
    return matchCustomer || matchItems || matchId || matchPayment
  })

  const handleDeleteConfirm = async () => {
    if (!deletingTransaction) return
    setIsLoading(true)

    try {
      const res = await fetch(`/api/pos/transactions/${deletingTransaction.id}`, {
        method: "DELETE",
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus transaksi")
      }

      setDeletingTransaction(null)
      router.refresh()
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Daftar Riwayat Penjualan</CardTitle>
          <CardDescription>
            Lihat, lacak, dan cari transaksi kasir yang tercatat dalam sistem POS.
          </CardDescription>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan No Tx, nama pelanggan, metode bayar, atau nama barang..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">No Tx</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead>Metode Pembayaran</TableHead>
                  <TableHead>Tanggal & Waktu</TableHead>
                  <TableHead>Barang yang Dibeli</TableHead>
                  <TableHead className="text-right">Total Belanja</TableHead>
                  <TableHead className="text-right">Keuntungan (Profit)</TableHead>
                  <TableHead className="w-12 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((tx) => (
                  <TableRow key={tx.id} className="hover:bg-muted/10">
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{tx.id}
                    </TableCell>
                    <TableCell>
                      {tx.customer_name ? (
                        <div className="flex flex-col">
                          <span className="font-medium text-sm text-foreground">{tx.customer_name}</span>
                          {tx.customer_phone && (
                            <span className="text-[10px] text-muted-foreground">{tx.customer_phone}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground font-mono">Umum (Guest)</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {tx.payment_method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(tx.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="flex flex-col gap-1">
                        {tx.items?.map((it, idx) => (
                          <span key={idx} className="text-xs text-muted-foreground block truncate">
                            • <strong className="text-foreground">{it.qty}x</strong> {it.product_name}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-sm">
                      {formatIDR(tx.total_price)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-sm text-green-500 dark:text-green-400">
                      {formatIDR(tx.profit)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" aria-label="Aksi" />
                          }
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeletingTransaction(tx)}
                          >
                            <Trash2Icon data-icon />
                            Hapus
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      Tidak ada riwayat transaksi ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deletingTransaction !== null}
        onOpenChange={(open) => !open && setDeletingTransaction(null)}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Hapus Transaksi?</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus transaksi{" "}
              <strong className="text-foreground">
                #{deletingTransaction?.id}
              </strong>
              ? Stok produk database yang terjual akan otomatis dikembalikan ke batch-nya. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingTransaction(null)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isLoading}
            >
              {isLoading && <LoaderIcon className="size-4 animate-spin mr-1" />}
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
