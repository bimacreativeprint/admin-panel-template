import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const products = await sql`
      SELECT 
        p.id,
        p.name,
        p.barcode,
        p.category,
        p.brand,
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
      GROUP BY p.id, p.name, p.barcode, p.category, p.brand
      ORDER BY p.id DESC
    `
    return NextResponse.json(products)
  } catch (error: any) {
    console.error("Fetch products error:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, barcode, category, brand, cost_price, stock } = body

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 })
    }

    const costVal = parseFloat(cost_price || "0")
    const stockVal = parseInt(stock || "0", 10)

    // Insert product
    const productResult = await sql`
      INSERT INTO products (name, barcode, category, brand)
      VALUES (${name.trim()}, ${barcode || null}, ${category || null}, ${brand || null})
      RETURNING *
    `
    const newProduct = productResult[0]

    // Create initial batch if stock/cost is provided
    if (stockVal > 0) {
      await sql`
        INSERT INTO product_batches (product_id, purchase_price, initial_qty, current_qty, received_date)
        VALUES (${newProduct.id}, ${costVal}, ${stockVal}, ${stockVal}, CURRENT_TIMESTAMP)
      `
    }

    return NextResponse.json(newProduct)
  } catch (error: any) {
    console.error("Create product error:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
