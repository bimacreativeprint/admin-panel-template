import { sql } from "@/lib/db"
import { StatCards } from "@/components/dashboard/stat-cards"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  // 1. Fetch Stats
  let totalRevenue = 0
  let totalProfit = 0
  let totalSales = 0
  let lowStockCount = 0

  try {
    const revRes = await sql`
      SELECT COALESCE(SUM(total_price), 0) AS total_revenue 
      FROM sales
      WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
    `
    totalRevenue = parseFloat(revRes[0]?.total_revenue || "0")

    const profRes = await sql`
      SELECT COALESCE(SUM((sd.selling_price - sd.cost_price) * sd.qty), 0) AS total_profit
      FROM sales s
      LEFT JOIN sale_details sd ON s.id = sd.sale_id
      WHERE s.created_at >= DATE_TRUNC('month', CURRENT_DATE)
    `
    totalProfit = parseFloat(profRes[0]?.total_profit || "0")

    const salesCountRes = await sql`
      SELECT COUNT(*) AS total_sales 
      FROM sales
      WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
    `
    totalSales = parseInt(salesCountRes[0]?.total_sales || "0", 10)

    const lowStockRes = await sql`
      SELECT COUNT(*) AS count FROM (
        SELECT p.id, COALESCE(SUM(pb.current_qty), 0) AS stock
        FROM products p
        LEFT JOIN product_batches pb ON p.id = pb.product_id
        GROUP BY p.id
      ) as product_stocks
      WHERE stock <= 5
    `
    lowStockCount = parseInt(lowStockRes[0]?.count || "0", 10)
  } catch (err) {
    console.error("Dashboard stats query error:", err)
  }

  // 2. Fetch Chart Data (Last 12 Months)
  let monthlyChartData: any[] = []

  try {
    const rawMonthlyData = await sql`
      SELECT 
        TO_CHAR(d.month_date, 'Mon') AS month_name,
        COALESCE(SUM(s.total_price), 0) AS revenue,
        COALESCE(SUM(s.total_cost), 0) AS expenses
      FROM (
        SELECT GENERATE_SERIES(
          DATE_TRUNC('year', CURRENT_DATE), 
          DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '11 months', 
          '1 month'::interval
        )::date AS month_date
      ) d
      LEFT JOIN (
        SELECT 
          id, 
          DATE_TRUNC('month', created_at)::date as sale_month, 
          total_price,
          (SELECT COALESCE(SUM(cost_price * qty), 0) FROM sale_details WHERE sale_id = sales.id) as total_cost
        FROM sales
      ) s ON s.sale_month = d.month_date
      GROUP BY d.month_date
      ORDER BY d.month_date ASC
    `
    monthlyChartData = rawMonthlyData.map((row) => {
      const revenue = parseFloat(row.revenue || "0")
      const expenses = parseFloat(row.expenses || "0")
      const profit = Math.max(0, revenue - expenses)
      return {
        month: row.month_name,
        revenue,
        profit,
      }
    })
  } catch (err) {
    console.error("Dashboard monthly chart query error:", err)
  }

  // 3. Fetch Recent Sales
  let recentSales: any[] = []
  try {
    recentSales = await sql`
      SELECT 
        s.id,
        s.total_price,
        s.payment_method,
        s.customer_name,
        s.customer_phone,
        s.created_at,
        COALESCE(SUM(sd.qty), 0) AS total_items
      FROM sales s
      LEFT JOIN sale_details sd ON s.id = sd.sale_id
      GROUP BY s.id, s.total_price, s.payment_method, s.customer_name, s.customer_phone, s.created_at
      ORDER BY s.created_at DESC, s.id DESC
      LIMIT 5
    `
  } catch (err) {
    console.error("Dashboard recent activity query error:", err)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Pantau omset, keuntungan, dan performa penjualan ritel Anda secara real-time.
        </p>
      </div>

      <StatCards 
        totalRevenue={totalRevenue} 
        totalProfit={totalProfit} 
        totalSales={totalSales} 
        lowStockCount={lowStockCount} 
      />

      <div className="w-full">
        <RevenueChart data={monthlyChartData} />
      </div>

      <RecentActivity sales={recentSales} />
    </>
  )
}

