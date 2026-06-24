import { neon, Pool, types } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be defined in your environment variables")
}

// Configure pg-types to parse timestamp without timezone (OID 1114) as UTC
types.setTypeParser(1114, (stringValue) => {
  return new Date(stringValue.replace(" ", "T") + "Z")
})

export const sql = neon(process.env.DATABASE_URL)
export const dbPool = new Pool({ connectionString: process.env.DATABASE_URL })


