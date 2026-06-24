import { CategoriesTable } from "@/components/categories/categories-table"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function CategoriesPage() {
  let categories: any[] = []
  try {
    categories = await sql`SELECT * FROM categories ORDER BY name ASC`
  } catch (error) {
    console.error("Failed to fetch categories from Neon database:", error)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Kategori</h1>
        <p className="text-sm text-muted-foreground">
          Kelola kategori produk untuk inventaris Anda.
        </p>
      </div>
      <CategoriesTable initialCategories={categories} />
    </>
  )
}
