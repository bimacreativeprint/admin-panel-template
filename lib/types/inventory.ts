export interface Product {
  id: number
  name: string
  barcode?: string | null
  category?: string | null
  // Relationships
  batches?: ProductBatch[]
}

export interface ProductBatch {
  id: number
  product_id: number
  purchase_price: number | string // Decimal stored as string in pg
  initial_qty: number
  current_qty: number
  received_date: string | Date
  // Relationships
  product?: Product
}

export interface Sale {
  id: number
  total_price: number | string
  created_at: string | Date
  // Relationships
  details?: SaleDetail[]
}

export interface SaleDetail {
  id: number
  sale_id: number
  batch_id: number | null
  qty: number
  cost_price: number | string // snapshots purchase_price from product_batches
  selling_price: number | string
  // Relationships
  sale?: Sale
  batch?: ProductBatch
}
