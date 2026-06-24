import { TransactionsTable } from "@/components/transactions/transactions-table"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function TransactionsPage() {
  let transactions: any[] = []
  try {
    transactions = await sql`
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
  } catch (error) {
    console.error("Failed to fetch transactions history from Neon database:", error)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Riwayat Transaksi</h1>
        <p className="text-sm text-muted-foreground">
          Daftar seluruh transaksi kasir yang sukses tercatat di dalam sistem.
        </p>
      </div>
      <TransactionsTable initialTransactions={transactions} />
    </>
  )
}
