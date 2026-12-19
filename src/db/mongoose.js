const mongoose = require('mongoose')

module.exports = function connectDB() {
  const url = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/expense-tracker'
  return mongoose.connect(url)
}
