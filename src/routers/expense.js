const router = require('express').Router()
const mongoose = require('mongoose')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')
const fields = require('../middleware/fields')

const editable = ['title', 'amount', 'category', 'notes', 'isPaid']
router.use(auth)

router.post('/', fields(...editable, 'owner'), async (req, res) => {
  const expense = await Expense.create({ ...req.body, owner: req.user._id })
  res.status(201).json(expense)
})

router.get('/', async (req, res) => {
  res.json(await Expense.find({ owner: req.user._id }))
})

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.sendStatus(404)
  req.expenseFilter = { _id: id, owner: req.user._id }
  next()
})

function sendExpense(res, expense) {
  if (!expense) return res.status(404).json({ error: 'Expense not found' })
  res.json(expense)
}

router.get('/:id', async (req, res) => {
  sendExpense(res, await Expense.findOne(req.expenseFilter))
})

router.patch('/:id', fields(...editable), async (req, res) => {
  const expense = await Expense.findOneAndUpdate(
    req.expenseFilter,
    { $set: req.body },
    {
      new: true,
      runValidators: true
    }
  )
  sendExpense(res, expense)
})

router.delete('/:id', async (req, res) => {
  sendExpense(res, await Expense.findOneAndDelete(req.expenseFilter))
})

module.exports = router
