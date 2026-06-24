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

export type Category = {
  id: number
  name: string
}

interface CategoriesTableProps {
  initialCategories: Category[]
}

export function CategoriesTable({ initialCategories = [] }: CategoriesTableProps) {
  const router = useRouter()
  const [categories, setCategories] = React.useState<Category[]>(initialCategories)
  const [search, setSearch] = React.useState("")

  // Modal Dialogs state
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [activeCategory, setActiveCategory] = React.useState<Category | null>(null)
  const [name, setName] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  // Delete State
  const [deletingCategory, setDeletingCategory] = React.useState<Category | null>(null)

  React.useEffect(() => {
    setCategories(initialCategories)
  }, [initialCategories])

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setActiveCategory(null)
    setName("")
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEdit = (cat: Category) => {
    setActiveCategory(cat)
    setName(cat.name)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsLoading(true)
    setFormError(null)

    try {
      const url = activeCategory
        ? `/api/categories/${activeCategory.id}`
        : "/api/categories"
      const method = activeCategory ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan kategori")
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
    if (!deletingCategory) return
    setIsLoading(true)
    try {
      const res = await fetch(`/api/categories/${deletingCategory.id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus kategori")
      }
      setDeletingCategory(null)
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
          <CardTitle>Daftar Kategori</CardTitle>
          <CardDescription>
            Kelola kategori produk untuk mempermudah organisasi stok inventaris Anda.
          </CardDescription>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari kategori..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={openAdd}>
              <PlusIcon data-icon="inline-start" />
              Tambah Kategori
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Nama Kategori</TableHead>
                  <TableHead className="w-20 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{cat.id}
                    </TableCell>
                    <TableCell className="font-medium">{cat.name}</TableCell>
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
                            <DropdownMenuItem onClick={() => openEdit(cat)}>
                              <PencilIcon data-icon />
                              Edit
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeletingCategory(cat)}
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
                      Kategori tidak ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit Category Dialog */}
      <Dialog open={isFormOpen} onOpenChange={(open) => !open && setIsFormOpen(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {activeCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
            </DialogTitle>
            <DialogDescription>
              Masukkan nama kategori di bawah ini. Pastikan nama unik dan deskriptif.
            </DialogDescription>
          </DialogHeader>

          <form id="category-form" onSubmit={handleFormSubmit} className="space-y-4 py-2">
            {formError && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20 font-medium">
                {formError}
              </div>
            )}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="category-name">Nama Kategori</FieldLabel>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: ATK, Minuman, Elektronik"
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
            <Button type="submit" form="category-form" disabled={isLoading}>
              {isLoading && <LoaderIcon className="size-4 animate-spin mr-1" />}
              {activeCategory ? "Simpan" : "Tambah"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deletingCategory !== null}
        onOpenChange={(open) => !open && setDeletingCategory(null)}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Hapus Kategori?</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus kategori{" "}
              <strong className="text-foreground">
                &ldquo;{deletingCategory?.name}&rdquo;
              </strong>
              ? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingCategory(null)}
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
