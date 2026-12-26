const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    // select:false => the hash is never returned unless explicitly requested with .select('+password')
    password: { type: String, required: [true, 'Password is required'], minlength: [8, 'Password must have at least 8 characters'], select: false },
    role: { type: String, enum: ['admin', 'user'], default: 'user' }, // admin = doctor, user = patient
  },
  { timestamps: true }
);

// Runs before every save(). Validation (minlength...) already ran on the plain password,
// then we replace it by its bcrypt hash. isModified avoids re-hashing an existing hash.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
