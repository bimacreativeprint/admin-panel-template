import { ProductsTable } from "@/components/products/products-table"
import { sql } from "@/lib/db"

export default async function ProductsPage() {
  let products: any[] = []
  try {
    products = await sql`
      SELECT 
        p.id,
        p.name,
        p.barcode,
        p.category,
        COALESCE(SUM(pb.current_qty), 0) AS stock,
        (
          SELECT pb2.purchase_price 
          FROM product_batches pb2 
          WHERE pb2.product_id = p.id AND pb2.current_qty > 0 
          ORDER BY pb2.received_date ASC, pb2.id ASC 
          LIMIT 1
        ) AS cost_price
      FROM products p
      LEFT JOIN product_batches pb ON p.id = pb.product_id
      GROUP BY p.id, p.name, p.barcode, p.category
      ORDER BY p.id DESC
    `
  } catch (error) {
    console.error("Failed to fetch products from Neon database:", error)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Produk</h1>
        <p className="text-sm text-muted-foreground">
          Kelola inventaris barang, kategori, merek, serta margin keuntungan Anda.
        </p>
      </div>
      <ProductsTable initialProducts={products} />
    </>
  )
}
