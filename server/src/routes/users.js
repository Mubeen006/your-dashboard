const express = require('express');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { authenticateToken, sendResponse, handleError } = require('../utils');

const router = express.Router();

// Get all users (for assigning tasks, inviting to meetings)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, limit = 50 } = req.query;
    
    let query = { isActive: true };
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('firstName lastName email avatar role')
      .limit(parseInt(limit))
      .sort({ firstName: 1, lastName: 1 });

    const formattedUsers = users.map(user => ({
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      role: user.role
    }));

    sendResponse(res, 200, 'Users retrieved successfully', { users: formattedUsers });
  } catch (error) {
    handleError(res, error, 'Failed to get users');
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return sendResponse(res, 404, 'User not found');
    }

    sendResponse(res, 200, 'Profile retrieved successfully', { user });
  } catch (error) {
    handleError(res, error, 'Failed to get profile');
  }
});

// Update user profile
router.put('/profile', authenticateToken, [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return sendResponse(res, 404, 'User not found');
    }

    // Check if email is already taken by another user
    if (req.body.email && req.body.email !== user.email) {
      const existingUser = await User.findOne({ email: req.body.email, _id: { $ne: req.userId } });
      if (existingUser) {
        return sendResponse(res, 400, 'Email already taken by another user');
      }
    }

    // Update fields
    const allowedFields = ['firstName', 'lastName', 'email', 'avatar'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();
    sendResponse(res, 200, 'Profile updated successfully', { user: user.toJSON() });
  } catch (error) {
    handleError(res, error, 'Failed to update profile');
  }
});

// Change password
router.put('/change-password', authenticateToken, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return sendResponse(res, 404, 'User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return sendResponse(res, 400, 'Current password is incorrect');
    }

    // Update password
    user.password = newPassword;
    await user.save();

    sendResponse(res, 200, 'Password changed successfully');
  } catch (error) {
    handleError(res, error, 'Failed to change password');
  }
});

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('firstName lastName email avatar role');
    if (!user) {
      return sendResponse(res, 404, 'User not found');
    }

    const formattedUser = {
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      role: user.role
    };

    sendResponse(res, 200, 'User retrieved successfully', { user: formattedUser });
  } catch (error) {
    handleError(res, error, 'Failed to get user');
  }
});

module.exports = router;