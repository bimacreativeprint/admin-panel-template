import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email/username dan password harus diisi" },
        { status: 400 }
      )
    }

    let searchEmail = email.trim().toLowerCase()
    if (searchEmail === "admin") {
      searchEmail = "admin@company.com"
    }

    // Query user by email
    const users = await sql`SELECT * FROM users WHERE email = ${searchEmail} LIMIT 1`

    if (users.length === 0) {
      return NextResponse.json(
        { error: "Kredensial tidak valid" },
        { status: 401 }
      )
    }

    const user = users[0]

    // Simple plain text comparison for testing/mock credentials
    if (user.password !== password) {
      return NextResponse.json(
        { error: "Kredensial tidak valid" },
        { status: 401 }
      )
    }

    // Login successful
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })

    // Set HTTP-only session cookie
    response.cookies.set("session", user.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    })

    return response
  } catch (error: any) {
    console.error("Login API error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    )
  }
}
