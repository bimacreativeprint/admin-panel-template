import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const transactions = await sql`
      SELECT 
        s.id,
        s.total_price,
        s.payment_method,
        s.customer_name,
        s.customer_phone,
        s.created_at,
        COALESCE(SUM((sd.selling_price - sd.cost_price) * sd.qty), 0) AS profit,
        COALESCE(
          json_agg(
            json_build_object(
              'product_name', COALESCE(sd.product_name, 'Produk Kustom'),
              'qty', sd.qty,
              'selling_price', sd.selling_price
            )
          ) FILTER (WHERE sd.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM sales s
      LEFT JOIN sale_details sd ON s.id = sd.sale_id
      GROUP BY s.id, s.total_price, s.payment_method, s.customer_name, s.customer_phone, s.created_at
      ORDER BY s.created_at DESC, s.id DESC
      LIMIT 100
    `
    return NextResponse.json(transactions)
  } catch (error: any) {
    console.error("Fetch transactions history error:", error)
    return NextResponse.json({ error: "Failed to fetch transactions history" }, { status: 500 })
  }
}
