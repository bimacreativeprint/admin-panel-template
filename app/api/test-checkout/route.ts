import { NextResponse } from "next/server"
import { checkoutFIFO } from "@/lib/services/checkout"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // 1. Fetch Kertas A4 product details before checkout
    const paper = await sql`SELECT id, name FROM products WHERE name = 'Kertas A4 70gr (1 Rim)' LIMIT 1`
    if (paper.length === 0) {
      return NextResponse.json({ error: "Product not found. Please run seed script first." }, { status: 400 })
    }
    const productId = paper[0].id

    // Fetch initial batches state
    const initialBatches = await sql`
      SELECT id, purchase_price, initial_qty, current_qty, received_date 
      FROM product_batches 
      WHERE product_id = ${productId} 
      ORDER BY received_date ASC
    `

    // 2. Perform a FIFO checkout of 55 units (selling price: Rp 45.000)
    // This should deduct 50 units from Batch 1 (Rp 36.500) and 5 units from Batch 2 (Rp 38.000)
    console.log("Triggering FIFO checkout of 55 units...")
    const result = await checkoutFIFO([
      {
        productId,
        qty: 55,
        sellingPrice: 45000,
      },
    ])

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    // 3. Fetch final state of batches
    const finalBatches = await sql`
      SELECT id, purchase_price, initial_qty, current_qty, received_date 
      FROM product_batches 
      WHERE product_id = ${productId} 
      ORDER BY received_date ASC
    `

    // 4. Fetch the created sale and its details
    const saleId = result.saleId!
    const sale = await sql`SELECT * FROM sales WHERE id = ${saleId}`
    const saleDetails = await sql`
      SELECT sd.*, pb.purchase_price as batch_purchase_price 
      FROM sale_details sd
      LEFT JOIN product_batches pb ON sd.batch_id = pb.id
      WHERE sd.sale_id = ${saleId}
    `

    return NextResponse.json({
      message: "FIFO Checkout Test Executed Successfully",
      sale,
      saleDetails,
      batches: {
        before: initialBatches,
        after: finalBatches,
      },
    })
  } catch (error: any) {
    console.error("Test checkout error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
