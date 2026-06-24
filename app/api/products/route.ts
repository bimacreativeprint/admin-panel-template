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
        EXISTS(SELECT 1 FROM product_components WHERE parent_id = p.id) AS is_composite,
        CASE 
          WHEN EXISTS(SELECT 1 FROM product_components WHERE parent_id = p.id) THEN
            (
              SELECT COALESCE(MIN(FLOOR(comp_stock.stock / pc.qty)), 0)
              FROM product_components pc
              JOIN (
                SELECT p2.id, COALESCE(SUM(pb.current_qty), 0) AS stock
                FROM products p2
                LEFT JOIN product_batches pb ON p2.id = pb.product_id
                GROUP BY p2.id
              ) comp_stock ON pc.child_id = comp_stock.id
              WHERE pc.parent_id = p.id
            )
          ELSE
            COALESCE(SUM(pb.current_qty), 0)
        END AS stock,
        CASE 
          WHEN EXISTS(SELECT 1 FROM product_components WHERE parent_id = p.id) THEN
            (
              SELECT COALESCE(SUM(comp_cost.cost * pc.qty), 0)
              FROM product_components pc
              JOIN (
                SELECT p2.id, COALESCE(
                  (
                    SELECT pb2.purchase_price 
                    FROM product_batches pb2 
                    WHERE pb2.product_id = p2.id AND pb2.current_qty > 0 
                    ORDER BY pb2.received_date ASC, pb2.id ASC 
                    LIMIT 1
                  ), 0
                ) AS cost
                FROM products p2
              ) comp_cost ON pc.child_id = comp_cost.id
              WHERE pc.parent_id = p.id
            )
          ELSE
            (
              SELECT pb2.purchase_price 
              FROM product_batches pb2 
              WHERE pb2.product_id = p.id AND pb2.current_qty > 0 
              ORDER BY pb2.received_date ASC, pb2.id ASC 
              LIMIT 1
            )
        END AS cost_price,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'child_id', pc.child_id,
                'qty', pc.qty,
                'name', p_child.name,
                'cost_price', COALESCE(
                  (
                    SELECT pb_child.purchase_price 
                    FROM product_batches pb_child 
                    WHERE pb_child.product_id = p_child.id AND pb_child.current_qty > 0 
                    ORDER BY pb_child.received_date ASC, pb_child.id ASC 
                    LIMIT 1
                  ), 0
                )
              )
            )
            FROM product_components pc
            JOIN products p_child ON pc.child_id = p_child.id
            WHERE pc.parent_id = p.id
          ),
          '[]'::json
        ) AS components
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
    const { name, barcode, category, brand, cost_price, stock, components } = body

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

    // Handle components if composite
    if (components && Array.isArray(components) && components.length > 0) {
      for (const comp of components) {
        await sql`
          INSERT INTO product_components (parent_id, child_id, qty)
          VALUES (${newProduct.id}, ${comp.child_id}, ${comp.qty})
        `
      }
    } else {
      // Create initial batch if stock/cost is provided for standard products
      if (stockVal > 0) {
        await sql`
          INSERT INTO product_batches (product_id, purchase_price, initial_qty, current_qty, received_date)
          VALUES (${newProduct.id}, ${costVal}, ${stockVal}, ${stockVal}, CURRENT_TIMESTAMP)
        `
      }
    }

    return NextResponse.json(newProduct)
  } catch (error: any) {
    console.error("Create product error:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
