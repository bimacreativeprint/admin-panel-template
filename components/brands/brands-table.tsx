"use client"

import * as React from "react"
import {
  MoreHorizontalIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  PlusIcon,
  LoaderIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useRouter } from "next/navigation"

export type Brand = {
  id: number
  name: string
}

interface BrandsTableProps {
  initialBrands: Brand[]
}

export function BrandsTable({ initialBrands = [] }: BrandsTableProps) {
  const router = useRouter()
  const [brands, setBrands] = React.useState<Brand[]>(initialBrands)
  const [search, setSearch] = React.useState("")

  // Modal Dialogs state
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [activeBrand, setActiveBrand] = React.useState<Brand | null>(null)
  const [name, setName] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  // Delete State
  const [deletingBrand, setDeletingBrand] = React.useState<Brand | null>(null)

  React.useEffect(() => {
    setBrands(initialBrands)
  }, [initialBrands])

  const filtered = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setActiveBrand(null)
    setName("")
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEdit = (brand: Brand) => {
    setActiveBrand(brand)
    setName(brand.name)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsLoading(true)
    setFormError(null)

    try {
      const url = activeBrand
        ? `/api/brands/${activeBrand.id}`
        : "/api/brands"
      const method = activeBrand ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan merek")
      }

      router.refresh()
      setIsFormOpen(false)
    } catch (err: any) {
      setFormError(err.message || "Terjadi kesalahan")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingBrand) return
    setIsLoading(true)
    try {
      const res = await fetch(`/api/brands/${deletingBrand.id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus merek")
      }
      setDeletingBrand(null)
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
          <CardTitle>Daftar Merek</CardTitle>
          <CardDescription>
            Kelola merek produk untuk mempermudah identifikasi produk inventaris Anda.
          </CardDescription>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari merek..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={openAdd}>
              <PlusIcon data-icon="inline-start" />
              Tambah Merek
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Nama Merek</TableHead>
                  <TableHead className="w-20 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((brand) => (
                  <TableRow key={brand.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{brand.id}
                    </TableCell>
                    <TableCell className="font-medium">{brand.name}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" aria-label="Aksi" />
                          }
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuGroup>
                            <DropdownMenuItem onClick={() => openEdit(brand)}>
                              <PencilIcon data-icon />
                              Edit
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeletingBrand(brand)}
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
                    <TableCell
                      colSpan={3}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Merek tidak ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit Brand Dialog */}
      <Dialog open={isFormOpen} onOpenChange={(open) => !open && setIsFormOpen(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {activeBrand ? "Edit Merek" : "Tambah Merek Baru"}
            </DialogTitle>
            <DialogDescription>
              Masukkan nama merek di bawah ini. Pastikan nama unik dan deskriptif.
            </DialogDescription>
          </DialogHeader>

          <form id="brand-form" onSubmit={handleFormSubmit} className="space-y-4 py-2">
            {formError && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20 font-medium">
                {formError}
              </div>
            )}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="brand-name">Nama Merek</FieldLabel>
                <Input
                  id="brand-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: PaperOne, Faber Castell, Pilot"
                  required
                />
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button type="submit" form="brand-form" disabled={isLoading}>
              {isLoading && <LoaderIcon className="size-4 animate-spin mr-1" />}
              {activeBrand ? "Simpan" : "Tambah"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deletingBrand !== null}
        onOpenChange={(open) => !open && setDeletingBrand(null)}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Hapus Merek?</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus merek{" "}
              <strong className="text-foreground">
                &ldquo;{deletingBrand?.name}&rdquo;
              </strong>
              ? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingBrand(null)}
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
