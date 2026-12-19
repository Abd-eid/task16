const mongoose = require('mongoose')

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3 },
  amount: {
    type: Number,
    required: true,
    validate: [(n) => Number.isFinite(n) && n > 0, 'Amount must be positive']
  },
  category: { type: String, required: true, trim: true, lowercase: true },
  notes: { type: String, trim: true, default: '' },
  isPaid: { type: Boolean, default: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true }
})

module.exports = mongoose.model('Expense', expenseSchema)
