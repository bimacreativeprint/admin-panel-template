import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const brands = await sql`SELECT * FROM brands ORDER BY name ASC`
    return NextResponse.json(brands)
  } catch (error: any) {
    console.error("Fetch brands error:", error)
    return NextResponse.json({ error: "Failed to fetch brands" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name } = await request.json()
    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const trimmedName = name.trim()

    // Insert brand
    const result = await sql`
      INSERT INTO brands (name)
      VALUES (${trimmedName})
      ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
      RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (error: any) {
    console.error("Create brand error:", error)
    return NextResponse.json({ error: "Failed to create brand" }, { status: 500 })
  }
}
