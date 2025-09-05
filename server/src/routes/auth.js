const express = require('express');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { generateToken, authenticateToken, sendResponse, handleError } = require('../utils');

const router = express.Router();

// Register user
router.post('/register', [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { firstName, lastName, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendResponse(res, 400, 'User already exists with this email');
    }

    // Create new user
    const user = new User({ firstName, lastName, email, password });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    sendResponse(res, 201, 'User registered successfully', {
      user: user.toJSON(),
      token
    });
  } catch (error) {
    handleError(res, error, 'Registration failed');
  }
});

// Login user
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return sendResponse(res, 401, 'Invalid credentials');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendResponse(res, 401, 'Invalid credentials');
    }

    // Generate token
    const token = generateToken(user._id);

    sendResponse(res, 200, 'Login successful', {
      user: user.toJSON(),
      token
    });
  } catch (error) {
    handleError(res, error, 'Login failed');
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return sendResponse(res, 404, 'User not found');
    }

    sendResponse(res, 200, 'User retrieved successfully', { user: user.toJSON() });
  } catch (error) {
    handleError(res, error, 'Failed to get user');
  }
});

// Logout (client-side token removal)
router.post('/logout', authenticateToken, (req, res) => {
  sendResponse(res, 200, 'Logout successful');
});

module.exports = router;