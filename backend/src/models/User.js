import mongoose from 'mongoose';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [emailPattern, 'Email must be valid.'],
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, value) {
        delete value.passwordHash;
        delete value.__v;
        return value;
      },
    },
  },
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
