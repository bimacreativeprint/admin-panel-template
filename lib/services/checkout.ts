import { dbPool } from "@/lib/db"

export interface CheckoutItem {
  productId?: number | null // null for manual items
  name: string              // name of the product
  qty: number
  sellingPrice: number
}

export interface CheckoutOptions {
  items: CheckoutItem[]
  paymentMethod: string     // 'Tunai', 'QRIS', 'Transfer'
  customerName?: string | null
  customerPhone?: string | null
  transactionDate?: string | null
}

export interface CheckoutResult {
  success: boolean
  saleId?: number
  error?: string
}

/**
 * Service to execute sales checkout using FIFO (First In, First Out) inventory management.
 * Deducts stock from oldest batches first, capturing snapshot cost_price per batch item.
 * Supports manual items which bypass inventory checks.
 * Runs inside a PostgreSQL Transaction.
 */
export async function checkoutFIFO(options: CheckoutOptions): Promise<CheckoutResult> {
  const { items, paymentMethod, customerName, customerPhone, transactionDate } = options

  if (!items || items.length === 0) {
    return { success: false, error: "Keranjang belanja kosong" }
  }

  const client = await dbPool.connect()
  
  try {
    // 1. Begin SQL Transaction
    await client.query("BEGIN")

    // 2. Create the Sale record with payment method, customer details, and custom timestamp
    const saleInsertResult = await client.query(
      `INSERT INTO sales (total_price, payment_method, customer_name, customer_phone, created_at) 
       VALUES (0, $1, $2, $3, COALESCE($4::timestamp, CURRENT_TIMESTAMP)) 
       RETURNING id`,
      [paymentMethod || 'Tunai', customerName || null, customerPhone || null, transactionDate || null]
    )
    const saleId = saleInsertResult.rows[0].id
    let grandTotalPrice = 0

    // 3. Process each checkout item
    for (const item of items) {
      const { productId, name, qty, sellingPrice } = item

      if (qty <= 0) {
        throw new Error(`Kuantitas tidak valid (${qty}) untuk produk: ${name}`)
      }

      // Check if it is a manual item
      if (!productId) {
        // Manual item: Bypass stock/batch deductions, record in sale_details directly with cost_price = 0
        await client.query(
          `INSERT INTO sale_details (sale_id, batch_id, qty, cost_price, selling_price, product_name)
           VALUES ($1, NULL, $2, 0.00, $3, $4)`,
          [saleId, qty, sellingPrice, name]
        )
      } else {
        // Check if the product has components (composite product)
        const componentsQuery = await client.query(
          "SELECT child_id, qty FROM product_components WHERE parent_id = $1",
          [productId]
        )
        const components = componentsQuery.rows

        if (components.length > 0) {
          // It is a composite product!
          // 1. Verify stock of all component products first
          for (const comp of components) {
            const totalRequired = comp.qty * qty
            const stockCheck = await client.query(
              "SELECT SUM(current_qty) as total_stock FROM product_batches WHERE product_id = $1 AND current_qty > 0",
              [comp.child_id]
            )
            const totalStock = parseInt(stockCheck.rows[0].total_stock || "0", 10)

            if (totalStock < totalRequired) {
              const nameQuery = await client.query("SELECT name FROM products WHERE id = $1", [comp.child_id])
              const compName = nameQuery.rows[0]?.name || "Bahan Baku"
              throw new Error(`Stok bahan baku "${compName}" tidak mencukupi untuk membuat "${name}". Tersedia: ${totalStock}, Dibutuhkan: ${totalRequired}`)
            }
          }

          // 2. Perform FIFO stock deduction on each component and accumulate total cost
          let totalCompositeCost = 0

          for (const comp of components) {
            const totalRequired = comp.qty * qty
            const batchesQuery = await client.query(
              `SELECT id, purchase_price, current_qty 
               FROM product_batches 
               WHERE product_id = $1 AND current_qty > 0 
               ORDER BY received_date ASC, id ASC`,
              [comp.child_id]
            )
            const batches = batchesQuery.rows
            let remainingQtyNeeded = totalRequired

            for (const batch of batches) {
              if (remainingQtyNeeded <= 0) break

              const available = batch.current_qty
              const toDeduct = Math.min(available, remainingQtyNeeded)
              const updatedQty = available - toDeduct

              // Deduct from this component's batch
              await client.query(
                "UPDATE product_batches SET current_qty = $1 WHERE id = $2",
                [updatedQty, batch.id]
              )

              totalCompositeCost += toDeduct * parseFloat(batch.purchase_price)
              remainingQtyNeeded -= toDeduct
            }
          }

          // 3. Save single snapshot record in sale_details for the composite parent product
          const unitCostPrice = totalCompositeCost / qty
          await client.query(
            `INSERT INTO sale_details (sale_id, batch_id, qty, cost_price, selling_price, product_name)
             VALUES ($1, NULL, $2, $3, $4, $5)`,
            [saleId, qty, unitCostPrice, sellingPrice, name]
          )
        } else {
          // Standard product: standard FIFO stock deductions
          // Check cumulative stock across all active batches for this product
          const stockCheck = await client.query(
            "SELECT SUM(current_qty) as total_stock FROM product_batches WHERE product_id = $1 AND current_qty > 0",
            [productId]
          )
          const totalStock = parseInt(stockCheck.rows[0].total_stock || "0", 10)

          if (totalStock < qty) {
            throw new Error(`Stok tidak mencukupi untuk "${name}". Tersedia: ${totalStock}, Diminta: ${qty}`)
          }

          // Retrieve all active batches ordered by received_date ASC (FIFO)
          const batchesQuery = await client.query(
            `SELECT id, purchase_price, current_qty 
             FROM product_batches 
             WHERE product_id = $1 AND current_qty > 0 
             ORDER BY received_date ASC, id ASC`,
            [productId]
          )
          const batches = batchesQuery.rows

          let remainingQtyNeeded = qty

          for (const batch of batches) {
            if (remainingQtyNeeded <= 0) break

            const available = batch.current_qty
            const toDeduct = Math.min(available, remainingQtyNeeded)
            const updatedQty = available - toDeduct

            // Deduct from this batch
            await client.query(
              "UPDATE product_batches SET current_qty = $1 WHERE id = $2",
              [updatedQty, batch.id]
            )

            // Save snapshot to sale_details with product_name snapshot
            await client.query(
              `INSERT INTO sale_details (sale_id, batch_id, qty, cost_price, selling_price, product_name)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [saleId, batch.id, toDeduct, batch.purchase_price, sellingPrice, name]
            )

            remainingQtyNeeded -= toDeduct
          }
        }
      }

      grandTotalPrice += qty * sellingPrice
    }

    // 4. Update the grand total price on the sales record
    await client.query(
      "UPDATE sales SET total_price = $1 WHERE id = $2",
      [grandTotalPrice, saleId]
    )

    // 5. Commit SQL Transaction
    await client.query("COMMIT")

    return { success: true, saleId }
  } catch (error: any) {
    // Rollback the transaction on failure
    console.error("FIFO checkout failed, rolling back transaction:", error)
    try {
      await client.query("ROLLBACK")
    } catch (rollbackErr) {
      console.error("Rollback error:", rollbackErr)
    }
    return { success: false, error: error.message || "Checkout failed" }
  } finally {
    // Release client back to pool
    client.release()
  }
}
