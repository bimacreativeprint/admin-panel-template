"use client"

import * as React from "react"
import { LoaderIcon, RefreshCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ProductFormDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  product?: any // Existing product if in Edit Mode
}

function generateEAN13() {
  const prefix = "899" // Indonesia prefix
  let body = ""
  for (let i = 0; i < 9; i++) {
    body += Math.floor(Math.random() * 10)
  }
  const codeWithoutCheck = prefix + body
  let sum = 0
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(codeWithoutCheck[i], 10)
    sum += i % 2 === 0 ? digit : digit * 3
  }
  const checkDigit = (10 - (sum % 10)) % 10
  return codeWithoutCheck + checkDigit
}

export function ProductFormDialog({
  isOpen,
  onClose,
  onSuccess,
  product,
}: ProductFormDialogProps) {
  const isEdit = !!product

  // Form Fields State
  const [name, setName] = React.useState("")
  const [barcode, setBarcode] = React.useState("")
  const [category, setCategory] = React.useState("")
  const [brand, setBrand] = React.useState("")
  const [totalPurchasePrice, setTotalPurchasePrice] = React.useState("")
  const [stock, setStock] = React.useState("")

  // Available options loaded from database
  const [categories, setCategories] = React.useState<any[]>([])
  const [brands, setBrands] = React.useState<any[]>([])

  // Dynamically compute Unit Cost Price
  const computedUnitCost = React.useMemo(() => {
    const total = parseFloat(totalPurchasePrice)
    const qty = parseInt(stock, 10)
    if (!isNaN(total) && !isNaN(qty) && qty > 0) {
      return total / qty
    }
    return 0
  }, [totalPurchasePrice, stock])

  // Submit states
  const [submitLoading, setSubmitLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Fetch categories and brands when dialog opens
  React.useEffect(() => {
    if (isOpen) {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setCategories(data)
        })
        .catch((err) => console.error("Error fetching categories:", err))

      fetch("/api/brands")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setBrands(data)
        })
        .catch((err) => console.error("Error fetching brands:", err))
    }
  }, [isOpen])

  // Pre-fill form if editing
  React.useEffect(() => {
    if (product) {
      setName(product.name || "")
      setBarcode(product.barcode || "")
      setCategory(product.category || "")
      setBrand(product.brand || "")
      const cost = parseFloat(product.cost_price || "0")
      const qty = parseInt(product.stock || "0", 10)
      setStock(String(qty))
      setTotalPurchasePrice(String(cost * qty))
    } else {
      // Clear form for creation
      setName("")
      setBarcode(generateEAN13())
      setCategory("")
      setBrand("")
      setTotalPurchasePrice("")
      setStock("")
    }
    setError(null)
  }, [product, isOpen])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setSubmitLoading(true)
    setError(null)

    const payload = {
      name: name.trim(),
      barcode: barcode.trim() || null,
      category: category || null,
      brand: brand || null,
      cost_price: String(computedUnitCost),
      stock: stock || "0",
    }

    try {
      const url = isEdit ? `/api/products/${product.id}` : "/api/products"
      const method = isEdit ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to save product")
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || "An error occurred while saving.")
    } finally {
      setSubmitLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
          <DialogDescription>
            Masukkan informasi detail produk dan persediaan di bawah ini.
          </DialogDescription>
        </DialogHeader>

        <form id="product-form" onSubmit={handleSubmit} className="space-y-4 py-2">
          {error && (
            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20 font-medium">
              {error}
            </div>
          )}

          <FieldGroup className="gap-4">
            {/* Product Name */}
            <Field>
              <FieldLabel htmlFor="product-name">Nama Produk</FieldLabel>
              <Input
                id="product-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Kertas A4 70gr (1 Rim)"
                required
              />
            </Field>

            {/* Barcode */}
            <Field>
              <FieldLabel htmlFor="product-barcode">Barcode / SKU</FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="product-barcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Contoh: 8998866100344"
                  className="flex-1 font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setBarcode(generateEAN13())}
                  title="Generate Barcode Baru"
                  className="gap-1.5"
                >
                  <RefreshCwIcon className="size-3.5" />
                  Otomatis
                </Button>
              </div>
            </Field>

            {/* Category & Brand Dropdowns */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {/* Category */}
              <Field>
                <FieldLabel htmlFor="product-category">Kategori</FieldLabel>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="product-category" className="w-full">
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                    {categories.length === 0 && (
                      <SelectItem value="" disabled>
                        Belum ada kategori
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </Field>

              {/* Brand */}
              <Field>
                <FieldLabel htmlFor="product-brand">Merek (Brand)</FieldLabel>
                <Select value={brand} onValueChange={setBrand}>
                  <SelectTrigger id="product-brand" className="w-full">
                    <SelectValue placeholder="Pilih Merek" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((br) => (
                      <SelectItem key={br.id} value={br.name}>
                        {br.name}
                      </SelectItem>
                    ))}
                    {brands.length === 0 && (
                      <SelectItem value="" disabled>
                        Belum ada merek
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Cost & Stock Row */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {/* Total Purchase Price */}
              <Field>
                <FieldLabel htmlFor="total-purchase-price">Harga Beli Total (Rp)</FieldLabel>
                <Input
                  id="total-purchase-price"
                  type="number"
                  value={totalPurchasePrice}
                  onChange={(e) => setTotalPurchasePrice(e.target.value)}
                  placeholder="Contoh: 730000"
                  min="0"
                  required
                />
              </Field>

              {/* Stock */}
              <Field>
                <FieldLabel htmlFor="stock">Jumlah Stok</FieldLabel>
                <Input
                  id="stock"
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Contoh: 20"
                  min="0"
                  required
                />
              </Field>
            </div>

            {/* Calculated Unit Cost Info */}
            <div className="rounded-lg bg-muted/50 p-3 text-xs border flex justify-between items-center dark:bg-muted/20">
              <span className="text-muted-foreground">Harga Modal per Satuan:</span>
              <span className="font-semibold font-mono text-sm">
                {computedUnitCost > 0
                  ? new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(computedUnitCost)
                  : "Rp 0"}
              </span>
            </div>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={submitLoading}>
            Batal
          </Button>
          <Button type="submit" form="product-form" disabled={submitLoading}>
            {submitLoading && <LoaderIcon className="size-4 animate-spin mr-1" />}
            {isEdit ? "Simpan Perubahan" : "Tambah Produk"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
