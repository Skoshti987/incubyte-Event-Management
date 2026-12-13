const authService = require('../services/authService');

async function register(req, res) {
  const result = await authService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: result,
  });
}

async function login(req, res) {
  const result = await authService.loginUser(req.body);
  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result,
  });
}

async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() },
  });
}

module.exports = { register, login, getMe };
