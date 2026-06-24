import { BrandsTable } from "@/components/brands/brands-table"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function BrandsPage() {
  let brands: any[] = []
  try {
    brands = await sql`SELECT * FROM brands ORDER BY name ASC`
  } catch (error) {
    console.error("Failed to fetch brands from Neon database:", error)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Merek (Brands)</h1>
        <p className="text-sm text-muted-foreground">
          Kelola merek produk untuk inventaris Anda.
        </p>
      </div>
      <BrandsTable initialBrands={brands} />
    </>
  )
}
