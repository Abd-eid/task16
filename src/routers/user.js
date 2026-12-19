const router = require('express').Router()
const User = require('../models/user')
const auth = require('../middleware/auth')
const fields = require('../middleware/fields')

const editable = ['username', 'age', 'monthlyBudget', 'password']

router.post('/users', fields(...editable, 'email'), async (req, res) => {
  const user = new User(req.body)
  const token = await user.generateToken()
  res.status(201).json({ user, token })
})

router.post('/login', async (req, res) => {
  const user = await User.findByCredentials(req.body?.email, req.body?.password)
  const token = await user.generateToken()
  res.json({ user, token })
})

router.get('/profile', auth, (req, res) => res.json(req.user))

router.patch('/profile', auth, fields(...editable), async (req, res) => {
  req.user.set(req.body)
  await req.user.save()
  res.json(req.user)
})

router.delete('/profile', auth, async (req, res) => {
  await req.user.deleteOne()
  res.status(204).end()
})

router.delete('/logout', auth, async (req, res) => {
  req.user.tokens = req.user.tokens.filter((token) => token !== req.token)
  await req.user.save()
  res.status(204).end()
})

router.delete('/logoutAll', auth, async (req, res) => {
  req.user.tokens = []
  await req.user.save()
  res.status(204).end()
})

module.exports = router
