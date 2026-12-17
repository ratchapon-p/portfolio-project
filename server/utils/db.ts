import mongoose from 'mongoose'

let pending: Promise<typeof mongoose> | null = null

export async function connectDb() {
  if (mongoose.connection.readyState === 1) return

  const uri = process.env.CONNECTION_STRING
  if (!uri) {
    throw createError({ statusCode: 500, statusMessage: 'CONNECTION_STRING is not set in .env' })
  }

  pending ??= mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || 'portfolio',
    serverSelectionTimeoutMS: 8000,
  })

  try {
    await pending
  }
  catch (error) {
    pending = null
    console.error('[db] connection failed:', (error as Error).message)
    throw createError({ statusCode: 503, statusMessage: 'Cannot connect to MongoDB' })
  }
}
