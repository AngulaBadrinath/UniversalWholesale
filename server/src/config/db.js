import mongoose from 'mongoose'
import { config } from './env.js'

export async function connectDB() {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      autoIndex: config.nodeEnv === 'development',
      serverSelectionTimeoutMS: 15000,
    })
    console.log(`Connected to MongoDB: ${conn.connection.host}`)
    return conn
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  }
}