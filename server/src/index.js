import app from './app.js'
import { config } from './config/env.js'
import { connectDB } from './config/db.js'

async function start() {
  await connectDB()
  app.listen(config.port, () => {
    console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err.message)
  process.exit(1)
})