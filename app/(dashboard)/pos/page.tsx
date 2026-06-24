"use client"

import * as React from "react"
import {
  SearchIcon,
  PlusIcon,
  MinusIcon,
  Trash2Icon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  LoaderIcon,
  TagIcon,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useRouter } from "next/navigation"

export type Product = {
  id: number
  name: string
  barcode?: string | null
  category?: string | null
  brand?: string | null
  stock: number
  cost_price: string | number
}

export type CartItem = {
  productId: number | null // null for manual
  name: string
  qty: number
  sellingPrice: number
}

export type Transaction = {
  id: number
  total_price: string | number
  payment_method: string
  customer_name?: string | null
  customer_phone?: string | null
  created_at: string
  items: {
    product_name: string
    qty: number
    selling_price: string | number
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

export default function POSPage() {
  const router = useRouter()
  const [step, setStep] = React.useState<1 | 2>(1)

  // Products from DB
  const [dbProducts, setDbProducts] = React.useState<Product[]>([])
  const [searchQuery, setSearchQuery] = React.useState("")

  // Cart State
  const [cart, setCart] = React.useState<CartItem[]>([])

  // Manual Item Dialog State
  const [isManualOpen, setIsManualOpen] = React.useState(false)
  const [manualName, setManualName] = React.useState("")
  const [manualPrice, setManualPrice] = React.useState("")

  // Step 2 checkout state
  const [customerName, setCustomerName] = React.useState("")
  const [customerPhone, setCustomerPhone] = React.useState("")
  const [paymentMethod, setPaymentMethod] = React.useState<"Tunai" | "QRIS" | "Transfer">("Tunai")
  const [cashReceived, setCashReceived] = React.useState("")
  const [transactionDate, setTransactionDate] = React.useState("")

  // Loading & error
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Fetch db products
  const fetchData = async () => {
    try {
      const prodRes = await fetch("/api/products")
      const prodData = await prodRes.json()
      if (Array.isArray(prodData)) setDbProducts(prodData)
    } catch (err) {
      console.error("Error loading POS data:", err)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [])

  React.useEffect(() => {
    if (step === 2) {
      const now = new Date()
      const offset = now.getTimezoneOffset() * 60000
      const localISOTime = new Date(now.getTime() - offset).toISOString().slice(0, 16)
      setTransactionDate(localISOTime)
    }
  }, [step])

  // Derived Values
  const cartSubtotal = React.useMemo(() => {
    return cart.reduce((sum, item) => sum + item.qty * item.sellingPrice, 0)
  }, [cart])

  const cashChange = React.useMemo(() => {
    const cash = parseFloat(cashReceived)
    if (!isNaN(cash) && cash >= cartSubtotal) {
      return cash - cartSubtotal
    }
    return 0
  }, [cashReceived, cartSubtotal])

  // Cart operations
  const addToCart = (product: Product) => {
    // Check if product has active batches or cost_price to establish a selling price
    // Since sellingPrice in products-table was simulated as cost * 1.25, let's do the same here!
    const cost = typeof product.cost_price === "string" ? parseFloat(product.cost_price) : (product.cost_price || 0)
    const simulatedSellingPrice = cost > 0 ? Math.ceil(cost * 1.25) : 10000 // fallback if no cost

    const existing = cart.find((item) => item.productId === product.id)
    if (existing) {
      setCart(
        cart.map((item) =>
          item.productId === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      )
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          name: product.name,
          qty: 1,
          sellingPrice: simulatedSellingPrice,
        },
      ])
    }
  }

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualName.trim() || !manualPrice) return

    const price = parseFloat(manualPrice)
    if (isNaN(price) || price <= 0) return

    setCart([
      ...cart,
      {
        productId: null, // manual
        name: manualName.trim(),
        qty: 1,
        sellingPrice: price,
      },
    ])

    // Reset Form
    setManualName("")
    setManualPrice("")
    setIsManualOpen(false)
  }

  const updateCartQty = (index: number, change: number) => {
    const updated = [...cart]
    updated[index].qty = Math.max(1, updated[index].qty + change)
    setCart(updated)
  }

  const removeCartItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  // Filter DB products list
  const filteredProducts = dbProducts.filter((p) => {
    const q = searchQuery.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      (p.barcode && p.barcode.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q))
    )
  })

  // Submit transaction
  const handleCheckoutSubmit = async () => {
    if (cart.length === 0) return
    setIsLoading(true)
    setError(null)

    // Validation for cash payment
    if (paymentMethod === "Tunai") {
      const cash = parseFloat(cashReceived)
      if (isNaN(cash) || cash < cartSubtotal) {
        setError("Uang yang diterima kurang dari total belanja")
        setIsLoading(false)
        return
      }
    }

    try {
      const payload = {
        items: cart,
        paymentMethod,
        customerName: customerName.trim() || null,
        customerPhone: customerPhone.trim() || null,
        transactionDate: transactionDate ? new Date(transactionDate).toISOString() : null,
      }

      const res = await fetch("/api/pos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses transaksi")
      }

      // Success Reset
      setCart([])
      setCustomerName("")
      setCustomerPhone("")
      setCashReceived("")
      setStep(1)
      await fetchData() // reload products & history
    } catch (err: any) {
      setError(err.message || "Gagal menyelesaikan transaksi")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Point of Sale (Kasir)</h1>
        <p className="text-sm text-muted-foreground">
          Kelola transaksi penjualan ritel langsung secara instan.
        </p>
      </div>

      {/* POS Steps Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {step === 1 ? (
          /* STEP 1: SELECT ITEMS */
          <>
            {/* Products Search & List (2 columns wide) */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle>Cari & Pilih Produk</CardTitle>
                <CardDescription>
                  Pilih produk dari database atau tambah item kustom secara manual.
                </CardDescription>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Cari berdasarkan nama, barcode, kategori, atau merek..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Button variant="outline" onClick={() => setIsManualOpen(true)}>
                    <PlusIcon data-icon="inline-start" />
                    Barang Manual
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="max-h-[380px] overflow-y-auto rounded-lg border">
                  <Table>
                    <TableHeader className="sticky top-0 bg-popover z-10">
                      <TableRow>
                        <TableHead>Produk</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Merek</TableHead>
                        <TableHead className="text-right">Harga (Simulasi)</TableHead>
                        <TableHead className="text-center">Stok</TableHead>
                        <TableHead className="w-12" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((p) => {
                        const cost = typeof p.cost_price === "string" ? parseFloat(p.cost_price) : (p.cost_price || 0)
                        const simulatedPrice = cost > 0 ? Math.ceil(cost * 1.25) : 10000
                        return (
                          <TableRow key={p.id}>
                            <TableCell className="font-semibold">{p.name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">
                                {p.category || "-"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {p.brand || "-"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs">
                              {formatIDR(simulatedPrice)}
                            </TableCell>
                            <TableCell className="text-center font-mono text-xs">
                              {p.stock}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2"
                                disabled={p.stock <= 0}
                                onClick={() => addToCart(p)}
                              >
                                Pilih
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                      {filteredProducts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                            Tidak ada produk terdaftar.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Cart Box */}
            <Card className="flex flex-col h-full justify-between">
              <CardHeader className="pb-3">
                <CardTitle>Keranjang Belanja</CardTitle>
                <CardDescription>Item yang terpilih untuk dibeli.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 max-h-[300px] overflow-y-auto">
                <div className="space-y-3">
                  {cart.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 rounded-lg border bg-muted/20 text-xs"
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.name}</p>
                        <p className="text-muted-foreground font-mono">
                          {formatIDR(item.sellingPrice)}
                          {!item.productId && <span className="text-[10px] ml-1.5 text-amber-500 font-bold border border-amber-500/30 px-1 rounded bg-amber-500/10">Manual</span>}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => updateCartQty(index, -1)}
                          className="h-6 w-6"
                        >
                          <MinusIcon className="size-3" />
                        </Button>
                        <span className="w-5 text-center font-mono font-semibold">{item.qty}</span>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => updateCartQty(index, 1)}
                          className="h-6 w-6"
                          disabled={
                            item.productId
                              ? (dbProducts.find((p) => p.id === item.productId)?.stock || 0) <= item.qty
                              : false
                          }
                        >
                          <PlusIcon className="size-3" />
                        </Button>

                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => removeCartItem(index)}
                          className="h-6 w-6 text-destructive hover:text-destructive"
                        >
                          <Trash2Icon className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {cart.length === 0 && (
                    <div className="py-10 text-center text-muted-foreground text-sm">
                      Keranjang kosong.
                    </div>
                  )}
                </div>
              </CardContent>
              <CardContent className="pt-3 border-t">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium text-sm">Total Belanja:</span>
                  <span className="font-bold text-lg font-mono text-primary">
                    {formatIDR(cartSubtotal)}
                  </span>
                </div>
                <Button
                  className="w-full gap-1.5"
                  disabled={cart.length === 0}
                  onClick={() => setStep(2)}
                >
                  Lanjut ke Pembayaran
                  <ArrowRightIcon className="size-4" />
                </Button>
              </CardContent>
            </Card>
          </>
        ) : (
          /* STEP 2: PAYMENT & CUSTOMER INFO */
          <>
            {/* Payment Fields (2 columns wide) */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Rincian Pembayaran & Pelanggan</CardTitle>
                <CardDescription>
                  Isi data pelanggan dan selesaikan transaksi kasir.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {error && (
                    <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20 font-medium">
                      {error}
                    </div>
                  )}

                  {/* Customer Info Form Row */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Field>
                      <FieldLabel htmlFor="cust-name">Nama Pelanggan (Opsional)</FieldLabel>
                      <Input
                        id="cust-name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cust-phone">Nomor Telepon (Opsional)</FieldLabel>
                      <Input
                        id="cust-phone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Contoh: 08123456789"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="tx-date">Tanggal Transaksi</FieldLabel>
                      <Input
                        id="tx-date"
                        type="datetime-local"
                        value={transactionDate}
                        onChange={(e) => setTransactionDate(e.target.value)}
                      />
                    </Field>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-2">
                    <FieldLabel>Metode Pembayaran</FieldLabel>
                    <div className="grid grid-cols-3 gap-3">
                      {(["Tunai", "QRIS", "Transfer"] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(method)
                            if (method !== "Tunai") setCashReceived("")
                          }}
                          className={`flex flex-col items-center justify-center p-4 rounded-xl border text-sm font-medium transition-all gap-1.5 hover:bg-muted/30 ${
                            paymentMethod === method
                              ? "border-primary bg-primary/5 text-primary shadow-xs"
                              : "bg-transparent text-muted-foreground"
                          }`}
                        >
                          <TagIcon className="size-5" />
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tunai Calculations */}
                  {paymentMethod === "Tunai" && (
                    <div className="p-4 rounded-xl border bg-muted/10 space-y-4">
                      <Field>
                        <FieldLabel htmlFor="cash-received" className="text-xs">Uang Tunai Diterima (Rp)</FieldLabel>
                        <Input
                          id="cash-received"
                          type="number"
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                          placeholder="Contoh: 100000"
                          className="text-lg font-mono"
                          min="0"
                          required
                        />
                      </Field>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">Uang Kembalian:</span>
                        <span className="font-semibold text-base font-mono text-green-500">
                          {formatIDR(cashChange)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Billing Summary Box */}
            <Card className="flex flex-col h-full justify-between">
              <CardHeader className="pb-3">
                <CardTitle>Ringkasan Belanja</CardTitle>
                <CardDescription>Periksa kembali sebelum konfirmasi pembayaran.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 max-h-[300px] overflow-y-auto">
                <div className="space-y-2.5">
                  {cart.map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-xs border-b pb-2">
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-muted-foreground font-mono">
                          {item.qty} x {formatIDR(item.sellingPrice)}
                        </p>
                      </div>
                      <span className="font-semibold font-mono text-foreground">
                        {formatIDR(item.qty * item.sellingPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardContent className="pt-3 border-t">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium text-sm">Total Tagihan:</span>
                  <span className="font-bold text-lg font-mono text-primary">
                    {formatIDR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 gap-1.5" onClick={() => setStep(1)}>
                    <ArrowLeftIcon className="size-4" />
                    Kembali
                  </Button>
                  <Button
                    className="flex-1 gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                    disabled={isLoading}
                    onClick={handleCheckoutSubmit}
                  >
                    {isLoading ? (
                      <LoaderIcon className="size-4 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="size-4" />
                    )}
                    Bayar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>



      {/* Add Manual Item Dialog */}
      <Dialog open={isManualOpen} onOpenChange={(open) => !open && setIsManualOpen(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Tambah Item Manual</DialogTitle>
            <DialogDescription>
              Masukkan nama barang dan harga untuk menambahkan barang kustom di luar database.
            </DialogDescription>
          </DialogHeader>

          <form id="manual-item-form" onSubmit={handleManualAdd} className="space-y-4 py-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="manual-name">Nama Barang</FieldLabel>
                <Input
                  id="manual-name"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Contoh: Jasa Print A4, Air Mineral 600ml"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="manual-price">Harga Barang (Rp)</FieldLabel>
                <Input
                  id="manual-price"
                  type="number"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  placeholder="Contoh: 15000"
                  min="1"
                  required
                />
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsManualOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" form="manual-item-form">
              Tambahkan ke Keranjang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
