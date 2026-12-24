const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function generateToken(userId) {
  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function registerUser({ name, email, password, targetRole, weeklyGoal }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    ...(targetRole !== undefined ? { targetRole } : {}),
    ...(weeklyGoal !== undefined ? { weeklyGoal } : {}),
  });

  const token = generateToken(user._id);
  return { user, token };
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user._id);
  return { user: user.toJSON(), token };
}

async function updateUserProfile(userId, updates) {
  const allowed = {};
  if (updates.name !== undefined) allowed.name = updates.name;
  if (updates.targetRole !== undefined) allowed.targetRole = updates.targetRole;
  if (updates.weeklyGoal !== undefined) allowed.weeklyGoal = updates.weeklyGoal;

  const user = await User.findByIdAndUpdate(userId, allowed, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

module.exports = {
  registerUser,
  loginUser,
  updateUserProfile,
};
