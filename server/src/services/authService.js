const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function registerUser({ name, email, password, adminCode }) {
  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  let role = 'user';
  if (adminCode && String(adminCode).trim() !== '') {
    if (String(adminCode).trim() !== env.adminInviteCode) {
      throw new AppError('Invalid admin invite code.', 403);
    }
    role = 'admin';
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role,
  });

  const token = signToken(user);
  return { token, user: user.toSafeJSON() };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await user.comparePassword(String(password)))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);
  return { token, user: user.toSafeJSON() };
}

module.exports = {
  registerUser,
  loginUser,
  signToken,
};
