import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, barcode, category, brand, cost_price, stock, components } = body

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 })
    }

    const costVal = parseFloat(cost_price || "0")
    const stockVal = parseInt(stock || "0", 10)
    const productId = parseInt(id)

    // 1. Update product table
    const result = await sql`
      UPDATE products
      SET 
        name = ${name.trim()},
        barcode = ${barcode || null},
        category = ${category || null},
        brand = ${brand || null}
      WHERE id = ${productId}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // 2. Manage components or batches depending on type
    if (components && Array.isArray(components) && components.length > 0) {
      // It is a composite product
      // Clear standard product batches
      await sql`
        DELETE FROM product_batches 
        WHERE product_id = ${productId}
      `
      
      // Update components list
      await sql`
        DELETE FROM product_components 
        WHERE parent_id = ${productId}
      `
      
      for (const comp of components) {
        await sql`
          INSERT INTO product_components (parent_id, child_id, qty)
          VALUES (${productId}, ${comp.child_id}, ${comp.qty})
        `
      }
    } else {
      // It is a standard product
      // Clear composite components if switching from composite to standard
      await sql`
        DELETE FROM product_components 
        WHERE parent_id = ${productId}
      `

      // Manage batch stock/cost (Update oldest active batch or insert new one)
      const activeBatches = await sql`
        SELECT id FROM product_batches 
        WHERE product_id = ${productId} AND current_qty > 0 
        ORDER BY received_date ASC, id ASC 
        LIMIT 1
      `

      if (activeBatches.length > 0) {
        await sql`
          UPDATE product_batches 
          SET purchase_price = ${costVal}, current_qty = ${stockVal}
          WHERE id = ${activeBatches[0].id}
        `
      } else if (stockVal > 0) {
        await sql`
          INSERT INTO product_batches (product_id, purchase_price, initial_qty, current_qty, received_date)
          VALUES (${productId}, ${costVal}, ${stockVal}, ${stockVal}, CURRENT_TIMESTAMP)
        `
      }
    }

    return NextResponse.json(result[0])
  } catch (error: any) {
    console.error("Update product error:", error)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const result = await sql`
      DELETE FROM products
      WHERE id = ${parseInt(id)}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Product deleted successfully" })
  } catch (error: any) {
    console.error("Delete product error:", error)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
