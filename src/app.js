const express = require('express')
const connectDB = require('./db/mongoose')
const User = require('./models/user')
const app = express()

app.use(express.json())
app.use(require('./routers/user'))
app.use('/expenses', require('./routers/expense'))

app.use((err, req, res, next) => {
  if (err.message === 'Unable to login') return res.status(401).json({ error: err.message })
  if (err.code === 11000) return res.status(409).json({ error: 'Email already in use' })
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'Invalid fields', fields: Object.keys(err.errors) })
  }
  if (err.name === 'CastError' || err.status === 400)
    return res.status(400).json({ error: 'Invalid input' })
  res.status(500).json({ error: 'Server error' })
})

async function start() {
  if (!process.env.JWT_SECRET?.trim()) throw new Error('Set JWT_SECRET in .env')
  await connectDB()
  await User.init()
  const port = process.env.PORT || 3000
  app.listen(port, () => console.log('Listening on port', port))
}

if (require.main === module) {
  start().catch((err) => {
    console.error(err.message)
    process.exit(1)
  })
}

module.exports = app
