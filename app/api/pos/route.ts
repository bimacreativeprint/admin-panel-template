import { NextResponse } from "next/server"
import { checkoutFIFO, CheckoutOptions } from "@/lib/services/checkout"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items, paymentMethod, customerName, customerPhone, transactionDate } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Keranjang belanja kosong atau tidak valid" }, { status: 400 })
    }

    if (!paymentMethod) {
      return NextResponse.json({ error: "Metode pembayaran harus diisi" }, { status: 400 })
    }

    // Call service
    const options: CheckoutOptions = {
      items,
      paymentMethod,
      customerName,
      customerPhone,
      transactionDate,
    }

    const result = await checkoutFIFO(options)

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Gagal memproses transaksi" }, { status: 400 })
    }

    return NextResponse.json({ success: true, saleId: result.saleId })
  } catch (error: any) {
    console.error("POS checkout API error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
