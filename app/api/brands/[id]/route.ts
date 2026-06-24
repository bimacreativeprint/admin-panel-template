import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { name } = await request.json()

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const trimmedName = name.trim()
    const brandId = parseInt(id, 10)

    const result = await sql`
      UPDATE brands
      SET name = ${trimmedName}
      WHERE id = ${brandId}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    return NextResponse.json(result[0])
  } catch (error: any) {
    console.error("Update brand error:", error)
    return NextResponse.json({ error: "Failed to update brand" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const brandId = parseInt(id, 10)

    const result = await sql`
      DELETE FROM brands
      WHERE id = ${brandId}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Brand deleted successfully" })
  } catch (error: any) {
    console.error("Delete brand error:", error)
    return NextResponse.json({ error: "Failed to delete brand" }, { status: 500 })
  }
}
