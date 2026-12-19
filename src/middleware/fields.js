module.exports = function fields(...allowed) {
  return (req, res, next) => {
    const keys = Object.keys(req.body || {})
    if (!keys.length || keys.some((key) => !allowed.includes(key))) {
      return res.status(400).json({ error: 'Missing or unsupported fields' })
    }
    next()
  }
}
