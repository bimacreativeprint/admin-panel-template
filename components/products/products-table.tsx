"use client"

import * as React from "react"
import {
  MoreHorizontalIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  PlusIcon,
  TrendingUpIcon,
  AlertTriangleIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { ProductFormDialog } from "./product-form-dialog"

export interface Product {
  id: number
  name: string
  barcode?: string | null
  category?: string | null
  brand?: string | null
  stock: number
  cost_price: string | number
  is_composite?: boolean
  components?: {
    child_id: number
    qty: number
    name: string
    cost_price: string | number
  }[]
}

interface ProductsTableProps {
  initialProducts?: Product[]
}

function formatIDR(value: number | string) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num)
}

export function ProductsTable({ initialProducts = [] }: ProductsTableProps) {
  const [products, setProducts] = React.useState<Product[]>(initialProducts)
  const [query, setQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("")
  const [selectedBrand, setSelectedBrand] = React.useState("")

  // Available filters (derived from products list)
  const categories = React.useMemo(() => {
    const list = products.map((p) => p.category).filter(Boolean) as string[]
    return Array.from(new Set(list))
  }, [products])

  const brands = React.useMemo(() => {
    const list = products.map((p) => p.brand).filter(Boolean) as string[]
    return Array.from(new Set(list))
  }, [products])

  // CRUD Dialog States
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<Product | undefined>(undefined)
  
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
  const [deletingProduct, setDeletingProduct] = React.useState<Product | null>(null)

  // Fetch updated list from database
  async function refreshProducts() {
    try {
      const res = await fetch("/api/products")
      if (res.ok) {
        const data = await res.json()
        setProducts(data)
      }
    } catch (err) {
      console.error("Refresh products error:", err)
    }
  }

  // Refetch list when component is initialized
  React.useEffect(() => {
    refreshProducts()
  }, [])

  // Handle Deletion
  async function handleDeleteConfirm() {
    if (!deletingProduct) return
    try {
      const res = await fetch(`/api/products/${deletingProduct.id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id))
      } else {
        alert("Gagal menghapus produk")
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsDeleteOpen(false)
      setDeletingProduct(null)
    }
  }

  // Filter products list
  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(query.toLowerCase())) ||
      (p.category && p.category.toLowerCase().includes(query.toLowerCase())) ||
      (p.brand && p.brand.toLowerCase().includes(query.toLowerCase()))
    
    const matchesCategory =
      !selectedCategory || p.category === selectedCategory

    const matchesBrand =
      !selectedBrand || p.brand === selectedBrand

    return matchesSearch && matchesCategory && matchesBrand
  })

  // Profit calculations helper
  function calculateProfit(selling: number, cost: number) {
    const profit = selling - cost
    const marginPercent = selling > 0 ? (profit / selling) * 100 : 0
    return { profit, marginPercent }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar Produk (ATK)</CardTitle>
            <CardDescription>
              Kelola inventaris barang ATK Anda, termasuk harga modal per batch (FIFO) dan stok aktif.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setEditingProduct(undefined)
              setIsFormOpen(true)
            }}
          >
            <PlusIcon data-icon="inline-start" />
            Tambah Produk
          </Button>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari produk..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Brand Filter */}
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background"
            >
              <option value="">Semua Merek</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            {/* Reset Filter Button */}
            {(selectedCategory || selectedBrand || query) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedCategory("")
                  setSelectedBrand("")
                  setQuery("")
                }}
              >
                Reset Filter
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Produk</TableHead>
                <TableHead>Barcode / SKU</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Merek</TableHead>
                <TableHead className="text-right">Harga Modal</TableHead>
                <TableHead className="text-right">Harga Jual (Simulasi)</TableHead>
                <TableHead className="text-right">Profit / Margin</TableHead>
                <TableHead className="text-center">Stok</TableHead>
                <TableHead className="w-12 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const cost = typeof p.cost_price === "string" ? parseFloat(p.cost_price) : (p.cost_price || 0)
                const sellingPrice = cost * 1.25 // Simulasi profit margin 25%
                const { profit, marginPercent } = calculateProfit(sellingPrice, cost)
                
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-foreground">{p.name}</span>
                          {p.is_composite && (
                            <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-medium bg-indigo-50/50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50">
                              Komposit
                            </Badge>
                          )}
                        </div>
                        {p.is_composite && p.components && p.components.length > 0 && (
                          <span className="text-[10px] text-muted-foreground block max-w-[250px] truncate" title={p.components.map(c => `${c.name} (${c.qty}x)`).join(", ")}>
                            Bahan: {p.components.map(c => `${c.name} (${c.qty}x)`).join(", ")}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {p.barcode || "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{p.category || "-"}</Badge>
                    </TableCell>
                    <TableCell>
                      {p.brand ? (
                        <Badge variant="outline">{p.brand}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      {cost > 0 ? formatIDR(cost) : "Belum Ada Batch"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-medium">
                      {cost > 0 ? formatIDR(sellingPrice) : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {cost > 0 ? (
                        <div className="flex flex-col items-end">
                          <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            +{formatIDR(profit)}
                          </span>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                            <TrendingUpIcon className="size-3 text-emerald-500" />
                            {marginPercent.toFixed(1)}%
                          </span>
                        </div>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {p.stock === 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangleIcon className="size-3" /> Habis
                        </Badge>
                      ) : p.stock < 10 ? (
                        <Badge variant="outline" className="text-amber-600 border-amber-600 bg-amber-50 dark:bg-amber-950/20 gap-1">
                          Tipis: {p.stock}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-emerald-600 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/20">
                          {p.stock} pcs
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Open menu"
                            />
                          }
                        >
                          <MoreHorizontalIcon data-icon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingProduct(p)
                                setIsFormOpen(true)
                              }}
                            >
                              <PencilIcon data-icon />
                              Edit Produk
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => {
                              setDeletingProduct(p)
                              setIsDeleteOpen(true)
                            }}
                          >
                            <Trash2Icon data-icon />
                            Hapus
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Tidak ada produk ditemukan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Product Form Modal (Add & Edit) */}
      <ProductFormDialog
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingProduct(undefined)
        }}
        onSuccess={refreshProducts}
        product={editingProduct}
      />

      {/* Delete Product Confirmation Alert */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Hapus Produk</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus produk{" "}
              <strong className="text-foreground">
                &ldquo;{deletingProduct?.name}&rdquo;
              </strong>
              ? Semua batch yang terhubung dengannya juga akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingProduct(null)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
            >
              Hapus Produk
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
