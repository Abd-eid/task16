const mongoose = require('mongoose')
const validator = require('validator')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { randomUUID } = require('node:crypto')

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate: [(value) => validator.isEmail(value), 'Invalid email']
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate: {
      validator(value) {
        return (
          !this.isModified('password') ||
          (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(value) &&
            !bcrypt.truncates(value))
        )
      },
      message:
        'Use uppercase, lowercase, a digit and a special character (!@#$%^&*). Maximum 72 bytes.'
    }
  },
  age: {
    type: Number,
    default: 18,
    validate: [(n) => Number.isFinite(n) && n > 0, 'Invalid age']
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate: [(n) => Number.isFinite(n) && n >= 0, 'Invalid budget']
  },
  tokens: [{ type: String, required: true }]
})

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10)
  }
})

userSchema.statics.findByCredentials = async function (email, password) {
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    bcrypt.truncates(password.trim())
  ) {
    throw new Error('Unable to login')
  }
  const user = await this.findOne({ email: email.trim().toLowerCase() })
  if (!user || !(await bcrypt.compare(password.trim(), user.password))) {
    throw new Error('Unable to login')
  }
  return user
}

userSchema.methods.generateToken = async function () {
  const token = jwt.sign({ _id: this._id.toString() }, process.env.JWT_SECRET, {
    jwtid: randomUUID()
  })
  this.tokens.push(token)
  await this.save()
  return token
}

userSchema.methods.toJSON = function () {
  const user = this.toObject()
  delete user.password
  delete user.tokens
  return user
}

module.exports = mongoose.model('User', userSchema)
