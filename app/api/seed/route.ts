import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // 1. Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'Viewer',
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        joined VARCHAR(100) NOT NULL,
        password VARCHAR(255)
      );
    `

    // 2. Ensure password column exists (if table was created before)
    await sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password VARCHAR(255);
    `

    // 3. Seed users
    const mockUsers = [
      { name: "Admin", email: "admin@company.com", role: "Admin", status: "Active", joined: "Jun 24, 2026", password: "admin" },
      { name: "Olivia Martin", email: "olivia@company.com", role: "Admin", status: "Active", joined: "Jan 12, 2024", password: "password" },
      { name: "Jackson Lee", email: "jackson@company.com", role: "Editor", status: "Active", joined: "Feb 03, 2024", password: "password" },
      { name: "Isabella Nguyen", email: "isabella@company.com", role: "Viewer", status: "Invited", joined: "Mar 21, 2024", password: "password" },
      { name: "William Kim", email: "william@company.com", role: "Editor", status: "Active", joined: "Apr 09, 2024", password: "password" },
      { name: "Sofia Davis", email: "sofia@company.com", role: "Viewer", status: "Suspended", joined: "May 17, 2024", password: "password" },
      { name: "Liam Johnson", email: "liam@company.com", role: "Admin", status: "Active", joined: "Jun 02, 2024", password: "password" },
      { name: "Emma Brown", email: "emma@company.com", role: "Editor", status: "Invited", joined: "Jul 28, 2024", password: "password" },
    ]

    for (const u of mockUsers) {
      await sql`
        INSERT INTO users (name, email, role, status, joined, password)
        VALUES (${u.name}, ${u.email}, ${u.role}, ${u.status}, ${u.joined}, ${u.password})
        ON CONFLICT (email) DO UPDATE 
        SET password = EXCLUDED.password,
            role = EXCLUDED.role,
            status = EXCLUDED.status;
      `
    }

    // 4. Drop old inventory/product tables to migrate cleanly
    console.log("Dropping old table structure...")
    await sql`DROP TABLE IF EXISTS sale_details CASCADE`
    await sql`DROP TABLE IF EXISTS product_batches CASCADE`
    await sql`DROP TABLE IF EXISTS sales CASCADE`
    await sql`DROP TABLE IF EXISTS products CASCADE`
    await sql`DROP TABLE IF EXISTS categories CASCADE`
    await sql`DROP TABLE IF EXISTS brands CASCADE`

    // 4b. Create categories and brands tables
    console.log("Creating categories and brands tables...")
    await sql`
      CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
      );
    `
    await sql`
      CREATE TABLE brands (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
      );
    `

    // 5. Create products table (FIFO schema with brand column)
    console.log("Creating products table...")
    await sql`
      CREATE TABLE products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        barcode VARCHAR(100) UNIQUE,
        category VARCHAR(100),
        brand VARCHAR(100)
      );
    `

    // 6. Create product_batches table
    console.log("Creating product_batches table...")
    await sql`
      CREATE TABLE product_batches (
        id SERIAL PRIMARY KEY,
        product_id INT REFERENCES products(id) ON DELETE CASCADE,
        purchase_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        initial_qty INT NOT NULL,
        current_qty INT NOT NULL,
        received_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 7. Create sales table
    console.log("Creating sales table...")
    await sql`
      CREATE TABLE sales (
        id SERIAL PRIMARY KEY,
        total_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        payment_method VARCHAR(50) DEFAULT 'Tunai',
        customer_name VARCHAR(255),
        customer_phone VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 8. Create sale_details table
    console.log("Creating sale_details table...")
    await sql`
      CREATE TABLE sale_details (
        id SERIAL PRIMARY KEY,
        sale_id INT REFERENCES sales(id) ON DELETE CASCADE,
        batch_id INT REFERENCES product_batches(id) ON DELETE SET NULL,
        qty INT NOT NULL,
        cost_price DECIMAL(12,2) NOT NULL,
        selling_price DECIMAL(12,2) NOT NULL,
        product_name VARCHAR(255)
      );
    `

    // 8b. Seed categories and brands
    console.log("Seeding categories and brands...")
    await sql`INSERT INTO categories (name) VALUES ('ATK'), ('Kertas'), ('Alat Tulis'), ('Peralatan Kantor') ON CONFLICT (name) DO NOTHING`
    await sql`INSERT INTO brands (name) VALUES ('PaperOne'), ('Faber Castell'), ('Pilot'), ('Joyko'), ('Standard'), ('Kiky'), ('Snowman') ON CONFLICT (name) DO NOTHING`

    // 9. 30 Dummy Products Data
    console.log("Seeding dummy products list...")
    const dummyProducts = [
      { name: "Kertas A4 70gr (1 Rim)", barcode: "8998866100344", category: "Kertas", brand: "PaperOne", price: 36500.00, qty: 50 },
      { name: "Kertas A4 80gr (1 Rim)", barcode: "8998866100351", category: "Kertas", brand: "PaperOne", price: 41000.00, qty: 30 },
      { name: "Kertas F4 70gr (1 Rim)", barcode: "8998866100368", category: "Kertas", brand: "PaperOne", price: 44500.00, qty: 25 },
      { name: "Pulpen Gel Hitam (Pack)", barcode: "8993214500991", category: "Alat Tulis", brand: "Pilot", price: 18000.00, qty: 30 },
      { name: "Pulpen Gel Biru (Pack)", barcode: "8993214500992", category: "Alat Tulis", brand: "Pilot", price: 18000.00, qty: 20 },
      { name: "Pulpen Gel Merah (Pack)", barcode: "8993214500993", category: "Alat Tulis", brand: "Pilot", price: 18000.00, qty: 15 },
      { name: "Pensil 2B (Pack)", barcode: "8992268102431", category: "Alat Tulis", brand: "Faber Castell", price: 12500.00, qty: 40 },
      { name: "Penghapus Hitam (Pcs)", barcode: "8992268102432", category: "Alat Tulis", brand: "Faber Castell", price: 2000.00, qty: 100 },
      { name: "Rautan Pensil (Pcs)", barcode: "8997008620246", category: "Alat Tulis", brand: "Joyko", price: 4500.00, qty: 50 },
      { name: "Penggaris Besi 30cm (Pcs)", barcode: "8997008620247", category: "Peralatan Kantor", brand: "Joyko", price: 7500.00, qty: 30 },
      { name: "Gunting Kantor (Pcs)", barcode: "8997008620248", category: "Peralatan Kantor", brand: "Joyko", price: 9000.00, qty: 20 },
      { name: "Cutter L-500 (Pcs)", barcode: "8997008620249", category: "Peralatan Kantor", brand: "Joyko", price: 11000.00, qty: 15 },
      { name: "Isi Cutter (Pack)", barcode: "8997008620250", category: "Peralatan Kantor", brand: "Joyko", price: 3500.00, qty: 50 },
      { name: "Staples HD-10 (Pcs)", barcode: "8997008620251", category: "Peralatan Kantor", brand: "Joyko", price: 12000.00, qty: 25 },
      { name: "Isi Staples No. 10 (Pack)", barcode: "8997008620252", category: "Peralatan Kantor", brand: "Joyko", price: 1500.00, qty: 100 },
      { name: "Paper Clip No. 3 (Pack)", barcode: "8997008620253", category: "Peralatan Kantor", brand: "Joyko", price: 2500.00, qty: 50 },
      { name: "Binder Clip 155 (Box)", barcode: "8997008620254", category: "Peralatan Kantor", brand: "Joyko", price: 8500.00, qty: 30 },
      { name: "Binder Clip 200 (Box)", barcode: "8997008620255", category: "Peralatan Kantor", brand: "Joyko", price: 12000.00, qty: 20 },
      { name: "Double Tape 1 Inch (Roll)", barcode: "8997008620256", category: "Peralatan Kantor", brand: "Joyko", price: 6500.00, qty: 40 },
      { name: "Lakban Hitam (Roll)", barcode: "8997008620257", category: "Peralatan Kantor", brand: "Joyko", price: 8000.00, qty: 30 },
      { name: "Lakban Bening (Roll)", barcode: "8997008620258", category: "Peralatan Kantor", brand: "Joyko", price: 7000.00, qty: 50 },
      { name: "Map Snelhechter Plastik (Pcs)", barcode: "8997008620259", category: "Peralatan Kantor", brand: "Joyko", price: 3500.00, qty: 100 },
      { name: "Map Diamond Kertas (Pcs)", barcode: "8997008620260", category: "Peralatan Kantor", brand: "Joyko", price: 1500.00, qty: 150 },
      { name: "Buku Tulis Kiky 38 Lembar (Pack)", barcode: "8994512300012", category: "Kertas", brand: "Kiky", price: 25000.00, qty: 20 },
      { name: "Buku Tulis Kiky 58 Lembar (Pack)", barcode: "8994512300013", category: "Kertas", brand: "Kiky", price: 35000.00, qty: 15 },
      { name: "Spidol Whiteboard Hitam (Pcs)", barcode: "8998822100911", category: "Alat Tulis", brand: "Snowman", price: 8500.00, qty: 50 },
      { name: "Spidol Whiteboard Biru (Pcs)", barcode: "8998822100912", category: "Alat Tulis", brand: "Snowman", price: 8500.00, qty: 30 },
      { name: "Spidol Whiteboard Merah (Pcs)", barcode: "8998822100913", category: "Alat Tulis", brand: "Snowman", price: 8500.00, qty: 20 },
      { name: "Spidol Permanen Hitam (Pcs)", barcode: "8998822100914", category: "Alat Tulis", brand: "Snowman", price: 7500.00, qty: 50 },
      { name: "Crayon 12 Warna (Box)", barcode: "8992268102433", category: "Alat Tulis", brand: "Faber Castell", price: 22000.00, qty: 15 },
    ]

    for (const p of dummyProducts) {
      const prodRes = await sql`
        INSERT INTO products (name, barcode, category, brand)
        VALUES (${p.name}, ${p.barcode}, ${p.category}, ${p.brand})
        RETURNING id
      `
      const prodId = prodRes[0].id

      // Seed initial batch for the product
      await sql`
        INSERT INTO product_batches (product_id, purchase_price, initial_qty, current_qty, received_date)
        VALUES (${prodId}, ${p.price}, ${p.qty}, ${p.qty}, CURRENT_TIMESTAMP - INTERVAL '5 days')
      `
    }

    // 10. Add secondary batch for A4 70gr (test FIFO cost adjustment)
    const a4Product = await sql`SELECT id FROM products WHERE barcode = '8998866100344' LIMIT 1`
    if (a4Product.length > 0) {
      await sql`
        INSERT INTO product_batches (product_id, purchase_price, initial_qty, current_qty, received_date)
        VALUES (${a4Product[0].id}, 38000.00, 30, 30, CURRENT_TIMESTAMP)
      `
    }

    return NextResponse.json({ message: "Database reset and seeded with 30 dummy products." })
  } catch (error: any) {
    console.error("Seeding error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
