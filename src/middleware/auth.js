const jwt = require('jsonwebtoken')
const User = require('../models/user')

module.exports = async function auth(req, res, next) {
  const token = req.header('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  const unauthorized = () => res.status(401).json({ error: 'Please authenticate' })
  if (!token) return unauthorized()

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    return unauthorized()
  }
  const user = await User.findOne({ _id: decoded._id, tokens: token })
  if (!user) return unauthorized()
  req.user = user
  req.token = token
  next()
}
