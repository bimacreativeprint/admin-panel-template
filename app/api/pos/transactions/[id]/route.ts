import { NextResponse } from "next/server"
import { dbPool } from "@/lib/db"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const transactionId = parseInt(id, 10)

  if (isNaN(transactionId)) {
    return NextResponse.json({ error: "ID transaksi tidak valid" }, { status: 400 })
  }

  const client = await dbPool.connect()

  try {
    // 1. Begin SQL Transaction
    await client.query("BEGIN")

    // 2. Fetch all details for this transaction to see which batches need stock returned
    const detailsQuery = await client.query(
      "SELECT batch_id, qty FROM sale_details WHERE sale_id = $1",
      [transactionId]
    )
    const details = detailsQuery.rows

    // 3. For each detail item, if it has a batch_id, return the stock
    for (const detail of details) {
      if (detail.batch_id) {
        await client.query(
          "UPDATE product_batches SET current_qty = current_qty + $1 WHERE id = $2",
          [detail.qty, detail.batch_id]
        )
      }
    }

    // 4. Delete the sale from sales table (will cascade delete sale_details due to ON DELETE CASCADE)
    const deleteResult = await client.query(
      "DELETE FROM sales WHERE id = $1 RETURNING *",
      [transactionId]
    )

    if (deleteResult.rows.length === 0) {
      throw new Error("Transaksi tidak ditemukan")
    }

    // 5. Commit SQL Transaction
    await client.query("COMMIT")

    return NextResponse.json({ message: "Transaksi berhasil dihapus dan stok dikembalikan" })
  } catch (error: any) {
    // Rollback on failure
    console.error("Delete transaction failed, rolling back:", error)
    try {
      await client.query("ROLLBACK")
    } catch (rollbackErr) {
      console.error("Rollback error:", rollbackErr)
    }
    return NextResponse.json({ error: error.message || "Gagal menghapus transaksi" }, { status: 500 })
  } finally {
    client.release()
  }
}
