import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    title: { type: String, default: 'Team Member' },
    avatarColor: { type: String, default: '#111827' }
  },
  { timestamps: true }
);

userSchema.virtual('password').set(function setPassword(password) {
  this.passwordHash = bcrypt.hashSync(password, 12);
});

userSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject({ virtuals: true });
  delete user.passwordHash;
  delete user.__v;
  return user;
};

export default mongoose.model('User', userSchema);
